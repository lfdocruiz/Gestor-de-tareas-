
import { GoogleGenAI, Type } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const refineTaskDescription = async (title: string): Promise<{ suggestedDescription: string, priority: 'low' | 'medium' | 'high' }> => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this task title: "${title}". Suggest a short, actionable one-sentence description and determine if it has 'low', 'medium', or 'high' priority based on common urgency.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          suggestedDescription: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ['low', 'medium', 'high'] }
        },
        required: ["suggestedDescription", "priority"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return { suggestedDescription: "", priority: 'medium' };
  }
};
