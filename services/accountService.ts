
import { AccountProfile, AccessCodeData, DriveConfig } from '../types';
import { getAccessCode, consumeImage } from './accessCodeService';
import { dbService } from './dbService';

const STORAGE_KEY_ACTIVE_ID = 'philono_active_account_id';
const STORAGE_KEY_GUEST_USAGE = 'philono_guest_usage';

export const GUEST_LIMIT = 5;

// --- Local Storage Management ---

// Replaced localStorage with IndexedDB
export const getStoredAccounts = async (): Promise<AccountProfile[]> => {
  return await dbService.getAllAccounts();
};

export const saveAccount = async (account: AccountProfile): Promise<void> => {
  await dbService.saveAccount(account);
};

export const deleteAccount = async (id: string): Promise<void> => {
    await dbService.deleteAccount(id);
    const active = getActiveAccountId();
    if (active === id) {
        localStorage.removeItem(STORAGE_KEY_ACTIVE_ID);
    }
};

export const setActiveAccountId = (id: string): void => {
  localStorage.setItem(STORAGE_KEY_ACTIVE_ID, id);
};

export const getActiveAccountId = (): string | null => {
  return localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
};

export const createGuestAccount = (): AccountProfile => {
    // Guest accounts are ephemeral in terms of DB, but we return a structure for the app state
    return {
        id: 'guest',
        displayName: 'Guest User',
        accessCode: null,
        avatarId: 'guest',
        status: 'active',
        createdAt: Date.now()
    };
};

export const getGuestUsage = (): number => {
    return parseInt(localStorage.getItem(STORAGE_KEY_GUEST_USAGE) || '0', 10);
};

export const incrementGuestUsage = (): void => {
    const current = getGuestUsage();
    localStorage.setItem(STORAGE_KEY_GUEST_USAGE, (current + 1).toString());
};

// --- Firestore Interactions ---

export const validateAccessCode = async (code: string): Promise<AccessCodeData | null> => {
  try {
    const data = await getAccessCode(code);
    
    if (data) {
      return { 
        code: code.trim(), 
        planName: data.planName || 'Unknown Plan',
        usage: data.usedImages || 0,
        limit: data.maxImages || 0,
        isActive: true,
        role: data.role === 'admin' ? 'admin' : 'user'
      } as AccessCodeData;
    }
    return null;
  } catch (error: any) {
    console.error(error);
    throw new Error(error.message || "Unknown error");
  }
};

export const incrementAccessCodeUsage = async (code: string): Promise<void> => {
    try {
        await consumeImage(code);
    } catch (error) {
        console.error("Failed to update usage:", error);
        throw error;
    }
};

export const getAccessCodeDetails = async (code: string): Promise<AccessCodeData | null> => {
    return validateAccessCode(code);
};

// --- Drive Configuration Persistence (IndexedDB) ---

export const saveDriveConfigToAccount = async (accountId: string, config: DriveConfig): Promise<void> => {
    const account = await dbService.getAccount(accountId);
    if (!account) throw new Error("Account not found");
    
    account.driveConfig = config;
    await dbService.saveAccount(account);
};

export const removeDriveConfigFromAccount = async (accountId: string): Promise<void> => {
    const account = await dbService.getAccount(accountId);
    if (!account) throw new Error("Account not found");
    
    delete account.driveConfig;
    await dbService.saveAccount(account);
};
