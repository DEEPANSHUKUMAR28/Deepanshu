
import React, { useState, useCallback } from 'react';
import { Chess, Square, Move } from 'chess.js';
import ChessPiece from './ChessPiece';
import { COLORS } from '../constants';

interface ChessBoardProps {
  game: Chess;
  onMove: (move: string | { from: string, to: string, promotion?: string }) => void;
  showLegalMoves: boolean;
}

const ChessBoard: React.FC<ChessBoardProps> = ({ game, onMove, showLegalMoves }) => {
  const [draggedFrom, setDraggedFrom] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{from: string, to: string} | null>(null);

  const board = game.board();

  const handleDragStart = (e: React.DragEvent, square: Square) => {
    if (game.turn() !== 'w') return; // Only allow dragging white pieces
    setDraggedFrom(square);
    const moves = game.moves({ square, verbose: true }).map(m => m.to);
    setLegalMoves(moves);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, toSquare: Square) => {
    e.preventDefault();
    if (draggedFrom && draggedFrom !== toSquare) {
      try {
        const moveAttempt = { from: draggedFrom, to: toSquare, promotion: 'q' };
        onMove(moveAttempt);
        setLastMove({ from: draggedFrom, to: toSquare });
      } catch (e) {
        // Invalid move
      }
    }
    setDraggedFrom(null);
    setLegalMoves([]);
  };

  const handleClick = (square: Square) => {
    if (game.turn() !== 'w') return;

    if (draggedFrom) {
        if (legalMoves.includes(square)) {
            onMove({ from: draggedFrom, to: square, promotion: 'q' });
            setLastMove({ from: draggedFrom, to: square });
            setDraggedFrom(null);
            setLegalMoves([]);
        } else {
            setDraggedFrom(square);
            setLegalMoves(game.moves({ square, verbose: true }).map(m => m.to));
        }
    } else {
        const piece = game.get(square);
        if (piece && piece.color === 'w') {
            setDraggedFrom(square);
            setLegalMoves(game.moves({ square, verbose: true }).map(m => m.to));
        }
    }
  };

  const renderSquare = (square: Square, i: number, j: number) => {
    const isDark = (i + j) % 2 === 1;
    const piece = board[i][j];
    const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);
    const isLegal = legalMoves.includes(square);
    const isSelected = draggedFrom === square;

    return (
      <div 
        key={square}
        className="relative w-full h-full flex items-center justify-center transition-colors duration-200"
        style={{ backgroundColor: isDark ? COLORS.boardDark : COLORS.boardLight }}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, square)}
        onClick={() => handleClick(square)}
      >
        {/* Selection / Last Move Highlight */}
        {(isSelected || isLastMove) && (
          <div className="absolute inset-0 bg-yellow-400 opacity-40" />
        )}

        {/* Piece */}
        {piece && (
          <ChessPiece 
            type={piece.type} 
            color={piece.color} 
            onDragStart={(e) => handleDragStart(e, square)} 
          />
        )}

        {/* Legal Move Indicators */}
        {showLegalMoves && isLegal && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {piece ? (
              <div className="w-[80%] h-[80%] rounded-full border-4 border-black/10" />
            ) : (
              <div className="w-4 h-4 rounded-full bg-black/10" />
            )}
          </div>
        )}

        {/* Square Notation */}
        {j === 0 && (
          <span className={`absolute top-0.5 left-0.5 text-[10px] font-bold ${isDark ? 'text-[#f0d9b5]' : 'text-[#b58863]'}`}>
            {8 - i}
          </span>
        )}
        {i === 7 && (
          <span className={`absolute bottom-0.5 right-0.5 text-[10px] font-bold ${isDark ? 'text-[#f0d9b5]' : 'text-[#b58863]'}`}>
            {String.fromCharCode(97 + j)}
          </span>
        )}
      </div>
    );
  };

  const squares: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const square = `${String.fromCharCode(97 + j)}${8 - i}` as Square;
      squares.push(renderSquare(square, i, j));
    }
  }

  return (
    <div className="aspect-square w-full grid grid-cols-8 grid-rows-8 shadow-2xl rounded overflow-hidden select-none border-4 border-[#3c3a37]">
      {squares}
    </div>
  );
};

export default ChessBoard;
