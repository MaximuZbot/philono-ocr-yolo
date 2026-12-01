import { db, isFirebaseConfigured } from './firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, getDocs, updateDoc, doc, getDoc } from 'firebase/firestore';
import { ChatMessage, AppNotification } from '../types';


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

export const createTicket = async (userId: string, issueType: string) => {
  if (!isFirebaseConfigured || !db) return null as any;
  try {
    const docRef = await addDoc(collection(db, 'conversations'), {
      userId,
      participants: [userId, 'admin'],
      issueType,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'conversations');
    throw error;
  }
};

export const closeTicket = async (ticketId: string) => {
  if (!isFirebaseConfigured || !db) return null as any;
  try {
    const conversationRef = doc(db, 'conversations', ticketId);
    await updateDoc(conversationRef, {
      status: 'closed',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `conversations/${ticketId}`);
  }
};

export const reopenTicket = async (ticketId: string) => {
  if (!isFirebaseConfigured || !db) return null as any;
  try {
    const conversationRef = doc(db, 'conversations', ticketId);
    await updateDoc(conversationRef, {
      status: 'open',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `conversations/${ticketId}`);
  }
};

export const subscribeToUserTickets = (userId: string, callback: (tickets: any[]) => void) => {
  if (!isFirebaseConfigured || !db) {
    callback([]);
    return () => {};
  }
  const q = query(
    collection(db, 'conversations'),
    where('userId', '==', userId),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(q, async (snapshot) => {
    const tickets: any[] = [];
    
    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();
      const ticketId = docSnap.id;
      
      const messagesQ = query(
        collection(db, 'conversations', ticketId, 'messages'),
        orderBy('createdAt', 'desc')
      );
      
      const messagesSnap = await getDocs(messagesQ);
      let lastMessage = '';
      let timestamp = data.updatedAt;
      let unread = 0;
      
      messagesSnap.forEach(msgDoc => {
        const msg = msgDoc.data();
        if (!lastMessage) {
          lastMessage = msg.text;
          timestamp = msg.createdAt;
        }
        if (msg.senderId === 'admin' && !msg.read) {
          unread++;
        }
      });
      
      tickets.push({
        id: ticketId,
        code: userId,
        issueType: data.issueType || 'General',
        status: data.status || 'open',
        lastMessage,
        timestamp,
        unread
      });
    }
    
    callback(tickets);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'conversations');
  });
};

export const sendMessage = async (ticketId: string, senderId: string, text: string, userId: string) => {
  if (!isFirebaseConfigured || !db) return;
  try {
    const conversationRef = doc(db, 'conversations', ticketId);
    
    await updateDoc(conversationRef, {
      updatedAt: serverTimestamp()
    });

    const messagesRef = collection(db, 'conversations', ticketId, 'messages');
    await addDoc(messagesRef, {
      senderId,
      text,
      createdAt: serverTimestamp(),
      read: false
    });
    
    // Create a notification for the receiver
    const receiverId = senderId === 'admin' ? userId : 'admin';
    const notificationsRef = collection(db, 'notifications', receiverId, 'items');
    await addDoc(notificationsRef, {
      userId: receiverId,
      title: 'New Message',
      body: `You have a new message from ${senderId === 'admin' ? 'Support' : senderId}`,
      type: 'chat',
      timestamp: serverTimestamp(),
      read: false,
      link: '#chat'
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `conversations/${ticketId}/messages`);
  }
};

export const subscribeToMessages = (ticketId: string, callback: (messages: ChatMessage[]) => void) => {
  if (!isFirebaseConfigured || !db) {
    callback([]);
    return () => {};
  }
  const q = query(
    collection(db, 'conversations', ticketId, 'messages'),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const messages: ChatMessage[] = [];
    snapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() } as ChatMessage);
    });
    callback(messages);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, `conversations/${ticketId}/messages`);
  });
};

