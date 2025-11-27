import { GoogleGenAI, Type } from "@google/genai";
import { SmartParseResult } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Parses a natural language string into a structured timesheet entry.
 */
export const parseTimesheetEntry = async (input: string): Promise<SmartParseResult> => {
  const today = new Date();
  const dateContext = `Today is ${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Extract work log data from the text. 
    ${dateContext}
    
    Key extraction rules:
    1. If text mentions "tools" (like ChatGPT, Claude, Excel Macro), put in 'toolsUsed'.
    2. If text compares time (e.g., "Used to take 1 hour, now takes 10 mins"), extract 'timeBefore' and 'timeAfter' in HOURS (convert minutes to decimal hours, e.g. 30min = 0.5).
    3. If 'frequency' is mentioned (e.g. "do this weekly"), estimate 'frequencyPerMonth' (weekly = 4, daily = 20).
    4. Time format: HH:mm (24h).
    
    Text to parse: "${input}"`,
    config: {
      systemInstruction: "You are a smart assistant for an efficiency tracking timesheet. Extract details about work done, tools used, and time saved.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING, description: "YYYY-MM-DD" },
          startTime: { type: Type.STRING, description: "HH:mm" },
          endTime: { type: Type.STRING, description: "HH:mm" },
          projectName: { type: Type.STRING },
          description: { type: Type.STRING },
          toolsUsed: { type: Type.STRING, description: "List of AI or software tools used" },
          aiPurpose: { type: Type.STRING, description: "Why the tool was used (e.g., Generate code, Summarize)" },
          timeBefore: { type: Type.NUMBER, description: "Time taken BEFORE using the tool (in Hours)" },
          timeAfter: { type: Type.NUMBER, description: "Time taken AFTER using the tool (in Hours)" },
          frequencyPerMonth: { type: Type.NUMBER, description: "How many times this task is done per month" },
        },
        required: ["description"],
      },
    },
  });

  const jsonText = response.text;
  if (!jsonText) {
    throw new Error("No response from AI");
  }

  try {
    return JSON.parse(jsonText) as SmartParseResult;
  } catch (e) {
    console.error("Failed to parse JSON", e);
    throw new Error("AI returned invalid JSON");
  }
};