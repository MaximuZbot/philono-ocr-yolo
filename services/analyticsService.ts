
import { db, isFirebaseConfigured } from './firebase';
import { collection, query, where, getDocs, doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { UsageLog, CodeUser } from '../types';

export const fetchUsageLogs = async (accessCode: string): Promise<UsageLog[]> => {
    if (!isFirebaseConfigured || !db) return [];
    try {
        const q = query(
            collection(db, 'usage_logs'),
            where('accessCode', '==', accessCode)
        );
        const snapshot = await getDocs(q);
        const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UsageLog));

        // Client-side sort to avoid composite index requirement
        logs.sort((a, b) => {
            const timeA = a.timestamp?.seconds || 0;
            const timeB = b.timestamp?.seconds || 0;
            return timeB - timeA;
        });

        return logs.slice(0, 500);
    } catch (error) {
        console.error("Error fetching usage logs:", error);
        return [];
    }
};

export const fetchCodeUsers = async (accessCode: string): Promise<CodeUser[]> => {
    if (!isFirebaseConfigured || !db) return [];
    try {
        const q = query(
            collection(db, 'code_users'),
            where('accessCode', '==', accessCode)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => doc.data() as CodeUser);
    } catch (error) {
        console.error("Error fetching code users:", error);
        return [];
    }
};

export const logUsage = async (
    accessCode: string,
    name: string,
    stats: { uploaded: number; processed: number; failed: number }
): Promise<void> => {
    if (!accessCode || !isFirebaseConfigured || !db) return;

    try {
        await runTransaction(db, async (transaction) => {
            const batchDate = new Date();
            const dateKey = batchDate.toISOString().split('T')[0]; // YYYY-MM-DD
            const monthKey = dateKey.substring(0, 7); // YYYY-MM
            
            // 1. Resolve Person (Code User)
            const userDocId = `${accessCode}_${name}`;
            const userRef = doc(db, 'code_users', userDocId);
            const userSnap = await transaction.get(userRef);

            if (!userSnap.exists()) {
                transaction.set(userRef, {
                    accessCode,
                    name,
                    totalImagesProcessed: stats.processed,
                    totalBatches: 1,
                    createdAt: serverTimestamp()
                });
            } else {
                const userData = userSnap.data();
                transaction.update(userRef, {
                    totalImagesProcessed: (userData.totalImagesProcessed || 0) + stats.processed,
                    totalBatches: (userData.totalBatches || 0) + 1
                });
            }

            // 2. Write Usage Log Entry
            const logsCol = collection(db, 'usage_logs');
            const newLogRef = doc(logsCol);

            // Determine status strictly based on counts
            let status = 'failed';
            if (stats.processed === stats.uploaded && stats.uploaded > 0) {
                status = 'success';
            } else if (stats.processed > 0) {
                status = 'partial';
            }
            
            transaction.set(newLogRef, {
                accessCode,
                name,
                timestamp: serverTimestamp(),
                dateKey,
                monthKey,
                imagesUploaded: stats.uploaded,
                imagesProcessed: stats.processed,
                imagesFailed: stats.failed,
                batches: 1,
                status // "success" | "partial" | "failed"
            });
        });
        
        console.log(`[Analytics] Transaction committed for ${name}: ${status}`);
    } catch (e) {
        console.error("Failed to persist analytics transaction:", e);
    }
};