export const subscribeToAdminContacts = (callback: (contacts: { id: string, code: string, issueType: string, status: string, lastMessage: string, timestamp: any, unread: number }[]) => void) => {
  if (!isFirebaseConfigured || !db) {
    callback([]);
    return () => {};
  }
  const q = query(
    collection(db, 'conversations'),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(q, async (snapshot) => {
    const contacts: { id: string, code: string, issueType: string, status: string, lastMessage: string, timestamp: any, unread: number }[] = [];
    
    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();
      const userId = data.userId;
      const ticketId = docSnap.id;
      
      const messagesQ = query(
        collection(db, 'conversations', ticketId, 'messages'),
        orderBy('createdAt', 'desc')
      );
      
      const messagesSnap = await getDocs(messagesQ);
      let lastMessage = '';
      let timestamp = data.updatedAt;
      let unread = 0;
      
      messagesSnap.forEach(msgDoc => {
        const msg = msgDoc.data();
        if (!lastMessage) {
          lastMessage = msg.text;
          timestamp = msg.createdAt;
        }
        if (msg.senderId !== 'admin' && !msg.read) {
          unread++;
        }
      });
      
      contacts.push({
        id: ticketId,
        code: userId,
        issueType: data.issueType || 'General',
        status: data.status || 'open',
        lastMessage,
        timestamp,
        unread
      });
    }
    
    callback(contacts);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'conversations');
  });
};

export const markMessagesAsRead = async (ticketId: string, readerId: string) => {
  if (!isFirebaseConfigured || !db) return;
  try {
    const q = query(
      collection(db, 'conversations', ticketId, 'messages'),
      where('read', '==', false)
    );
    
    const snapshot = await getDocs(q);
    snapshot.forEach(async (document) => {
      const msg = document.data();
      if (msg.senderId !== readerId) {
        await updateDoc(doc(db, 'conversations', ticketId, 'messages', document.id), { read: true });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `conversations/${ticketId}/messages`);
  }
};

export const getUserDetails = async (userId: string) => {
  if (!isFirebaseConfigured || !db) return null;
  try {
    const docRef = doc(db, 'access_codes', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching user details", error);
    return null;
  }
};

export const subscribeToNotifications = (userId: string, callback: (notifications: AppNotification[]) => void) => {
  if (!isFirebaseConfigured || !db) {
    callback([]);
    return () => {};
  }
  const q = query(
    collection(db, 'notifications', userId, 'items'),
    orderBy('timestamp', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const notifications: AppNotification[] = [];
    snapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() } as AppNotification);
    });
    callback(notifications);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, `notifications/${userId}/items`);
  });
};

export const markNotificationAsRead = async (userId: string, notificationId: string) => {
  if (!isFirebaseConfigured || !db) return;
  try {
    await updateDoc(doc(db, 'notifications', userId, 'items', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${userId}/items/${notificationId}`);
  }
};

export const sendMilestoneNotification = async (userId: string, count: number) => {
  if (!isFirebaseConfigured || !db) return;
  try {
    const codeRef = doc(db, 'access_codes', userId);
    const codeSnap = await getDoc(codeRef);
    if (codeSnap.exists()) {
      const data = codeSnap.data();
      if (data.planName?.toLowerCase().includes('free')) {
        return; // Do not store in Firestore for free-tier
      }
    }

    let title = '';
    let body = '';
    
    if (count === 1) {
      title = 'First Generation!';
      body = 'Yo that\'s so great that you are doing it. Welcome aboard!';
    } else if (count === 50) {
      title = '50 Generations Milestone!';
      body = 'Incredible! You\'ve generated 50 images. Keep up the great work!';
    } else if (count === 100) {
      title = '100 Generations Milestone!';
      body = 'Wow! 100 images generated. You are a power user!';
    } else {
      return; // Not a milestone
    }

    await addDoc(collection(db, 'notifications', userId, 'items'), {
      userId,
      title,
      body,
      type: 'milestone',
      timestamp: serverTimestamp(),
      read: false
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${userId}/items`);
  }
};

export const sendQuoteRequestNotification = async (userId: string, details: string) => {
  if (!isFirebaseConfigured || !db) return;
  try {
    const codeRef = doc(db, 'access_codes', userId);
    const codeSnap = await getDoc(codeRef);
    if (codeSnap.exists()) {
      const data = codeSnap.data();
      if (data.planName?.toLowerCase().includes('free')) {
        return; // Do not store in Firestore for free-tier
      }
    }

    // Notify Admin
    await addDoc(collection(db, 'notifications', 'admin', 'items'), {
      userId: 'admin',
      title: 'New Quote Request',
      body: `User ${userId} has requested a quote: ${details}`,
      type: 'quote',
      timestamp: serverTimestamp(),
      read: false
    });
    
    // Notify User
    await addDoc(collection(db, 'notifications', userId, 'items'), {
      userId,
      title: 'Quote Request Sent',
      body: `Your quote request has been sent to our team. We will get back to you shortly.`,
      type: 'quote',
      timestamp: serverTimestamp(),
      read: false
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${userId}/items`);
  }
};
