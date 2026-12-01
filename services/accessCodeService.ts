
import { db, isFirebaseConfigured } from './firebase';
import { 
  doc, 
  getDoc, 
  runTransaction 
} from 'firebase/firestore';
import { sendMilestoneNotification } from './chatService';

export interface AccessCode {
  planName: string;
  maxImages: number;
  usedImages: number;
  status: 'active' | 'inactive';
  role?: 'admin' | 'user';
  createdAt?: any;
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: any[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: undefined,
      email: undefined,
      emailVerified: undefined,
      isAnonymous: undefined,
      tenantId: undefined,
      providerInfo: []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Reads the document from access_codes
 */
export const getAccessCode = async (code: string): Promise<AccessCode | null> => {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured. Running in local OCR/YOLO mode.");
  }
  try {
    const trimmedCode = code.trim();
    console.log("Access Code Entered:", trimmedCode);
    
    const docRef = doc(db, 'access_codes', trimmedCode);
    const snap = await getDoc(docRef);
    
    console.log("Doc Exists:", snap.exists());
    
    if (!snap.exists()) {
      throw new Error("Access code not found");
    }
    
    const data = snap.data() as AccessCode;
    console.log("Doc Data:", data);
    
    if (data.status && data.status !== "active") {
      throw new Error("Access code inactive");
    }
    
    return data;
  } catch (error: any) {
    if (error.message === "Access code not found" || error.message === "Access code inactive") {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, `access_codes/${code}`);
    throw error;
  }
};

/**
 * Checks if status is active and quota is available
 */
export const canConsumeImage = async (code: string): Promise<boolean> => {
  try {
    const data = await getAccessCode(code);
    if (!data) return false;
    return data.usedImages < data.maxImages;
  } catch (error) {
    return false;
  }
};

/**
 * Atomically increments usedImages by 1 using Firestore transactions
 */
export const consumeImage = async (code: string): Promise<void> => {
  if (!isFirebaseConfigured || !db) return;
  const docRef = doc(db, 'access_codes', code);

  try {
    await runTransaction(db, async (transaction) => {
      const docSnap = await transaction.get(docRef);
      
      if (!docSnap.exists()) {
        throw new Error("Access code does not exist!");
      }

      const data = docSnap.data() as AccessCode;

      if (data.status !== 'active') {
        throw new Error("Access code is inactive!");
      }

      if (data.usedImages >= data.maxImages) {
        throw new Error("Quota exceeded!");
      }

      const newUsage = data.usedImages + 1;
      transaction.update(docRef, { usedImages: newUsage });
      console.log(`Quota updated for code ${code} → ${newUsage} / ${data.maxImages}`);
      
      // Trigger milestone notification asynchronously
      if (newUsage === 1 || newUsage === 50 || newUsage === 100) {
        sendMilestoneNotification(code, newUsage).catch((err: any) => console.error('Failed to send milestone notification:', err));
      }
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "Access code does not exist!" || error.message === "Access code is inactive!" || error.message === "Quota exceeded!")) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `access_codes/${code}`);
  }
};
