
import { Chess, Move } from 'chess.js';

const PIECE_VALUES: Record<string, number> = {
  p: 10, n: 32, b: 33, r: 50, q: 90, k: 900
};

// Simplified evaluation function for speed
export const evaluateBoard = (game: Chess): number => {
  let totalEvaluation = 0;
  const board = game.board();

  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const piece = board[i][j];
      if (piece) {
        const value = PIECE_VALUES[piece.type] || 0;
        // Basic positional bonus (center control)
        const positionalBonus = (i > 2 && i < 5 && j > 2 && j < 5) ? 2 : 0;
        totalEvaluation += (piece.color === 'w' ? (value + positionalBonus) : -(value + positionalBonus));
      }
    }
  }
  return totalEvaluation;
};

const minimax = (game: Chess, depth: number, alpha: number, beta: number, isMaximizingPlayer: boolean): number => {
  if (depth === 0 || game.isGameOver()) {
    return -evaluateBoard(game);
  }

  const moves = game.moves();
  // Move sorting: prioritized captures for better alpha-beta pruning
  moves.sort((a, b) => (b.includes('x') ? 1 : 0) - (a.includes('x') ? 1 : 0));

  if (isMaximizingPlayer) {
    let bestEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evalValue = minimax(game, depth - 1, alpha, beta, !isMaximizingPlayer);
      game.undo();
      bestEval = Math.max(bestEval, evalValue);
      alpha = Math.max(alpha, evalValue);
      if (beta <= alpha) break;
    }
    return bestEval;
  } else {
    let bestEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evalValue = minimax(game, depth - 1, alpha, beta, !isMaximizingPlayer);
      game.undo();
      bestEval = Math.min(bestEval, evalValue);
      beta = Math.min(beta, evalValue);
      if (beta <= alpha) break;
    }
    return bestEval;
  }
};

export const getBestMove = (game: Chess, elo: number): string | null => {
  const moves = game.moves();
  if (moves.length === 0) return null;

  // Level logic
  if (elo === 200) {
    if (Math.random() > 0.05) return moves[Math.floor(Math.random() * moves.length)];
  }
  
  if (elo === 800) {
    if (Math.random() > 0.4) {
      const captures = game.moves({ verbose: true }).filter(m => m.captured);
      if (captures.length > 0) return captures[Math.floor(Math.random() * captures.length)].san;
    }
    return moves[Math.floor(Math.random() * moves.length)];
  }

  // Optimized depth for web performance
  let depth = 2; 
  if (elo >= 1200) depth = 2;
  if (elo >= 1800) depth = 3;
  if (elo >= 2400) depth = 3; // Capped at 3 for instant responsiveness, depth 4 can hang JS thread

  let bestMove = null;
  let bestValue = -Infinity;

  // Root level alpha-beta search
  for (const move of moves) {
    game.move(move);
    const boardValue = minimax(game, depth - 1, -Infinity, Infinity, false);
    game.undo();
    if (boardValue > bestValue) {
      bestValue = boardValue;
      bestMove = move;
    }
  }

  return bestMove || moves[0];
};
