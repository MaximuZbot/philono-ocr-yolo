
import { InstagramData, BoundingBox } from "../types";
import * as ort from 'onnxruntime-web';

// Since Tesseract.js is loaded from a CDN, we need to declare its type for TypeScript
declare const Tesseract: any;

// Class names should correspond to your trained YOLO model's classes.
// 0: comments, 1: likes, 2: number, 3: shares, 4: username, 5: views
const CLASS_NAMES = ['comments', 'likes', 'number', 'shares', 'username', 'views'];

async function runOCR(image: HTMLImageElement | HTMLCanvasElement, box: BoundingBox): Promise<string> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const sx = box.x1;
    const sy = box.y1;
    const sWidth = box.x2 - box.x1;
    const sHeight = box.y2 - box.y1;
    canvas.width = sWidth;
    canvas.height = sHeight;
    ctx.drawImage(image, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);

    const { data: { text } } = await Tesseract.recognize(canvas, 'eng');
    return text.trim().replace(/\s/g, '');
}

function getDistance(box1: BoundingBox, box2: BoundingBox): number {
    const center1X = (box1.x1 + box1.x2) / 2;
    const center1Y = (box1.y1 + box1.y2) / 2;
    const center2X = (box2.x1 + box2.x2) / 2;
    const center2Y = (box2.y1 + box2.y2) / 2;
    return Math.sqrt(Math.pow(center1X - center2X, 2) + Math.pow(center1Y - center2Y, 2));
}

export const analyzeWithYolo = async (imageFile: File, session: ort.InferenceSession): Promise<InstagramData | null> => {
    const maxRetries = 2;
    let attempt = 0;
    let lastError: any;

    // Retry loop: If analysis fails, wait 2 seconds and try again
    while (attempt <= maxRetries) {
        try {
            const image = new Image();
            const imageUrl = URL.createObjectURL(imageFile);
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = reject;
                image.src = imageUrl;
            });
            URL.revokeObjectURL(imageUrl);
            
            const canvas = document.createElement('canvas');
            canvas.width = 640;
            canvas.height = 640;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(image, 0, 0, 640, 640);
            const imageData = ctx.getImageData(0, 0, 640, 640);
            
            const pixelData = imageData.data;
            
            const red = [], green = [], blue = [];
            for (let i = 0; i < pixelData.length; i += 4) {
                red.push(pixelData[i] / 255);
                green.push(pixelData[i + 1] / 255);
                blue.push(pixelData[i + 2] / 255);
            }
            const transposed = red.concat(green).concat(blue);
            const tensor = new ort.Tensor('float32', new Float32Array(transposed), [1, 3, 640, 640]);

            const feeds: Record<string, ort.Tensor> = {};
            feeds[session.inputNames[0]] = tensor;
            const results = await session.run(feeds);
            const outputData = results[session.outputNames[0]].data as Float32Array;

            const boxes: BoundingBox[] = [];
            const output_height = 6; // x, y, w, h, score, class_id
            for(let i = 0; i < outputData.length; i += output_height) {
                const score = outputData[i + 4];
                if (score > 0.5) { // Confidence threshold
                    const classId = Math.round(outputData[i + 5]);
                    const x = outputData[i] * (image.width / 640);
                    const y = outputData[i + 1] * (image.height / 640);
                    const w = outputData[i + 2] * (image.width / 640);
                    const h = outputData[i + 3] * (image.height / 640);
                    boxes.push({
                        classId,
                        className: CLASS_NAMES[classId],
                        score,
                        x1: x - w / 2,
                        y1: y - h / 2,
                        x2: x + w / 2,
                        y2: y + h / 2,
                    });
                }
            }

            const icons = boxes.filter(b => b.className !== 'number');
            const numbers = boxes.filter(b => b.className === 'number');
            const usernameBox = icons.find(b => b.className === 'username');

            let username = null;
            if(usernameBox) {
                username = await runOCR(image, usernameBox);
            }

            const data: InstagramData = {
                username,
                likes_count: null,
                views_count: null,
                comments_count: null,
                shares_count: null,
                reposts_count: null,
                saves_count: null,
            };

            for (const icon of icons) {
                if(icon.className === 'username') continue;
                
                let closestNumber: BoundingBox | null = null;
                let minDistance = Infinity;

                for (const num of numbers) {
                    const distance = getDistance(icon, num);
                    if (distance < minDistance) {
                        minDistance = distance;
                        closestNumber = num;
                    }
                }
                
                if (closestNumber) {
                    const textValue = await runOCR(image, closestNumber);
                    const keyStr = icon.className + '_count';
                    // Safe assignment based on keys present in InstagramData
                    if (keyStr === 'likes_count' || keyStr === 'comments_count' || keyStr === 'shares_count' || keyStr === 'views_count') {
                        // @ts-ignore
                        data[keyStr] = textValue;
                    }
                }
            }
            
            // Allow null username if other metrics were found, but prefer username
            if(data.username !== null || data.likes_count !== null || data.views_count !== null) {
                return data;
            } else {
                throw new Error("YOLO detection yielded incomplete data.");
            }

        } catch (error) {
            lastError = error;
            attempt++;
            if (attempt <= maxRetries) {
                console.warn(`YOLO analysis failed attempt ${attempt}. Retrying in 2s...`, error);
                // Wait for 2 seconds before retrying
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
    }

    console.error("YOLO analysis failed after retries.", lastError);
    throw lastError || new Error("YOLO analysis failed.");
};
