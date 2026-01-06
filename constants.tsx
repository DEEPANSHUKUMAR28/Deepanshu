
import { BotProfile, EloLevel } from './types';

// The specific chimney man with Santa hat image provided by the user
export const CHIMNEY_BOT_IMG = "https://i.ibb.co/Vv0mX7N/bot-chimney.png";

export const BOT_PROFILES: Record<EloLevel, BotProfile> = {
  200: {
    name: "Baby Deep",
    elo: 200,
    avatar: CHIMNEY_BOT_IMG,
    description: "I just got into this chimney. Is the horse supposed to move like an L?"
  },
  800: {
    name: "Deep Jr.",
    elo: 800,
    avatar: CHIMNEY_BOT_IMG,
    description: "I've started collecting soot. And your pawns. Mostly your pawns."
  },
  1200: {
    name: "Deep",
    elo: 1200,
    avatar: CHIMNEY_BOT_IMG,
    description: "The classic chimney experience. Warm, cozy, and your king is trapped."
  },
  1800: {
    name: "Deep Pro",
    elo: 1800,
    avatar: CHIMNEY_BOT_IMG,
    description: "I can see the entire board through the smoke. Your position is terminal."
  },
  2400: {
    name: "Grand Deep",
    elo: 2400,
    avatar: CHIMNEY_BOT_IMG,
    description: "I am the chimney. I am the soot. I am the reason you'll quit chess today."
  }
};

export const COLORS = {
  boardLight: '#eeeed2',
  boardDark: '#769656',
  highlight: 'rgba(255, 255, 0, 0.5)',
  legalMove: 'rgba(0, 0, 0, 0.1)',
};

export const PIECE_ASSETS: Record<string, string> = {
  'wP': 'https://www.chess.com/chess-themes/pieces/neo/150/wp.png',
  'wN': 'https://www.chess.com/chess-themes/pieces/neo/150/wn.png',
  'wB': 'https://www.chess.com/chess-themes/pieces/neo/150/wb.png',
  'wR': 'https://www.chess.com/chess-themes/pieces/neo/150/wr.png',
  'wQ': 'https://www.chess.com/chess-themes/pieces/neo/150/wq.png',
  'wK': 'https://www.chess.com/chess-themes/pieces/neo/150/wk.png',
  'bP': 'https://www.chess.com/chess-themes/pieces/neo/150/bp.png',
  'bN': 'https://www.chess.com/chess-themes/pieces/neo/150/bn.png',
  'bB': 'https://www.chess.com/chess-themes/pieces/neo/150/bb.png',
  'bR': 'https://www.chess.com/chess-themes/pieces/neo/150/br.png',
  'bQ': 'https://www.chess.com/chess-themes/pieces/neo/150/bq.png',
  'bK': 'https://www.chess.com/chess-themes/pieces/neo/150/bk.png',
};
