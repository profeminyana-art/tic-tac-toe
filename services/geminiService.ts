
import { GoogleGenAI } from "@google/genai";
import { Player, Difficulty } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAiCommentary = async (
  board: Player[],
  lastMove: number,
  playerMark: Player,
  difficulty: Difficulty,
  winner: Player | 'Draw' | null
): Promise<string> => {
  try {
    const boardStr = board.map((cell, i) => cell || i).join(', ');
    const prompt = `
      You are an elite Tic-Tac-Toe master AI playing against a human.
      Current Board State (index 0-8): [${boardStr}]
      Last move made at index: ${lastMove}
      Player mark: ${playerMark}
      Difficulty level: ${difficulty}
      Game status: ${winner ? `Game over. Winner is ${winner}` : 'Game in progress'}

      Task: Provide a short, witty, and engaging commentary (max 15 words). 
      If the game is in progress, either taunt the player or give a cryptic hint.
      If the game is over, react to the result.
      Be charismatic and slightly competitive.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.8,
        topP: 0.95,
        maxOutputTokens: 50,
      }
    });

    return response.text?.trim() || "Your move, human.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Interesting move...";
  }
};
