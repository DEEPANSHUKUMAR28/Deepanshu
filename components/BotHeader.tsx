
import React from 'react';
import { BotProfile } from '../types';

interface BotHeaderProps {
  bot: BotProfile;
  lastComment: string | null;
  isThinking: boolean;
}

const BotHeader: React.FC<BotHeaderProps> = ({ bot, lastComment, isThinking }) => {
  return (
    <div className="flex items-center gap-4 bg-[#262421] p-3 rounded-t-lg relative border-b border-[#3c3a37] z-30">
      <div className="relative">
        <div className={`w-14 h-14 rounded overflow-hidden border-2 transition-colors duration-500 ${isThinking ? 'border-[#81b64c]' : 'border-[#3c3a37]'} bg-[#1e1c1a] flex items-center justify-center relative`}>
          <img 
            src={bot.avatar} 
            alt={bot.name} 
            className={`w-full h-full object-contain transition-transform duration-300 ${isThinking ? 'scale-110' : 'scale-100'}`} 
          />
          {isThinking && (
            <div className="absolute inset-0 flex items-start justify-center pt-2 pointer-events-none">
               <div className="smoke-particle"></div>
               <div className="smoke-particle delay-1"></div>
               <div className="smoke-particle delay-2"></div>
            </div>
          )}
        </div>
        {isThinking && (
          <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full animate-pulse border-2 border-[#262421]" />
        )}
      </div>
      
      <div className="flex flex-col flex-1">
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg text-white leading-none">{bot.name}</span>
          <span className="bg-[#3c3a37] text-[#81b64c] text-[10px] px-2 py-0.5 rounded font-black uppercase tracking-wider">ELO {bot.elo}</span>
        </div>
        <div className="text-gray-400 text-[11px] italic mt-0.5 truncate max-w-[180px]">{bot.description}</div>
      </div>

      {lastComment && (
        <div className="absolute left-[70px] -top-14 bg-white text-black px-4 py-3 rounded-2xl rounded-bl-none shadow-[0_12px_24px_rgba(0,0,0,0.5)] animate-pop-in z-50 min-w-[150px] max-w-[300px]">
           <div className="absolute -left-2 bottom-0 w-4 h-4 bg-white rotate-45 transform origin-bottom-right" />
           <p className="text-sm font-bold leading-tight tracking-tight">{lastComment}</p>
        </div>
      )}

      <style>{`
        @keyframes pop-in {
          0% { transform: scale(0.5) translateY(20px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        .animate-pop-in {
          animation: pop-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        
        .smoke-particle {
          position: absolute;
          width: 8px;
          height: 8px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          filter: blur(4px);
          animation: rise 1.5s infinite linear;
          opacity: 0;
        }
        .delay-1 { animation-delay: 0.5s; }
        .delay-2 { animation-delay: 1s; }

        @keyframes rise {
          0% { transform: translateY(0) scale(1); opacity: 0.8; }
          100% { transform: translateY(-40px) scale(3); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default BotHeader;
