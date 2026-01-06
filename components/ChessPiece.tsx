
import React from 'react';
import { PIECE_ASSETS } from '../constants';

interface ChessPieceProps {
  type: string;
  color: 'w' | 'b';
  onDragStart: (e: React.DragEvent) => void;
}

const ChessPiece: React.FC<ChessPieceProps> = ({ type, color, onDragStart }) => {
  const pieceKey = `${color}${type.toUpperCase()}`;
  const assetUrl = PIECE_ASSETS[pieceKey];

  return (
    <div 
      draggable 
      onDragStart={onDragStart}
      className="w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center select-none"
    >
      <img 
        src={assetUrl} 
        alt={pieceKey} 
        className="w-[85%] h-[85%] object-contain drop-shadow-md"
        onDragStart={(e) => e.preventDefault()} // Let parent handle drag
      />
    </div>
  );
};

export default ChessPiece;
