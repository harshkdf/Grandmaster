import React, { useState, useEffect } from 'react';
import { Board } from './components/Board';
import { GameStatus, Color, Difficulty, BoardTheme } from './types';
import { PieceIcon } from './components/Piece';
import { PieceType } from './types';

export function App() {
  const [gameKey, setGameKey] = useState(0);
  const [gameMode, setGameMode] = useState<'pvp' | 'ai'>('ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [statusMessage, setStatusMessage] = useState("White's Turn");
  const [showMenu, setShowMenu] = useState(false);
  
  // Theme States
  const [appTheme, setAppTheme] = useState<'dark' | 'light'>('dark');
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('classic');

  const handleGameEnd = (status: GameStatus, winner: Color | null) => {
    let msg = "";
    if (status === GameStatus.CHECKMATE) {
      msg = `Checkmate! ${winner === 'w' ? 'White' : 'Black'} Wins!`;
    } else if (status === GameStatus.STALEMATE) {
      msg = "Draw by Stalemate";
    } else if (status === GameStatus.DRAW) {
      msg = "Draw";
    }
    setStatusMessage(msg);
  };

  const restartGame = () => {
    setGameKey(k => k + 1);
    setStatusMessage("White's Turn");
    setShowMenu(false);
  };

  const bgColor = appTheme === 'dark' ? 'bg-[#1e1e1e]' : 'bg-[#f0f2f5]';
  const textColor = appTheme === 'dark' ? 'text-gray-100' : 'text-gray-800';
  const panelColor = appTheme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const subTextColor = appTheme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className={`min-h-screen ${bgColor} flex flex-col items-center justify-center p-2 transition-colors duration-300`}>
      {/* Header */}
      <header className="w-full max-w-[600px] flex justify-between items-center mb-4 px-2">
        <div className="flex items-center gap-3">
            <div className={`w-8 h-8 p-1 rounded-lg ${appTheme === 'dark' ? 'bg-white/10' : 'bg-black/10'}`}>
                <PieceIcon type={PieceType.KNIGHT} color={appTheme === 'dark' ? 'w' : 'b'}/>
            </div>
            <h1 className={`text-2xl font-bold ${textColor} tracking-tight`}>Grand Chess</h1>
        </div>
        <button 
          onClick={() => setShowMenu(!showMenu)}
          className={`${appTheme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-white hover:bg-gray-100'} px-3 py-1.5 rounded-lg ${textColor} text-sm font-medium shadow-md transition-all`}
        >
          Settings
        </button>
      </header>

      {/* Main Game Area */}
      <div className="flex flex-col items-center gap-4 w-full">
        
        {/* Status Bar */}
        <div className={`${panelColor} px-6 py-2 rounded-full shadow-lg border`}>
            <span className={`text-base font-semibold ${textColor}`}>{statusMessage}</span>
        </div>

        <Board 
          gameKey={gameKey}
          gameMode={gameMode}
          difficulty={difficulty}
          theme={boardTheme}
          onGameEnd={handleGameEnd}
        />

        {/* Quick Actions */}
        <div className="flex gap-4">
           <button onClick={restartGame} className="flex items-center gap-2 bg-[#769656] hover:bg-[#658248] px-6 py-3 rounded-xl font-bold text-white shadow-xl active:transform active:scale-95 transition-all">
             New Game
           </button>
        </div>
      </div>

      {/* Settings Modal */}
      {showMenu && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`${panelColor} w-full max-w-md rounded-2xl p-6 shadow-2xl border`}>
            <div className="flex justify-between items-center mb-6">
               <h2 className={`text-2xl font-bold ${textColor}`}>Settings</h2>
               <button onClick={() => setShowMenu(false)} className={`${subTextColor} hover:${textColor}`}>
                 ✕
               </button>
            </div>
            
            <div className="space-y-6">
              {/* App Theme Toggle */}
              <div>
                <label className={`block ${subTextColor} text-sm font-bold mb-2 uppercase tracking-wider`}>App Theme</label>
                <div className="flex bg-black/10 rounded-lg p-1">
                   <button 
                     onClick={() => setAppTheme('light')}
                     className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${appTheme === 'light' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                     Light ☀️
                   </button>
                   <button 
                     onClick={() => setAppTheme('dark')}
                     className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${appTheme === 'dark' ? 'bg-gray-700 shadow text-white' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                     Dark 🌙
                   </button>
                </div>
              </div>

               {/* Board Theme */}
               <div>
                <label className={`block ${subTextColor} text-sm font-bold mb-2 uppercase tracking-wider`}>Board Theme</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['classic', 'wood', 'ocean', 'grayscale'] as BoardTheme[]).map(t => (
                    <button
                      key={t}
                      onClick={() => setBoardTheme(t)}
                      className={`p-3 rounded-lg text-sm font-medium transition-all border-2 capitalize
                        ${boardTheme === t 
                          ? 'border-blue-500 bg-blue-500/10 text-blue-500' 
                          : `${appTheme === 'dark' ? 'border-gray-700 text-gray-400 hover:border-gray-600' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`
                        }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-gray-500/20 my-4" />

              <div>
                <label className={`block ${subTextColor} text-sm font-bold mb-2 uppercase tracking-wider`}>Game Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setGameMode('ai')}
                    className={`p-3 rounded-lg font-medium transition-colors border-2 ${gameMode === 'ai' ? 'border-blue-500 bg-blue-500 text-white' : `${appTheme === 'dark' ? 'border-gray-700 text-gray-300' : 'border-gray-200 text-gray-600'}`}`}
                  >
                    Vs AI
                  </button>
                  <button 
                    onClick={() => setGameMode('pvp')}
                    className={`p-3 rounded-lg font-medium transition-colors border-2 ${gameMode === 'pvp' ? 'border-blue-500 bg-blue-500 text-white' : `${appTheme === 'dark' ? 'border-gray-700 text-gray-300' : 'border-gray-200 text-gray-600'}`}`}
                  >
                    2 Player
                  </button>
                </div>
              </div>

              {gameMode === 'ai' && (
                 <div>
                    <label className={`block ${subTextColor} text-sm font-bold mb-2 uppercase tracking-wider`}>Difficulty</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                        <button
                          key={d}
                          onClick={() => setDifficulty(d)}
                          className={`p-2 capitalize rounded-lg text-sm font-medium transition-colors border-2 ${difficulty === d ? 'border-green-500 bg-green-500 text-white' : `${appTheme === 'dark' ? 'border-gray-700 text-gray-300' : 'border-gray-200 text-gray-600'}`}`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                 </div>
              )}

              <div className="pt-2">
                <button 
                  onClick={restartGame}
                  className="w-full bg-[#769656] hover:bg-[#658248] py-3.5 rounded-xl font-bold text-white shadow-lg transition-colors"
                >
                  Start New Game
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}