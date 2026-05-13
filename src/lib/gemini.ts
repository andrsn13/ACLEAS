/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";

export async function callGeminiStream(
  systemPrompt: string, 
  history: { role: 'user' | 'model', text: string }[], 
  apiKey: string
) {
  if (!apiKey) throw new Error('NO_API_KEY');

  const ai = new GoogleGenAI({ apiKey });
  
  // Format history for generateContentStream
  const contents = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.text }]
  }));

  const response = await ai.models.generateContentStream({
    model: "gemini-3.1-flash-lite", // Fast text model
    contents: contents,
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.7
    }
  });

  return response;
}

export async function callGeminiStructured(
  systemPrompt: string,
  history: { role: 'user' | 'model', text: string }[],
  apiKey: string,
  schema: any
) {
  if (!apiKey) throw new Error('NO_API_KEY');

  const ai = new GoogleGenAI({ apiKey });

  const contents = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.text }]
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: contents,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.7
    }
  });

  return response.text;
}
