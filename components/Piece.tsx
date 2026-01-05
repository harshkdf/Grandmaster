import React from 'react';
import { PieceType, Color } from '../types';

interface PieceProps {
  type: PieceType;
  color: Color;
}

export const PieceIcon: React.FC<PieceProps> = ({ type, color }) => {
  const isWhite = color === 'w';
  const fill = isWhite ? "#f8f9fa" : "#1f2937";
  const stroke = isWhite ? "#1f2937" : "#f8f9fa";
  
  // SVG paths for chess pieces
  const getPath = () => {
    switch(type) {
      case PieceType.PAWN:
        return <path d="M45 100 L55 100 L55 80 L75 80 L75 60 L60 60 L60 45 L70 45 L70 35 L60 35 L60 20 A 10 10 0 1 0 40 20 L40 35 L30 35 L30 45 L40 45 L40 60 L25 60 L25 80 L45 80 Z" transform="scale(0.45) translate(25, 25)" />;
      case PieceType.ROOK:
        return <path d="M25 100 L75 100 L75 80 L65 80 L65 40 L75 40 L75 20 L58 20 L58 30 L42 30 L42 20 L25 20 L25 40 L35 40 L35 80 L25 80 Z" transform="scale(0.45) translate(25, 25)" />;
      case PieceType.KNIGHT:
        return <path d="M25 100 L75 100 L75 80 L60 80 L65 50 L75 55 L80 40 L65 25 L60 15 L40 15 L35 25 L40 35 L30 35 L25 50 L35 80 L25 80 Z" transform="scale(0.45) translate(25, 25)" />;
      case PieceType.BISHOP:
        return <path d="M35 100 L65 100 L65 90 L60 90 L60 80 L65 80 L65 70 L55 50 L65 35 A 15 15 0 1 0 35 35 L45 50 L35 70 L35 80 L40 80 L40 90 L35 90 Z" transform="scale(0.45) translate(25, 25)" />;
      case PieceType.QUEEN:
        return <path d="M30 100 L70 100 L75 90 L65 85 L70 50 L85 35 L70 35 L65 20 L55 35 L45 20 L35 35 L30 35 L15 35 L30 50 L35 85 L25 90 Z" transform="scale(0.45) translate(25, 25)" />;
      case PieceType.KING:
        return <path d="M30 100 L70 100 L75 90 L65 85 L65 55 L75 55 L75 45 L60 45 L60 25 L70 25 L70 15 L60 15 L60 5 L40 5 L40 15 L30 15 L30 25 L40 25 L40 45 L25 45 L25 55 L35 55 L35 85 L25 90 Z" transform="scale(0.45) translate(25, 25)" />;
    }
  }

  // Simplified SVG representations for clarity in code block
  // Using standard Unicode characters for brevity but styled as SVGs or better images is requested.
  // Let's use clean standard SVGs.
  
  const svgs: Record<PieceType, React.ReactNode> = {
     [PieceType.PAWN]: (
         <g transform="translate(0,0) scale(1)">
            <path d="M22,9 C19.79,9 18,10.79 18,13 C18,13.89 18.29,14.71 18.78,15.38 C16.83,16.5 15.5,18.59 15.5,21 C15.5,23.03 16.44,24.84 17.91,26.03 C14.91,27.09 10.5,31.58 10.5,39.5 L33.5,39.5 C33.5,31.58 29.09,27.09 26.09,26.03 C27.56,24.84 28.5,23.03 28.5,21 C28.5,18.59 27.17,16.5 25.22,15.38 C25.71,14.71 26,13.89 26,13 C26,10.79 24.21,9 22,9 z" 
            fill={fill} stroke={stroke} strokeWidth="1.5" />
         </g>
     ),
     [PieceType.ROOK]: (
        <g transform="translate(0,0) scale(1)">
             <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9,39 L36.75,39 L36.75,36 L32.5,36 L32.5,14 L36.75,14 L36.75,9 L27.5,9 L27.5,12.5 L17.5,12.5 L17.5,9 L9,9 L9,14 L12.5,14 L12.5,36 L9,36 L9,39 z" />
                <path d="M12,36 L33,36" />
                <path d="M11,14 L34,14" />
            </g>
        </g>
     ),
     [PieceType.KNIGHT]: (
         <g transform="translate(0,0) scale(1)">
            <path d="M22,10 C32.5,11 38.5,25 38,39 L25,39 C25,30 25.5,28 22,28 C20,28 15,29 15,39 L9,39 C10,29 13.5,19 22,10 M24,18 C21.38,18 21,21.38 24,24 C27,21.38 26.62,18 24,18 z" 
            fill={fill} stroke={stroke} strokeWidth="1.5" />
         </g>
     ),
     [PieceType.BISHOP]: (
         <g transform="translate(0,0) scale(1)">
            <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9,36 C12.39,35.03 19.11,36.43 22.5,40 C25.89,36.43 32.61,35.03 36,36 C36,36 37.65,36.54 39,38 C38.32,38.97 37.35,38.99 36,38.5 C32.61,37.53 25.89,38.96 22.5,42.5 C19.11,38.96 12.39,37.53 9,38.5 C7.646,38.99 6.677,38.97 6,38 C7.354,36.06 9,36 9,36 z" />
                <path d="M15,32 C17.5,34.5 27.5,34.5 30,32 C30.5,30.5 30,25 30,25 C30,10 22.5,10 22.5,10 C22.5,10 15,10 15,25 C15,25 14.5,30.5 15,32 z" />
                <path d="M25 8 A 2.5 2.5 0 1 1  20,8 A 2.5 2.5 0 1 1  25 8 z" />
            </g>
         </g>
     ),
     [PieceType.QUEEN]: (
         <g transform="translate(0,0) scale(1)">
             <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 12 C 10 30 15 35 22.5 37 C 30 35 35 30 37 12 C 37 9 32 9 32 12 C 32 16 29 16 29 12 C 29 9 24 9 24 12 C 24 16 21 16 21 12 C 21 9 16 9 16 12 C 16 16 13 16 13 12 C 13 9 8 9 8 12 z" />
                <path d="M8 12 L 22.5 8 L 37 12" />
                <path d="M9 40 L 36 40 L 36 35 L 9 35 z" />
             </g>
         </g>
     ),
     [PieceType.KING]: (
         <g transform="translate(0,0) scale(1)">
            <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22.5,11.63 L22.5,6" />
                <path d="M20,8 L25,8" />
                <path d="M22.5,25 C22.5,25 27,17.5 25.5,14.5 C25.5,14.5 24.5,12 22.5,12 C20.5,12 19.5,14.5 19.5,14.5 C18,17.5 22.5,25 22.5,25 z" />
                <path d="M11.5,37 C17,40.5 27,40.5 32.5,37 L32.5,30 C32.5,30 41.5,25 38.5,19.5 C34.5,13 25,16 22.5,23.5 L22.5,27 L22.5,23.5 C19,16 9.5,13 6.5,19.5 C3.5,25 11.5,30 11.5,30 L11.5,37 z" />
            </g>
         </g>
     )
  };

  return (
    <svg viewBox="0 0 45 45" className="w-full h-full drop-shadow-md">
        {svgs[type]}
    </svg>
  );
};
