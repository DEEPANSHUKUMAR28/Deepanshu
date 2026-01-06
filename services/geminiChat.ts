
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const FALLBACK_MESSAGES = [
  "Nice move... for a human living outside a chimney.",
  "I'm literally in a chimney and I can still see that blunder.",
  "Are you even trying or is your brain filled with soot?",
  "Checkmate is coming. It smells like roasted beginner.",
  "I've analyzed this position. You lose in every chimney in the world.",
  "Stop playing and start cleaning my chimney. You're better at that.",
  "Is that your king? He looks as dusty as my basement.",
  "Move faster. The smoke is starting to get to me.",
  "I've seen pawns with more ambition than you.",
  "That move was so bad it extinguished my fireplace."
];

export const generateBotComment = async (
  botName: string, 
  elo: number, 
  gameState: string, 
  lastMove: string
): Promise<string> => {
  // Increase chance for Gemini response for better 'savage' feel
  if (Math.random() < 0.2 && process.env.API_KEY) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are 'Deep', a savage, funny chess bot (ELO ${elo}) who literally lives inside a chimney. 
        The human player just made this move: ${lastMove}. 
        Give a quick, extremely snarky, roast-style comment. 
        Incorporate 'chimney', 'soot', 'smoke', or 'santa' references if possible.
        Keep it under 10 words. Be mean but funny. No emojis. No punctuation besides periods.`,
      });
      return response.text.trim();
    } catch (error) {
      console.error("Gemini Error:", error);
    }
  }

  return FALLBACK_MESSAGES[Math.floor(Math.random() * FALLBACK_MESSAGES.length)];
};
