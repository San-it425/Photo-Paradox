import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface PhotoAnalysis {
  description: string;
  tags: string[];
  people: string[];
  location?: string;
  estimatedYear?: string;
  narrative?: string;
}

export async function analyzePhoto(imageBase64: string, mimeType: string): Promise<PhotoAnalysis> {
  const model = "gemini-3-flash-preview";
  const prompt = `Analyze this photo for a digital archive called "Photo Paradox".
  Extract:
  1. A detailed, emotional description (The story behind the image).
  2. Semantic tags (objects, activities, mood).
  3. People identification (describe their appearance, age, and role if possible).
  4. Estimated location and year based on visual anchors (clothing styles, car models, tech, background).
  5. A short "Daily Memory" type caption.

  Return the result as JSON with properties: description, tags (array), people (array), location, estimatedYear, narrative.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: imageBase64.split(',')[1] || imageBase64, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json"
    }
  });

  const text = response.text || "{}";
  // Clean potential markdown blocks if present even with JSON mime type
  const cleanJson = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleanJson);
}

export async function generateNarrative(photos: { url: string, description: string }[]): Promise<string> {
  const model = "gemini-3-flash-preview";
  const prompt = `You are the "Narrative Engine" of Photo Paradox. 
  Link these photos into a cohesive "Life Narrative". 
  Find "Visual Anchors" (similar objects, people aging, recurring themes over decades).
  Write a poignant, human-centric story that bridges past and present.
  
  Photos metadata:
  ${photos.map((p, i) => `Photo ${i + 1}: ${p.description}`).join('\n')}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  return response.text || "No narrative generated.";
}

export async function simulateRestoration(imageBase64: string, mimeType: string): Promise<{ restoredUrl: string, summary: string }> {
  const model = "gemini-3-flash-preview";
  const prompt = `Identify damages in this old photo scans (scratches, noise, fading). 
  Describe precisely how a GAN (Generative Adversarial Network) would repair it.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: imageBase64.split(',')[1] || imageBase64, mimeType } },
        { text: prompt }
      ]
    }
  });

  return {
    restoredUrl: imageBase64,
    summary: response.text || "Repaired lighting and removed age spots."
  };
}
