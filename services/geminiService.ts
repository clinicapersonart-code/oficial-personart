import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ChartData } from "../types";

// Initialize the client strictly with process.env.API_KEY
// We assume process.env.API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Constants for models
const TEXT_MODEL = 'gemini-2.5-flash';
const IMAGE_MODEL = 'gemini-2.5-flash-image';

/**
 * Streams chat response from Gemini.
 */
export const streamChatResponse = async (
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  newMessage: string,
  onChunk: (text: string) => void
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: TEXT_MODEL,
      history: history,
      config: {
        systemInstruction: "You are a helpful, concise, and technically proficient AI assistant.",
      }
    });

    const result = await chat.sendMessageStream({ message: newMessage });
    
    let fullText = "";
    for await (const chunk of result) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
};

/**
 * Generates an image using the Gemini 2.5 Flash Image model.
 */
export const generateImageContent = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts: [{ text: prompt }],
      },
      // Note: responseMimeType is not supported for nano banana series (flash-image)
    });

    // Iterate parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error("No content generated");

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};

/**
 * Generates structured JSON data for visualization.
 */
export const generateChartData = async (prompt: string): Promise<ChartData> => {
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Label for the data point (e.g., Year, Category)" },
        value: { type: Type.NUMBER, description: "Numerical value" },
        category: { type: Type.STRING, description: "Optional grouping category" }
      },
      required: ["name", "value"],
      propertyOrdering: ["name", "value", "category"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "You are a data analyst. Generate realistic but fictional data for visualization based on the user's request. Return ONLY the JSON array."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data generated");
    
    return JSON.parse(text) as ChartData;
  } catch (error) {
    console.error("Data Gen Error:", error);
    throw error;
  }
};
