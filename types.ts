
export type EloLevel = 200 | 800 | 1200 | 1800 | 2400;

export interface BotProfile {
  name: string;
  elo: EloLevel;
  avatar: string;
  description: string;
}

export interface ChatMessage {
  text: string;
  type: 'funny' | 'serious';
  timestamp: number;
}

export interface GameSettings {
  showLegalMoves: boolean;
  enableChat: boolean;
  boardTheme: 'brown' | 'wood';
  pieceTheme: 'neo';
}
