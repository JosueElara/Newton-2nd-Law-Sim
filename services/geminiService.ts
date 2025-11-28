import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const explainPhysics = async (mass: number, force: number, friction: number, acceleration: number): Promise<string> => {
  try {
    const prompt = `
      Actúa como un profesor de física experto y entusiasta. 
      Explica brevemente qué está sucediendo en un sistema físico con los siguientes datos:
      - Objeto (Carrito): ${mass} kg
      - Fuerza Aplicada: ${force} N
      - Fuerza de Fricción: ${friction} N
      - Aceleración Resultante: ${acceleration.toFixed(2)} m/s²

      Explica por qué la aceleración es esa basándote en la Segunda Ley de Newton (F = ma). 
      Si la aceleración es 0, explica por qué no se mueve.
      Mantén la respuesta concisa (máximo 3 frases) y fácil de entender.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No se pudo generar la explicación.";
  } catch (error) {
    console.error("Error generating explanation:", error);
    return "Ocurrió un error al consultar a la IA.";
  }
};