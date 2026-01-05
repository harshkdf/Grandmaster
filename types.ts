export type Color = 'w' | 'b';

export enum PieceType {
  PAWN = 'p',
  KNIGHT = 'n',
  BISHOP = 'b',
  ROOK = 'r',
  QUEEN = 'q',
  KING = 'k'
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  captured?: Piece;
  promotion?: PieceType;
  flags: {
    isCapture: boolean;
    isCastling: boolean;
    isEnPassant: boolean;
    isPromotion: boolean;
  };
}

export enum GameStatus {
  ACTIVE = 'active',
  CHECKMATE = 'checkmate',
  STALEMATE = 'stalemate',
  DRAW = 'draw', // insufficient material, etc.
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export type BoardTheme = 'classic' | 'wood' | 'ocean' | 'grayscale';
