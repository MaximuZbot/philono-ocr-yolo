import { InstagramData } from "../types";

// Since Tesseract.js is loaded from a CDN, we need to declare its type for TypeScript
declare const Tesseract: any;

const convertToNumber = (s: string): number => {
    const cleanS = s.replace(/,/g, '').toLowerCase();
    let multiplier = 1;
    if (cleanS.endsWith('k')) {
        multiplier = 1000;
    } else if (cleanS.endsWith('m')) {
        multiplier = 1000000;
    }
    return parseFloat(cleanS) * multiplier;
};

const parseOcrText = (text: string): InstagramData | null => {
    let username: string | null = null;
    const lines = text.split('\n');

    // Find username
    for (const line of lines) {
        const usernameMatch = line.match(/^@([\w.]+)/);
        if (usernameMatch) {
            username = `@${usernameMatch[1]}`;
            break;
        }
    }

    // Heuristic: If we can't find a username, the OCR probably failed badly.
    if (!username) {
        return null;
    }
    
    const allNumbers = text.match(/\b(\d{1,3}(,\d{3})*(\.\d+)?|\d+)[kKm M]?\b/g) || [];

    const potentialCounts = allNumbers
      .map(s => s.trim())
      .filter(s => !/^\d{4,}$/.test(s) || s.length < 7) // Filter out things that are likely not counts (e.g., timestamps, long IDs)
      .map(convertToNumber)
      .sort((a, b) => b - a); // Sort descending

    if (potentialCounts.length < 2) {
        return null;
    }
    
    // Heuristic adjustment for new schema (no views)
    // Old mapping was: Views -> Likes -> Comments -> Shares
    // New Schema asks for: Likes, Comments, Shares, Reposts, Saves.
    // Without specific icons, OCR is very lossy. We will try to map loosely.
    
    // Assume largest remaining is Likes if we aren't tracking views explicitly
    const likes_count = String(potentialCounts[0] || '0');
    const comments_count = String(potentialCounts[1] || '0');
    const shares_count = String(potentialCounts[2] || '0');
    const reposts_count = '0';
    const saves_count = '0';
    
    const extractedData: InstagramData = {
        username,
        likes_count,
        comments_count,
        shares_count,
        reposts_count,
        saves_count,
        views_count: null,
    };

    if (extractedData.username) {
        return extractedData;
    }

    return null;
};

export const analyzeLocally = async (imageFile: File): Promise<InstagramData | null> => {
    const worker = await Tesseract.createWorker('eng');
    try {
        const { data } = await worker.recognize(imageFile);
        const parsedData = parseOcrText(data.text);
        return parsedData;
    } catch (error) {
        console.error("Tesseract.js OCR error:", error);
        return null;
    } finally {
        await worker.terminate();
    }
};