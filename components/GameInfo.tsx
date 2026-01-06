
import React from 'react';
import { Chess } from 'chess.js';
import { EloLevel } from '../types';

interface GameInfoProps {
  game: Chess;
  onRestart: () => void;
  onLevelChange: (level: EloLevel) => void;
  currentLevel: EloLevel;
}

const GameInfo: React.FC<GameInfoProps> = ({ game, onRestart, onLevelChange, currentLevel }) => {
  const history = game.history();
  const movesPairs = [];
  for (let i = 0; i < history.length; i += 2) {
    movesPairs.push([history[i], history[i + 1]]);
  }

  return (
    <div className="flex flex-col h-full bg-[#262421] rounded-lg p-4 w-full md:w-[320px]">
      <div className="mb-4">
        <h3 className="text-gray-400 text-xs font-bold uppercase mb-2">Bot Difficulty</h3>
        <div className="grid grid-cols-3 gap-2">
          {([200, 800, 1200, 1800, 2400] as EloLevel[]).map((elo) => (
            <button
              key={elo}
              onClick={() => onLevelChange(elo)}
              className={`text-sm py-2 rounded font-bold transition-all ${
                currentLevel === elo 
                  ? 'bg-[#81b64c] text-white shadow-[0_4px_0_0_#4a752c]' 
                  : 'bg-[#3c3a37] text-gray-300 hover:bg-[#454340]'
              }`}
            >
              {elo}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 bg-[#1e1c1a] rounded p-2 custom-scrollbar">
        <table className="w-full text-sm">
          <thead className="text-gray-500 border-b border-[#3c3a37]">
            <tr>
              <th className="text-left py-1 w-10 font-normal">#</th>
              <th className="text-left py-1 font-bold">White</th>
              <th className="text-left py-1 font-bold">Black</th>
            </tr>
          </thead>
          <tbody>
            {movesPairs.map((pair, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'bg-[#2a2825]' : ''}>
                <td className="text-gray-500 py-1.5">{idx + 1}.</td>
                <td className="font-medium py-1.5">{pair[0]}</td>
                <td className="font-medium py-1.5">{pair[1] || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button 
        onClick={onRestart}
        className="w-full bg-[#3c3a37] hover:bg-[#454340] text-white font-bold py-3 rounded transition-colors flex items-center justify-center gap-2"
      >
        <i className="fas fa-undo"></i> New Game
      </button>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3c3a37; border-radius: 3px; }
      `}</style>
    </div>
  );
};

export default GameInfo;
