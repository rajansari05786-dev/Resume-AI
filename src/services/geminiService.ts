import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface SkillGap {
  skill: string;
  bridgeSuggestion: string;
}

export interface ResumeAnalysis {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  skillsFound: string[];
  skillGaps: SkillGap[];
  improvementSuggestions: string[];
  suitableRoles: string[];
}

export async function analyzeResume(resumeText: string): Promise<ResumeAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following resume text and provide a structured evaluation. 
    Identify specific skill gaps based on common industry requirements for the candidate's likely target roles and suggest how to bridge them.
    Resume Text:
    ${resumeText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: {
            type: Type.NUMBER,
            description: "A suitability score from 0 to 100 based on professional standards.",
          },
          summary: {
            type: Type.STRING,
            description: "A brief professional summary of the candidate.",
          },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Key professional strengths identified.",
          },
          weaknesses: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Areas where the resume or experience is lacking.",
          },
          skillsFound: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of technical and soft skills extracted.",
          },
          skillGaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING, description: "The missing or underdeveloped skill." },
                bridgeSuggestion: { type: Type.STRING, description: "How to acquire or demonstrate this skill." },
              },
              required: ["skill", "bridgeSuggestion"],
            },
            description: "Specific skill gaps identified based on industry standards.",
          },
          improvementSuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Actionable advice to improve the resume or career profile.",
          },
          suitableRoles: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Job titles or roles this candidate is well-suited for.",
          },
        },
        required: ["score", "summary", "strengths", "weaknesses", "skillsFound", "skillGaps", "improvementSuggestions", "suitableRoles"],
      },
    },
  });

  try {
    return JSON.parse(response.text || "{}") as ResumeAnalysis;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Failed to analyze resume. Please try again.");
  }
}
