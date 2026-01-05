import React from 'react';
import { PieceType, Color } from '../types';
import { PieceIcon } from './Piece';

interface PromotionModalProps {
  color: Color;
  onSelect: (type: PieceType) => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({ color, onSelect }) => {
  const options = [PieceType.QUEEN, PieceType.ROOK, PieceType.BISHOP, PieceType.KNIGHT];

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white p-4 rounded-xl shadow-2xl animate-in zoom-in duration-200">
        <h3 className="text-gray-800 text-center font-bold mb-4">Promote Pawn</h3>
        <div className="flex gap-4">
          {options.map((type) => (
            <button
              key={type}
              onClick={() => onSelect(type)}
              className="w-16 h-16 p-2 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
            >
              <PieceIcon type={type} color={color} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
