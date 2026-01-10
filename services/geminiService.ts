import { GoogleGenAI, Type, Chat } from "@google/genai";
import { ANALYSIS_SYSTEM_PROMPT } from "../constants";
import { QuestionAnalysis, Difficulty } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const cleanJsonOutput = (text: string): string => {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  return cleaned;
};

export const analyzeImage = async (
  base64Image: string, 
  mimeType: string,
  modelName: string
): Promise<QuestionAnalysis> => {
  
  const isThinkingModel = modelName.includes('gemini-3');
  
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          {
            text: "Bu soruyu analiz et. 'ders', 'konu', 'zorluk' (Kolay/Orta/Zor) ve 'oneri' alanlarını içeren JSON döndür."
          }
        ]
      },
      config: {
        systemInstruction: ANALYSIS_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ders: { type: Type.STRING },
            konu: { type: Type.STRING },
            zorluk: { type: Type.STRING, enum: [Difficulty.Easy, Difficulty.Medium, Difficulty.Hard] },
            oneri: { type: Type.STRING }
          },
          required: ["ders", "konu", "zorluk", "oneri"]
        },
        ...(isThinkingModel && modelName.includes('pro') ? {
          thinkingConfig: { thinkingBudget: 32768 }
        } : {})
      }
    });

    const text = response.text;
    if (!text) throw new Error("Yapay zekadan yanıt alınamadı.");

    const cleanedText = cleanJsonOutput(text);
    return JSON.parse(cleanedText) as QuestionAnalysis;

  } catch (error) {
    console.error("Analiz hatası:", error);
    throw error;
  }
};

export const createChatSession = (modelName: string): Chat => {
  return ai.chats.create({
    model: modelName,
    config: {
      systemInstruction: "Sen yardımsever bir sınav koçu ve öğretmensin. Öğrencilerin hatalarını anlamalarına yardımcı ol, konuları açıkla ve motive et.",
    },
  });
};