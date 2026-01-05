import React, { useState, useEffect, useRef } from 'react';
import { ChessEngine } from '../game/engine';
import { PieceIcon } from './Piece';
import { Position, Move, Color, PieceType, GameStatus, Difficulty, BoardTheme } from '../types';
import { PromotionModal } from './PromotionModal';
import { ChessAI } from '../game/ai';

interface BoardProps {
  gameMode: 'pvp' | 'ai';
  difficulty: Difficulty;
  theme: BoardTheme;
  onGameEnd: (status: GameStatus, winner: Color | null) => void;
  gameKey: number; // to force reset
}

export const Board: React.FC<BoardProps> = ({ gameMode, difficulty, theme, onGameEnd, gameKey }) => {
  const engineRef = useRef(new ChessEngine());
  const [board, setBoard] = useState(engineRef.current.board);
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [promotionPending, setPromotionPending] = useState<{ move: Move, callback: (type: PieceType) => void } | null>(null);
  const [turn, setTurn] = useState<Color>('w');
  const [status, setStatus] = useState<GameStatus>(GameStatus.ACTIVE);
  const aiThinkingRef = useRef(false);

  useEffect(() => {
    engineRef.current = new ChessEngine();
    updateState();
    setSelectedPos(null);
    setValidMoves([]);
    setLastMove(null);
    setPromotionPending(null);
    aiThinkingRef.current = false;
  }, [gameKey]);

  const updateState = () => {
    setBoard([...engineRef.current.board.map(row => [...row])]);
    setTurn(engineRef.current.turn);
    setStatus(engineRef.current.status);
  };

  useEffect(() => {
    if (gameMode === 'ai' && turn === 'b' && status === GameStatus.ACTIVE && !aiThinkingRef.current) {
      aiThinkingRef.current = true;
      setTimeout(() => {
        const depth = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
        const ai = new ChessAI(engineRef.current, depth);
        const bestMove = ai.getBestMove();
        if (bestMove) executeMove(bestMove);
        aiThinkingRef.current = false;
      }, 500);
    }
  }, [turn, status, gameMode, difficulty]);

  useEffect(() => {
    if (status !== GameStatus.ACTIVE) {
      const winner = status === GameStatus.CHECKMATE ? (turn === 'w' ? 'b' : 'w') : null;
      onGameEnd(status, winner);
    }
  }, [status]);

  // Premium Theme Colors
  const themes = {
    classic: { 
      light: 'bg-[#eeeed2]', 
      dark: 'bg-[#769656]', 
      highlight: 'bg-[#f5f682]', 
      selected: 'bg-[#baca44]',   
      textLight: 'text-[#eeeed2]',
      textDark: 'text-[#769656]'
    },
    wood: { 
      light: 'bg-[#ecdbb3]', 
      dark: 'bg-[#a3794f]', 
      highlight: 'bg-[#d4c355]', 
      selected: 'bg-[#cba847]',
      textLight: 'text-[#ecdbb3]',
      textDark: 'text-[#a3794f]'
    },
    ocean: { 
      light: 'bg-[#dee3e6]', 
      dark: 'bg-[#8ca2ad]', 
      highlight: 'bg-[#7eb2cf]', 
      selected: 'bg-[#6aaecf]',
      textLight: 'text-[#dee3e6]',
      textDark: 'text-[#8ca2ad]'
    },
    grayscale: { 
      light: 'bg-[#e0e0e0]', 
      dark: 'bg-[#686868]', 
      highlight: 'bg-[#909090]', 
      selected: 'bg-[#a0a0a0]',
      textLight: 'text-[#e0e0e0]',
      textDark: 'text-[#686868]'
    },
  };

  const currentTheme = themes[theme] || themes.classic;

  const getSquareColor = (r: number, c: number) => {
    return (r + c) % 2 === 0 ? currentTheme.light : currentTheme.dark;
  };

  const getNotationColor = (r: number, c: number) => {
    return (r + c) % 2 === 0 ? currentTheme.textDark : currentTheme.textLight;
  };

  const handleSquareClick = (r: number, c: number) => {
    if (status !== GameStatus.ACTIVE || (gameMode === 'ai' && turn === 'b') || promotionPending) return;

    const clickedPiece = board[r][c];
    const isSameColor = clickedPiece?.color === turn;

    if (isSameColor) {
      if (selectedPos?.row === r && selectedPos?.col === c) {
        setSelectedPos(null);
        setValidMoves([]);
      } else {
        setSelectedPos({ row: r, col: c });
        const moves = engineRef.current.getLegalMoves().filter(m => m.from.row === r && m.from.col === c);
        setValidMoves(moves);
      }
      return;
    }

    if (selectedPos) {
      const move = validMoves.find(m => m.to.row === r && m.to.col === c);
      if (move) {
        if (move.flags.isPromotion) {
            setPromotionPending({
                move,
                callback: (type) => {
                    executeMove({ ...move, promotion: type });
                    setPromotionPending(null);
                }
            });
        } else {
            executeMove(move);
        }
      } else {
        setSelectedPos(null);
        setValidMoves([]);
      }
    }
  };

  const executeMove = (move: Move) => {
    engineRef.current.makeMove(move);
    setLastMove(move);
    setSelectedPos(null);
    setValidMoves([]);
    updateState();
  };

  const isSelected = (r: number, c: number) => selectedPos?.row === r && selectedPos?.col === c;
  const isLastMoveFrom = (r: number, c: number) => lastMove?.from.row === r && lastMove?.from.col === c;
  const isLastMoveTo = (r: number, c: number) => lastMove?.to.row === r && lastMove?.to.col === c;
  const isValidMoveTarget = (r: number, c: number) => validMoves.some(m => m.to.row === r && m.to.col === c);
  const isKingCheck = (r: number, c: number) => {
      const p = board[r][c];
      return p?.type === PieceType.KING && p.color === turn && engineRef.current.isCheck(turn);
  };

  return (
    <div className="relative flex justify-center items-center p-1">
      <div 
        className="grid grid-cols-8 grid-rows-8 shadow-2xl rounded-sm overflow-hidden"
        style={{
          width: 'min(92vw, 70vh, 560px)',
          height: 'min(92vw, 70vh, 560px)',
          aspectRatio: '1/1'
        }}
      >
        {board.map((row, r) => (
          row.map((piece, c) => (
            <div
              key={`${r}-${c}`}
              onClick={() => handleSquareClick(r, c)}
              className={`relative flex items-center justify-center
                ${getSquareColor(r, c)}
                ${isSelected(r, c) ? currentTheme.selected : ''}
                ${(isLastMoveFrom(r, c) || isLastMoveTo(r, c)) ? currentTheme.highlight : ''}
              `}
              style={{
                width: '100%',
                height: '100%',
              }}
            >
              {/* Rank Notation (Numbers) - Top Left */}
              {c === 0 && (
                <span className={`absolute top-0.5 left-1 text-[min(3vw,11px)] leading-none font-bold pointer-events-none select-none ${getNotationColor(r,c)}`}>
                  {8-r}
                </span>
              )}
              
              {/* File Notation (Letters) - Bottom Right */}
              {r === 7 && (
                <span className={`absolute bottom-0.5 right-1 text-[min(3vw,11px)] leading-none font-bold pointer-events-none select-none ${getNotationColor(r,c)}`}>
                  {String.fromCharCode(97+c)}
                </span>
              )}

              {/* Move Indicator */}
              {isValidMoveTarget(r, c) && (
                <div className={`absolute rounded-full z-10 pointer-events-none
                  ${piece 
                    ? 'w-full h-full border-[5px] border-black/10 rounded-none' 
                    : 'w-[25%] h-[25%] bg-black/15'
                  }
                `} />
              )}

              {/* Check Highlight */}
              {isKingCheck(r, c) && (
                 <div className="absolute inset-0 bg-red-600/50" style={{boxShadow: 'inset 0 0 10px 5px rgba(0,0,0,0.2)'}} />
              )}

              {/* Piece */}
              {piece && (
                <div className="w-[82%] h-[82%] z-20 cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 flex items-center justify-center">
                  <PieceIcon type={piece.type} color={piece.color} />
                </div>
              )}
            </div>
          ))
        ))}
      </div>

      {promotionPending && (
          <PromotionModal color={turn} onSelect={promotionPending.callback} />
      )}
    </div>
  );
};
