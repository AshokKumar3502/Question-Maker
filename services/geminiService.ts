import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GenerationConfig, Difficulty, Question } from "../types";

// Define the response schema strictly
const questionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "The formal question text." },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Array of possible answers."
          },
          correctAnswerIndex: { type: Type.INTEGER, description: "The 0-based index of the correct option." },
          explanation: { type: Type.STRING, description: "Detailed academic explanation." },
          topic: { type: Type.STRING, description: "The specific topic or chapter this question covers." },
          difficulty: { type: Type.STRING, description: "Easy, Medium, or Hard" },
        },
        required: ["text", "options", "correctAnswerIndex", "explanation", "topic", "difficulty"]
      }
    }
  },
  required: ["questions"]
};

export const generateQuizFromContent = async (
  fileBase64: string | null,
  mimeType: string | null,
  textContent: string | null,
  config: GenerationConfig,
  customPrompt?: string
): Promise<Question[]> => {
  
  // DIRECTLY USE KEY - Solves "API Key is missing" in Vercel/Production
  const apiKey = "AIzaSyB5K_AYfNec_pdlbVKzVL1U3WtDXX9hcHA";

  if (!apiKey) {
    throw new Error("API Key is missing. Please check your configuration.");
  }

  const ai = new GoogleGenAI({ apiKey: apiKey });

  const difficultyPrompt = config.difficulty === Difficulty.Mixed 
    ? "a mix of Easy, Medium, and Hard" 
    : config.difficulty;

  const systemInstruction = `
    You are an expert academic exam creator. 
    Your task is to analyze the provided study material and generate high-quality Multiple Choice Questions (MCQs).
    
    Rules:
    1. If the content already contains MCQs, extract them, fix formatting, and ensure they have explanations.
    2. If the content is study material (text, notes, slides), generate NEW questions based on the content.
    3. Generate exactly ${config.questionCount} questions if possible.
    4. Difficulty level: ${difficultyPrompt}.
    5. Each question must have ${config.optionCount} options.
    6. Language: Professional, academic English. No markdown in the JSON fields.
    7. ${config.pageRange ? `Focus specifically on content within page range: ${config.pageRange}.` : ''}
    ${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}
  `;

  const parts: any[] = [];
  
  // Handle File Input (Images/PDFs via Gemini Multimodal) or Text
  if (fileBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType
      }
    });
    parts.push({ text: "Generate MCQs from this document." });
  } else if (textContent) {
    parts.push({ text: textContent });
  } else {
    throw new Error("No content provided for generation.");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        role: 'user',
        parts: parts
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: questionSchema,
        temperature: 0.3, // Lower temperature for more factual generation
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from AI.");

    const parsed = JSON.parse(jsonText);
    
    // Post-process to ensure IDs and integrity
    const questions: Question[] = parsed.questions.map((q: any, index: number) => ({
      id: `gen-${Date.now()}-${index}`,
      text: q.text,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: q.explanation,
      topic: q.topic || "General",
      difficulty: q.difficulty as Difficulty
    }));

    return questions;

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw new Error("Failed to generate quiz. Please check your API Key and input.");
  }
};