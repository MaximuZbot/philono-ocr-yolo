
import { InstagramData } from "../types";
import { GoogleGenAI, Type } from "@google/genai";

const optimizeImageForAnalysis = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIMENSION = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIMENSION) {
            height *= MAX_DIMENSION / width;
            width = MAX_DIMENSION;
          }
        } else {
          if (height > MAX_DIMENSION) {
            width *= MAX_DIMENSION / height;
            height = MAX_DIMENSION;
          }
        }

        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            reject(new Error("Could not create canvas context"));
            return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        resolve(dataUrl.split(',')[1]);
      };
      
      img.onerror = () => reject(new Error("Failed to load image for optimization"));
    };
    
    reader.onerror = () => reject(new Error("Input read error."));
  });
};

export const generateCampaignInsights = async (campaignData: any): Promise<string> => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Configuration Error: API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });

  const systemInstructionText = `You are a professional, strategic, neutral, and concise data analyst.
Your task is to analyze the provided campaign performance data and generate strategic insights.

STRICT GUIDELINES:
- DO NOT suggest paid promotions or boosting.
- DO NOT say obvious things (e.g., "this post has high likes").
- DO NOT insult or blame creators.
- DO NOT give generic filler advice.
- Compare against averages and identify patterns, not just numbers.
- Suggest direction, not commands.

VARIATION REQUIREMENT:
Provide a mix of the following insight types, ensuring you do not repeat the same structure every time:
1. Growth insight
2. Underperformance insight
3. Consistency insight
4. Reach vs Engagement insight

Return the insights as a clean, readable text block (no markdown formatting like ** or #, just plain text paragraphs).`;

  const prompt = `Analyze this campaign data:\n${JSON.stringify(campaignData, null, 2)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstructionText,
        temperature: 0.7,
      },
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Error generating insights:", error);
    return "Failed to generate AI insights.";
  }
};

export const analyzeInstagramReel = async (imageFile: File, imageId: string): Promise<InstagramData> => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
      throw new Error("Configuration Error: API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  let base64Image: string;
  try {
    base64Image = await optimizeImageForAnalysis(imageFile);
  } catch (e) {
      throw new Error("Failed to process image data.");
  }

  const systemInstructionText = `You are Philono, an expert visual extraction engine for Instagram Reels.
  
  Your task is to extract metrics strictly based on specific visual icons. You must distinguish between Reposts, Shares, and Saves carefully.
  
  VISUAL MAPPING RULES (Strictly follow this order):
  
  1. USERNAME: Look for the "Follow" button. The username is the text immediately to the left of the "Follow" button. It may also be next to the circular profile picture. Ignore any text directly underneath the username (this is usually song/music info). Only extract the top line text as the username.
  2. VIEWS: Always located at the bottom of the screen. Often accompanied by a "Play" triangle icon.
  3. LIKES: Located at the bottom, next to the views. Look for the HEART icon (❤️). IMPORTANT: If there are multiple heart icons or like counts (e.g., at the top left or top right), IGNORE THEM. ONLY consider the like count located at the bottom.
  4. COMMENTS: Located under the likes on the right side. Look for the SPEECH BUBBLE icon (💬).
  5. SHARES: Number closest to the PAPER PLANE icon (✈️). 
  6. REPOSTS: Look specifically for a "cycle/loop" icon (two arrows). If this specific icon is NOT present, return "0" or null.
  7. SAVES: Number closest to the BOOKMARK / RIBBON icon (🔖).
  
  OUTPUT REQUIREMENT:
  - Return JSON only.
  - Normalize numbers (e.g., "1.2M" -> "1200000").
  - If a metric is not found, return null.
  - Include a \`confidence_score\` (0-100) indicating how certain you are about the extracted metrics. A low score indicates ambiguity or poor image quality where human intervention might be needed.
  `;

  const prompt = `Analyze this image. image_id: "${imageId}". Extract: Username, Likes, Views, Comments, Reposts, Shares, Saves, and a confidence_score.`;
  
  const imagePart = {
    inlineData: {
      mimeType: "image/jpeg",
      data: base64Image,
    },
  };
  const textPart = {
    text: prompt,
  };

  const maxRetries = 2; 
  let attempt = 0;
  let delay = 1000; 

  while (attempt <= maxRetries) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: { parts: [imagePart, textPart] },
        config: {
          systemInstruction: systemInstructionText,
          responseMimeType: "application/json",
          temperature: 0.1,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              image_id: { type: Type.STRING },
              status: { type: Type.STRING },
              data: {
                type: Type.OBJECT,
                properties: {
                  username: { type: Type.STRING },
                  likes_count: { type: Type.STRING },
                  views_count: { type: Type.STRING },
                  comments_count: { type: Type.STRING },
                  reposts_count: { type: Type.STRING },
                  shares_count: { type: Type.STRING },
                  saves_count: { type: Type.STRING },
                  confidence_score: { type: Type.NUMBER }
                },
              },
              error_reason: { type: Type.STRING }
            },
            required: ["image_id", "status"]
          }
        }
      });

      const jsonText = response.text;

      if (!jsonText) throw new Error("Empty response from engine.");

      let parsedResponse: any;

      try {
        parsedResponse = JSON.parse(jsonText);
      } catch (parseError) {
        throw new Error("Output parsing failed.");
      }
      
      if (parsedResponse.status === 'error') {
          throw new Error(parsedResponse.error_reason || 'Analysis completed with errors.');
      }

      return parsedResponse.data as InstagramData;

    } catch (error: any) {
      attempt++;
      const msg = error.message || '';
      const isTransient = msg.includes('429') || msg.includes('503') || msg.includes('fetch failed');

      if (isTransient && attempt <= maxRetries) {
        console.warn(`Attempt ${attempt} failed. Retrying...`);
        const waitTime = delay + (Math.random() * 500);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        delay *= 1.5; 
      } else {
        console.error("Gemini Processing Error:", error);
        throw new Error("Analysis request could not be completed.");
      }
    }
  }
  
  throw new Error("Operation timed out.");
};
