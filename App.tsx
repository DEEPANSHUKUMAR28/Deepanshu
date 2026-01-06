
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import ChessBoard from './components/ChessBoard';
import BotHeader from './components/BotHeader';
import GameInfo from './components/GameInfo';
import SelectionScreen from './components/SelectionScreen';
import { EloLevel } from './types';
import { BOT_PROFILES } from './constants';
import { getBestMove } from './services/chessEngine';
import { generateBotComment } from './services/geminiChat';

// Audio assets for chess events
const CHESS_SOUNDS = {
  move: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-self.mp3',
  capture: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/capture.mp3',
  check: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-check.mp3',
  gameEnd: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/game-end.mp3',
  gameStart: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/notify.mp3'
};

// Use a dynamic import for confetti to avoid blocking
const triggerConfetti = async () => {
  try {
    const confetti = (await import('https://esm.sh/canvas-confetti')).default;
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#81b64c', '#ffffff', '#ff0000']
    });
  } catch (e) { console.error(e); }
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'selecting' | 'playing'>('selecting');
  const [game, setGame] = useState(new Chess());
  const [currentLevel, setCurrentLevel] = useState<EloLevel>(1200);
  const [lastBotComment, setLastBotComment] = useState<string | null>(null);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [showLegalMoves, setShowLegalMoves] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [shakeBoard, setShakeBoard] = useState(false);
  const [savageMode, setSavageMode] = useState(true);
  
  const botThinkRef = useRef(false);
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  // Initialize audio on mount
  useEffect(() => {
    Object.entries(CHESS_SOUNDS).forEach(([key, url]) => {
      audioRefs.current[key] = new Audio(url);
    });
  }, []);

  const playSound = useCallback((type: keyof typeof CHESS_SOUNDS) => {
    if (!soundEnabled || !audioRefs.current[type]) return;
    const audio = audioRefs.current[type];
    audio.currentTime = 0;
    audio.play().catch(() => {}); // Catch autoplay block errors
  }, [soundEnabled]);

  const handleGameEndSounds = useCallback((gameInstance: Chess) => {
    if (gameInstance.isGameOver()) {
      playSound('gameEnd');
      if (gameInstance.isCheckmate() && gameInstance.turn() === 'b') {
        triggerConfetti();
      }
    }
  }, [playSound]);

  const makeBotMove = useCallback(async () => {
    if (game.isGameOver() || botThinkRef.current) return;

    botThinkRef.current = true;
    setIsBotThinking(true);
    
    // Playing faster: 600ms delay instead of 1000ms
    await new Promise(resolve => setTimeout(resolve, 600));

    const move = getBestMove(game, currentLevel);
    
    if (move) {
      const gameCopy = new Chess(game.fen());
      try {
        const result = gameCopy.move(move);
        setGame(gameCopy);

        // Sound triggers
        if (gameCopy.isGameOver()) {
          playSound('gameEnd');
        } else if (gameCopy.isCheck()) {
          playSound('check');
        } else if (result.captured) {
          playSound('capture');
        } else {
          playSound('move');
        }

        if (result.captured || result.san.includes('+')) {
            setShakeBoard(true);
            setTimeout(() => setShakeBoard(false), 300);
        }

        if (savageMode) {
          generateBotComment(
            BOT_PROFILES[currentLevel].name,
            currentLevel,
            gameCopy.fen(),
            result.san
          ).then(comment => {
            setLastBotComment(comment);
            setTimeout(() => setLastBotComment(null), 4000);
          });
        }
      } catch (e) {
        console.error("Illegal move suggested by engine:", move);
      }
    }
    
    setIsBotThinking(false);
    botThinkRef.current = false;
  }, [game, currentLevel, savageMode, playSound]);

  useEffect(() => {
    if (gameState === 'playing' && game.turn() === 'b' && !game.isGameOver()) {
      makeBotMove();
    }
  }, [game, gameState, makeBotMove]);

  const onMove = (move: string | { from: string, to: string, promotion?: string }) => {
    if (game.turn() !== 'w' || isBotThinking) return false;
    
    try {
      const gameCopy = new Chess(game.fen());
      const result = gameCopy.move(move);
      setGame(gameCopy);

      // Sound triggers
      if (gameCopy.isGameOver()) {
        playSound('gameEnd');
        if (gameCopy.isCheckmate()) triggerConfetti();
      } else if (gameCopy.isCheck()) {
        playSound('check');
      } else if (result.captured) {
        playSound('capture');
      } else {
        playSound('move');
      }

      return true;
    } catch (e) {
      return false;
    }
  };

  const restartGame = () => {
    setGame(new Chess());
    setLastBotComment("Starting again? Try to survive for more than 10 moves this time.");
    setTimeout(() => setLastBotComment(null), 3000);
    playSound('gameStart');
  };

  const selectLevel = (level: EloLevel) => {
    setCurrentLevel(level);
    setGameState('playing');
    setGame(new Chess());
    playSound('gameStart');
  };

  const quitToMenu = () => {
    setGameState('selecting');
  };

  if (gameState === 'selecting') {
    return <SelectionScreen onSelect={selectLevel} />;
  }

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#161512] font-sans selection:bg-[#81b64c]">
      {/* Side Navigation */}
      <div className="hidden lg:flex w-20 flex-col bg-[#211f1c] items-center py-6 border-r border-[#3c3a37] shrink-0">
        <div className="mb-10 cursor-pointer hover:opacity-80 transition-opacity" onClick={quitToMenu}>
          <div className="w-10 h-10 bg-[#81b64c] rounded flex items-center justify-center shadow-lg">
             <i className="fas fa-chess-knight text-white text-xl"></i>
          </div>
        </div>
        <div className="flex flex-col gap-8">
          <button className="text-[#81b64c] transition-colors" title="Play" onClick={restartGame}>
            <i className="fas fa-play text-2xl"></i>
          </button>
          <button className="text-gray-500 hover:text-white transition-colors" title="Settings" onClick={() => setShowSettings(true)}>
            <i className="fas fa-cog text-2xl"></i>
          </button>
          <button className="text-gray-500 hover:text-white transition-colors" title="Quit" onClick={quitToMenu}>
            <i className="fas fa-door-open text-2xl"></i>
          </button>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-4 md:p-8 gap-10 overflow-y-auto">
        <div className={`flex flex-col w-full max-w-[600px] relative transition-transform duration-150 ${shakeBoard ? 'translate-y-1 animate-wiggle' : ''}`}>
          
          <BotHeader 
            bot={BOT_PROFILES[currentLevel]} 
            lastComment={lastBotComment}
            isThinking={isBotThinking}
          />
          
          <div className="relative">
            <ChessBoard 
              game={game} 
              onMove={onMove} 
              showLegalMoves={showLegalMoves} 
            />
            
            {/* Game Over Overlay */}
            {game.isGameOver() && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-20 rounded animate-pop-in">
                <div className="bg-[#262421] p-8 rounded-2xl shadow-2xl text-center border border-[#3c3a37] max-w-sm w-full mx-4">
                  <div className="w-24 h-24 bg-[#3c3a37] rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-[#81b64c] animate-bounce">
                    <i className={`fas ${game.turn() === 'b' ? 'fa-crown text-yellow-400' : 'fa-skull text-red-500'} text-4xl`}></i>
                  </div>
                  <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">
                    {game.isCheckmate() ? (game.turn() === 'b' ? 'YOU WON!' : 'DEFEATED') : 'DRAW'}
                  </h2>
                  <p className="text-gray-400 mb-8 italic">
                    {game.isCheckmate() 
                      ? (game.turn() === 'b' ? "How... how did you beat a bot in a chimney?" : "Back to the basics, human.") 
                      : 'A draw? I guess we both played like chimneys today.'}
                  </p>
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={restartGame}
                      className="w-full bg-[#81b64c] hover:bg-[#95c65d] text-white py-4 rounded-xl font-bold transition-all transform active:scale-95 shadow-[0_5px_0_0_#4a752c] text-lg"
                    >
                      Rematch
                    </button>
                    <button 
                      onClick={quitToMenu}
                      className="w-full py-3 text-gray-400 hover:text-white font-bold transition-all"
                    >
                      Quit to Menu
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between bg-[#262421] p-3 rounded-b-lg border-t border-[#3c3a37]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#3c3a37] rounded flex items-center justify-center border-2 border-[#81b64c]/30">
                 <i className="fas fa-user text-2xl text-gray-500"></i>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-sm">Player</span>
                <span className="text-green-500 text-[10px] font-bold uppercase tracking-widest animate-pulse">Live</span>
              </div>
            </div>
            <div className="flex gap-2">
               <button onClick={() => setShowLegalMoves(!showLegalMoves)} className={`w-10 h-10 rounded bg-[#3c3a37] flex items-center justify-center transition-all ${showLegalMoves ? 'text-[#81b64c] shadow-inner shadow-black/50' : 'text-gray-600'}`}>
                  <i className="fas fa-eye"></i>
               </button>
               <button onClick={() => setShowSettings(true)} className="w-10 h-10 rounded bg-[#3c3a37] text-gray-400 flex items-center justify-center">
                  <i className="fas fa-sliders-h"></i>
               </button>
            </div>
          </div>
        </div>

        {/* Sidebar Info/History */}
        <div className="flex flex-col gap-4 w-full md:w-[320px] shrink-0">
           <GameInfo 
            game={game} 
            onRestart={restartGame} 
            onLevelChange={selectLevel}
            currentLevel={currentLevel}
           />
           
           <div className="bg-[#262421] rounded-lg p-5 border border-[#3c3a37] shadow-lg">
              <h4 className="text-[#81b64c] text-xs font-black uppercase mb-4 flex items-center justify-between">
                 <span>Live Feed</span>
                 <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              </h4>
              <div className="space-y-4">
                 <div className="bg-[#1e1c1a] p-3 rounded border-l-4 border-yellow-500">
                    <p className="text-xs text-gray-300">Bot is currently in a <b>Savage</b> mood.</p>
                 </div>
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Response Latency</span>
                    <span className="text-white font-mono">600ms</span>
                 </div>
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Engine Efficiency</span>
                    <span className="text-white font-mono">High</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Enhanced Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowSettings(false)}></div>
           <div className="relative bg-[#262421] w-full max-w-md rounded-3xl border border-[#3c3a37] shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-8">
              <div className="flex justify-between items-center mb-8">
                 <h2 className="text-3xl font-black text-white tracking-tight">GAME SETTINGS</h2>
                 <button onClick={() => setShowSettings(false)} className="w-10 h-10 rounded-full hover:bg-white/10 text-gray-400 flex items-center justify-center transition-all"><i className="fas fa-times text-xl"></i></button>
              </div>
              
              <div className="space-y-8">
                 <div className="flex items-center justify-between group">
                    <div>
                       <div className="text-white font-bold text-lg group-hover:text-[#81b64c] transition-colors">Savage Trash Talk</div>
                       <div className="text-gray-500 text-sm">Let the bot roast your every move</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer scale-110">
                      <input type="checkbox" checked={savageMode} onChange={() => setSavageMode(!savageMode)} className="sr-only peer" />
                      <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#81b64c] shadow-inner"></div>
                    </label>
                 </div>

                 <div className="flex items-center justify-between group">
                    <div>
                       <div className="text-white font-bold text-lg group-hover:text-[#81b64c] transition-colors">Sound Effects</div>
                       <div className="text-gray-500 text-sm">Piece movements and alerts</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer scale-110">
                      <input type="checkbox" checked={soundEnabled} onChange={() => setSoundEnabled(!soundEnabled)} className="sr-only peer" />
                      <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#81b64c] shadow-inner"></div>
                    </label>
                 </div>

                 <div className="flex items-center justify-between group">
                    <div>
                       <div className="text-white font-bold text-lg group-hover:text-[#81b64c] transition-colors">Show Legal Moves</div>
                       <div className="text-gray-500 text-sm">Visual aids for your next move</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer scale-110">
                      <input type="checkbox" checked={showLegalMoves} onChange={() => setShowLegalMoves(!showLegalMoves)} className="sr-only peer" />
                      <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#81b64c] shadow-inner"></div>
                    </label>
                 </div>

                 <div className="space-y-4">
                    <div className="text-white font-bold text-lg">Board Focus Mode</div>
                    <div className="grid grid-cols-2 gap-3">
                        <button className="py-4 bg-[#81b64c] text-white rounded-2xl font-black text-xs uppercase shadow-[0_4px_0_0_#4a752c]">Chess.com Classic</button>
                        <button className="py-4 bg-[#3c3a37] text-gray-500 rounded-2xl font-black text-xs uppercase opacity-50 cursor-not-allowed">Neon Cyber (Pro)</button>
                    </div>
                 </div>
              </div>

              <button 
                onClick={() => setShowSettings(false)}
                className="mt-12 w-full bg-white text-black py-4 rounded-2xl font-black transition-all hover:scale-[1.02] active:scale-95 text-lg"
              >
                APPLY & CLOSE
              </button>
           </div>
        </div>
      )}

      <style>{`
        @keyframes wiggle {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-wiggle {
          animation: wiggle 0.1s ease-in-out infinite;
        }
        @keyframes pop-in {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-pop-in {
          animation: pop-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
