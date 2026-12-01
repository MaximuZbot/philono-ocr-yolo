
import * as jose from 'jose';
import { DriveConfig } from '../types';

/**
 * Extracts a File ID from a Google Drive URL.
 * Handles /file/d/ID/view and /drive/folders/ID formats.
 */
export const extractDriveId = (url: string): { id: string, isFolder: boolean } | null => {
    const folderRegex = /\/drive\/([a-zA-Z0-9_\-]+)\/folders\/([a-zA-Z0-9_\-]+)/; // matches /drive/u/0/folders/ID
    const folderRegexSimple = /\/drive\/folders\/([a-zA-Z0-9_\-]+)/;
    const fileRegex = /\/file\/d\/([a-zA-Z0-9_\-]+)/;
    const idParamRegex = /[?&]id=([a-zA-Z0-9_\-]+)/;

    let match = url.match(folderRegex);
    if (match && match[2]) return { id: match[2], isFolder: true };

    match = url.match(folderRegexSimple);
    if (match && match[1]) return { id: match[1], isFolder: true };

    match = url.match(fileRegex);
    if (match && match[1]) return { id: match[1], isFolder: false };

    match = url.match(idParamRegex);
    // Usually ID param is for files, but could be folder. We assume file if not explicit.
    if (match && match[1]) return { id: match[1], isFolder: false };

    return null;
};

export const isGoogleDriveFolderUrl = (url: string): boolean => {
    const extracted = extractDriveId(url);
    return extracted !== null && extracted.isFolder;
};

export const extractFolderId = (url: string): string | null => {
    const extracted = extractDriveId(url);
    return extracted?.isFolder ? extracted.id : null;
};

/**
 * Generates an OAuth2 access token using the Service Account JSON.
 * Uses 'jose' library to sign a JWT client-side.
 */
export const getAccessToken = async (config: DriveConfig): Promise<string> => {
    try {
        const privateKey = await jose.importPKCS8(config.privateKey, 'RS256');
        
        const jwt = await new jose.SignJWT({
            scope: 'https://www.googleapis.com/auth/drive.readonly'
        })
        .setProtectedHeader({ alg: 'RS256' })
        .setIssuer(config.clientEmail)
        .setAudience('https://oauth2.googleapis.com/token')
        .setExpirationTime('1h')
        .setIssuedAt()
        .sign(privateKey);

        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
                grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                assertion: jwt
            })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error_description || 'Failed to authenticate with Google');
        }

        const data = await response.json();
        return data.access_token;

    } catch (e: any) {
        console.error("Auth Error", e);
        throw new Error(`Authentication Failed: ${e.message}`);
    }
};

interface DriveFile {
    id: string;
    name: string;
    mimeType: string;
    webViewLink: string;
}

/**
 * Lists image files from a specific Google Drive folder.
 */
export const listFolderFiles = async (folderId: string, config: DriveConfig): Promise<DriveFile[]> => {
    const accessToken = await getAccessToken(config);
    
    // Query for images only, not trashed, inside the specific folder
    const query = `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`;
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,webViewLink)&pageSize=100`;

    const response = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        throw new Error(`Drive API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.files || [];
};

/**
 * Downloads a file from Drive as a Blob
 */
export const downloadDriveFile = async (fileId: string, config: DriveConfig): Promise<Blob> => {
    const accessToken = await getAccessToken(config);
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
    
    const response = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to download file content");
    }

    return await response.blob();
};
