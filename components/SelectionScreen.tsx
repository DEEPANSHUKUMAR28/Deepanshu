
import React from 'react';
import { BOT_PROFILES, CHIMNEY_BOT_IMG } from '../constants';
import { EloLevel } from '../types';

interface SelectionScreenProps {
  onSelect: (elo: EloLevel) => void;
}

const SelectionScreen: React.FC<SelectionScreenProps> = ({ onSelect }) => {
  return (
    <div className="fixed inset-0 bg-[#161512] flex flex-col items-center justify-center p-6 z-50 overflow-y-auto">
      <div className="mb-12 text-center animate-title">
        <div className="flex items-center justify-center gap-3 mb-2">
           <div className="w-12 h-1 bg-[#81b64c] rounded-full"></div>
           <span className="text-gray-500 font-black uppercase tracking-[0.4em] text-xs">The Legend Returns</span>
           <div className="w-12 h-1 bg-[#81b64c] rounded-full"></div>
        </div>
        <h1 className="text-8xl font-black text-white mb-2 tracking-tighter drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
          DEEP <span className="text-[#81b64c]">CHESS</span>
        </h1>
        <p className="text-gray-400 font-bold uppercase tracking-widest text-sm opacity-60">Soot, Smoke, and Checkmate</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 w-full max-w-7xl px-4">
        {([200, 800, 1200, 1800, 2400] as EloLevel[]).map((elo, idx) => (
          <div 
            key={elo}
            onClick={() => onSelect(elo)}
            className="bg-[#262421] hover:bg-[#2d2b28] border-2 border-[#3c3a37] hover:border-[#81b64c] rounded-3xl p-6 flex flex-col items-center transition-all cursor-pointer group hover:-translate-y-4 shadow-2xl relative overflow-hidden active:scale-95"
            style={{ animationDelay: `${idx * 0.1}s`, animation: 'fade-up 0.5s ease-out forwards' }}
          >
            <div className="absolute -top-4 -right-4 bg-[#81b64c]/10 w-24 h-24 rounded-full blur-3xl group-hover:bg-[#81b64c]/20 transition-all"></div>
            
            <div className="w-32 h-32 mb-6 rounded-2xl bg-[#1e1c1a] p-3 border-2 border-[#3c3a37] group-hover:border-[#81b64c] group-hover:rotate-3 transition-all relative">
              <img src={CHIMNEY_BOT_IMG} alt="" className="w-full h-full object-contain drop-shadow-lg" />
              <div className="absolute bottom-1 right-1 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-black text-white border border-white/10 uppercase">
                LVL {idx + 1}
              </div>
            </div>
            
            <h3 className="text-2xl font-black text-white mb-1 group-hover:text-[#81b64c] transition-colors tracking-tight">{BOT_PROFILES[elo].name}</h3>
            <div className="text-[#81b64c] font-black text-sm mb-4 font-mono tracking-widest">{elo} ELO</div>
            
            <p className="text-gray-500 text-xs text-center leading-relaxed h-10 line-clamp-2 italic mb-6">
               "{BOT_PROFILES[elo].description}"
            </p>
            
            <div className="w-full py-3.5 bg-[#3c3a37] group-hover:bg-[#81b64c] text-white font-black rounded-xl transition-all flex items-center justify-center gap-2 group-hover:shadow-[0_10px_20px_rgba(129,182,76,0.3)] text-sm uppercase tracking-tighter">
               CHALLENGE <i className="fas fa-bolt text-xs group-hover:animate-bounce"></i>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 flex flex-wrap justify-center gap-12 text-gray-500 font-black uppercase text-[10px] tracking-widest opacity-40">
        <div className="flex items-center gap-2"><i className="fas fa-chess-rook"></i> 5 Difficulty Levels</div>
        <div className="flex items-center gap-2"><i className="fas fa-fire"></i> Chimney Mode Active</div>
        <div className="flex items-center gap-2"><i className="fas fa-brain"></i> Powered by Gemini</div>
      </div>

      <style>{`
        @keyframes title {
          0% { transform: translateY(-20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes fade-up {
          0% { transform: translateY(20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .animate-title {
          animation: title 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
};

export default SelectionScreen;
