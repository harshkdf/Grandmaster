import { Piece, PieceType, Color, Position, Move, GameStatus } from '../types';
import { BOARD_SIZE } from './constants';

export class ChessEngine {
  board: (Piece | null)[][];
  turn: Color;
  castling: { w: { k: boolean, q: boolean }, b: { k: boolean, q: boolean } };
  enPassantTarget: Position | null;
  moveHistory: Move[];
  status: GameStatus;

  constructor(fen?: string) {
    this.board = this.createInitialBoard();
    this.turn = 'w';
    this.castling = { w: { k: true, q: true }, b: { k: true, q: true } };
    this.enPassantTarget = null;
    this.moveHistory = [];
    this.status = GameStatus.ACTIVE;
  }

  private createInitialBoard(): (Piece | null)[][] {
    const board = Array(8).fill(null).map(() => Array(8).fill(null));
    const setupRow = (color: Color, row: number) => {
      const pieces = [PieceType.ROOK, PieceType.KNIGHT, PieceType.BISHOP, PieceType.QUEEN, PieceType.KING, PieceType.BISHOP, PieceType.KNIGHT, PieceType.ROOK];
      pieces.forEach((type, col) => {
        board[row][col] = { type, color };
      });
    };

    setupRow('b', 0);
    for (let i = 0; i < 8; i++) board[1][i] = { type: PieceType.PAWN, color: 'b' };
    for (let i = 0; i < 8; i++) board[6][i] = { type: PieceType.PAWN, color: 'w' };
    setupRow('w', 7);

    return board;
  }

  // Deep clone the engine state
  clone(): ChessEngine {
    const newEngine = new ChessEngine();
    newEngine.board = this.board.map(row => row.map(p => p ? { ...p } : null));
    newEngine.turn = this.turn;
    newEngine.castling = JSON.parse(JSON.stringify(this.castling));
    newEngine.enPassantTarget = this.enPassantTarget ? { ...this.enPassantTarget } : null;
    newEngine.moveHistory = [...this.moveHistory];
    newEngine.status = this.status;
    return newEngine;
  }

  getPiece(pos: Position): Piece | null {
    if (!this.isValidPos(pos)) return null;
    return this.board[pos.row][pos.col];
  }

  isValidPos(pos: Position): boolean {
    return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8;
  }

  // Generate all pseudo-legal moves (ignoring check)
  generateMoves(color: Color = this.turn, includeCastling = true): Move[] {
    const moves: Move[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.board[r][c];
        if (piece && piece.color === color) {
          const pos = { row: r, col: c };
          switch (piece.type) {
            case PieceType.PAWN: moves.push(...this.getPawnMoves(pos, piece)); break;
            case PieceType.KNIGHT: moves.push(...this.getKnightMoves(pos, piece)); break;
            case PieceType.BISHOP: moves.push(...this.getSlidingMoves(pos, piece, [[1,1],[1,-1],[-1,1],[-1,-1]])); break;
            case PieceType.ROOK: moves.push(...this.getSlidingMoves(pos, piece, [[1,0],[-1,0],[0,1],[0,-1]])); break;
            case PieceType.QUEEN: moves.push(...this.getSlidingMoves(pos, piece, [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]])); break;
            case PieceType.KING: moves.push(...this.getKingMoves(pos, piece, includeCastling)); break;
          }
        }
      }
    }
    return moves;
  }

  // Generate all strictly legal moves (filtering moves that result in self-check)
  getLegalMoves(color: Color = this.turn): Move[] {
    const pseudoMoves = this.generateMoves(color);
    return pseudoMoves.filter(move => {
      const simulatedEngine = this.clone();
      simulatedEngine.makeMove(move, false); // false = don't validate, just execute
      return !simulatedEngine.isCheck(color);
    });
  }

  getPawnMoves(pos: Position, piece: Piece): Move[] {
    const moves: Move[] = [];
    const dir = piece.color === 'w' ? -1 : 1;
    const startRow = piece.color === 'w' ? 6 : 1;
    const promotionRow = piece.color === 'w' ? 0 : 7;

    // Forward 1
    const f1 = { row: pos.row + dir, col: pos.col };
    if (this.isValidPos(f1) && !this.getPiece(f1)) {
      this.addPawnMove(moves, pos, f1, piece, false);
      // Forward 2
      const f2 = { row: pos.row + dir * 2, col: pos.col };
      if (pos.row === startRow && !this.getPiece(f2)) {
        this.addPawnMove(moves, pos, f2, piece, false);
      }
    }

    // Captures
    [[dir, 1], [dir, -1]].forEach(([dr, dc]) => {
      const target = { row: pos.row + dr, col: pos.col + dc };
      if (this.isValidPos(target)) {
        const targetPiece = this.getPiece(target);
        // Normal capture
        if (targetPiece && targetPiece.color !== piece.color) {
          this.addPawnMove(moves, pos, target, piece, true);
        }
        // En Passant
        if (!targetPiece && this.enPassantTarget && target.row === this.enPassantTarget.row && target.col === this.enPassantTarget.col) {
           this.addPawnMove(moves, pos, target, piece, true, true);
        }
      }
    });

    return moves;
  }

  private addPawnMove(moves: Move[], from: Position, to: Position, piece: Piece, isCapture: boolean, isEnPassant = false) {
    const isPromotion = (piece.color === 'w' && to.row === 0) || (piece.color === 'b' && to.row === 7);
    
    if (isPromotion) {
      [PieceType.QUEEN, PieceType.ROOK, PieceType.BISHOP, PieceType.KNIGHT].forEach(pType => {
        moves.push({
          from, to, piece, captured: this.getPiece(to) || undefined,
          promotion: pType,
          flags: { isCapture, isCastling: false, isEnPassant, isPromotion: true }
        });
      });
    } else {
      moves.push({
        from, to, piece, captured: this.getPiece(to) || undefined,
        flags: { isCapture, isCastling: false, isEnPassant, isPromotion: false }
      });
    }
  }

  getKnightMoves(pos: Position, piece: Piece): Move[] {
    const moves: Move[] = [];
    const offsets = [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
    offsets.forEach(([dr, dc]) => {
      const target = { row: pos.row + dr, col: pos.col + dc };
      if (this.isValidPos(target)) {
        const targetPiece = this.getPiece(target);
        if (!targetPiece || targetPiece.color !== piece.color) {
          moves.push({
            from: pos, to: target, piece, captured: targetPiece || undefined,
            flags: { isCapture: !!targetPiece, isCastling: false, isEnPassant: false, isPromotion: false }
          });
        }
      }
    });
    return moves;
  }

  getSlidingMoves(pos: Position, piece: Piece, dirs: number[][]): Move[] {
    const moves: Move[] = [];
    for (const [dr, dc] of dirs) {
      let r = pos.row + dr;
      let c = pos.col + dc;
      while (this.isValidPos({ row: r, col: c })) {
        const target = { row: r, col: c };
        const targetPiece = this.getPiece(target);
        if (targetPiece) {
          if (targetPiece.color !== piece.color) {
            moves.push({
              from: pos, to: target, piece, captured: targetPiece,
              flags: { isCapture: true, isCastling: false, isEnPassant: false, isPromotion: false }
            });
          }
          break; // Blocked
        } else {
          moves.push({
            from: pos, to: target, piece,
            flags: { isCapture: false, isCastling: false, isEnPassant: false, isPromotion: false }
          });
        }
        r += dr;
        c += dc;
      }
    }
    return moves;
  }

  getKingMoves(pos: Position, piece: Piece, includeCastling: boolean): Move[] {
    const moves: Move[] = [];
    const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    
    // Normal moves
    for (const [dr, dc] of dirs) {
      const target = { row: pos.row + dr, col: pos.col + dc };
      if (this.isValidPos(target)) {
        const targetPiece = this.getPiece(target);
        if (!targetPiece || targetPiece.color !== piece.color) {
           moves.push({
            from: pos, to: target, piece, captured: targetPiece || undefined,
            flags: { isCapture: !!targetPiece, isCastling: false, isEnPassant: false, isPromotion: false }
          });
        }
      }
    }

    // Castling
    if (includeCastling && !this.isCheck(piece.color)) {
      const rights = piece.color === 'w' ? this.castling.w : this.castling.b;
      const row = piece.color === 'w' ? 7 : 0;
      
      // Kingside
      if (rights.k && !this.getPiece({row, col: 5}) && !this.getPiece({row, col: 6})) {
        if (!this.isSquareAttacked({row, col: 5}, piece.color === 'w' ? 'b' : 'w') &&
            !this.isSquareAttacked({row, col: 6}, piece.color === 'w' ? 'b' : 'w')) {
          moves.push({
            from: pos, to: {row, col: 6}, piece,
            flags: { isCapture: false, isCastling: true, isEnPassant: false, isPromotion: false }
          });
        }
      }

      // Queenside
      if (rights.q && !this.getPiece({row, col: 3}) && !this.getPiece({row, col: 2}) && !this.getPiece({row, col: 1})) {
         if (!this.isSquareAttacked({row, col: 3}, piece.color === 'w' ? 'b' : 'w') && // The square crossed by king
            !this.isSquareAttacked({row, col: 2}, piece.color === 'w' ? 'b' : 'w')) { // The target square
             moves.push({
                from: pos, to: {row, col: 2}, piece,
                flags: { isCapture: false, isCastling: true, isEnPassant: false, isPromotion: false }
              });
            }
      }
    }
    return moves;
  }

  isSquareAttacked(pos: Position, attackerColor: Color): boolean {
    // We can reverse check: pretend a piece is at pos and see if it can hit an attacker
    // Or just generate all attacker moves. Generating moves is expensive.
    // Optimized check:
    
    // Pawn attacks
    const pawnDir = attackerColor === 'w' ? -1 : 1;
    // Check if there is a pawn at pos.row - pawnDir, pos.col +/- 1
    if (this.isValidPos({ row: pos.row - pawnDir, col: pos.col - 1 })) {
      const p = this.getPiece({ row: pos.row - pawnDir, col: pos.col - 1 });
      if (p && p.type === PieceType.PAWN && p.color === attackerColor) return true;
    }
    if (this.isValidPos({ row: pos.row - pawnDir, col: pos.col + 1 })) {
      const p = this.getPiece({ row: pos.row - pawnDir, col: pos.col + 1 });
      if (p && p.type === PieceType.PAWN && p.color === attackerColor) return true;
    }

    // Knight attacks
    const knightOffsets = [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
    for (const [dr, dc] of knightOffsets) {
       const t = { row: pos.row + dr, col: pos.col + dc };
       if (this.isValidPos(t)) {
         const p = this.getPiece(t);
         if (p && p.type === PieceType.KNIGHT && p.color === attackerColor) return true;
       }
    }

    // Sliding pieces (Rook/Queen)
    const orth = [[1,0],[-1,0],[0,1],[0,-1]];
    for (const [dr, dc] of orth) {
      let r = pos.row + dr, c = pos.col + dc;
      while (this.isValidPos({row: r, col: c})) {
        const p = this.board[r][c];
        if (p) {
          if (p.color === attackerColor && (p.type === PieceType.ROOK || p.type === PieceType.QUEEN)) return true;
          break;
        }
        r += dr; c += dc;
      }
    }

    // Sliding pieces (Bishop/Queen)
    const diag = [[1,1],[1,-1],[-1,1],[-1,-1]];
    for (const [dr, dc] of diag) {
      let r = pos.row + dr, c = pos.col + dc;
      while (this.isValidPos({row: r, col: c})) {
        const p = this.board[r][c];
        if (p) {
          if (p.color === attackerColor && (p.type === PieceType.BISHOP || p.type === PieceType.QUEEN)) return true;
          break;
        }
        r += dr; c += dc;
      }
    }
    
    // King
    const kingDirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    for (const [dr, dc] of kingDirs) {
      const t = { row: pos.row + dr, col: pos.col + dc };
       if (this.isValidPos(t)) {
         const p = this.getPiece(t);
         if (p && p.type === PieceType.KING && p.color === attackerColor) return true;
       }
    }

    return false;
  }

  isCheck(color: Color): boolean {
    // Find King
    let kingPos: Position | null = null;
    for (let r=0; r<8; r++) {
      for (let c=0; c<8; c++) {
        const p = this.board[r][c];
        if (p && p.type === PieceType.KING && p.color === color) {
          kingPos = { row: r, col: c };
          break;
        }
      }
      if (kingPos) break;
    }
    if (!kingPos) return false; // Should not happen
    return this.isSquareAttacked(kingPos, color === 'w' ? 'b' : 'w');
  }

  isCheckmate(color: Color): boolean {
    if (!this.isCheck(color)) return false;
    const moves = this.getLegalMoves(color);
    return moves.length === 0;
  }

  isStalemate(color: Color): boolean {
    if (this.isCheck(color)) return false;
    const moves = this.getLegalMoves(color);
    return moves.length === 0;
  }
  
  isDraw(): boolean {
      // Basic insufficient material (K vs K, K+N vs K, K+B vs K)
      // Simplifying: check if pieces < 4 as a rough heuristic or just allow UI to declare draw
      // Here we implement stalemate check specifically as a status.
      // Other draws (50 move, repetition) are complex to track perfectly without big history object.
      return false; 
  }

  makeMove(move: Move, validate = true): boolean {
    // If validate, we assume the move came from getLegalMoves
    
    // Execute
    this.board[move.to.row][move.to.col] = move.piece;
    this.board[move.from.row][move.from.col] = null;

    // Handle En Passant Capture
    if (move.flags.isEnPassant) {
      const dir = move.piece.color === 'w' ? 1 : -1; // Capturing pawn is behind current pos (actually row is visually different)
      // Logic: if white moves to row 2 (index 5) from row 3 (index 4) and captures EP, the black pawn is at row 3.
      // Wait, Engine rows: 0 is black side, 7 is white side.
      // White Pawn moves up (decreasing row).
      const capturedPawnRow = move.from.row; 
      const capturedPawnCol = move.to.col;
      this.board[capturedPawnRow][capturedPawnCol] = null;
    }

    // Handle Castling (Move Rook)
    if (move.flags.isCastling) {
      const row = move.to.row;
      if (move.to.col === 6) { // Kingside
        const rook = this.board[row][7];
        this.board[row][5] = rook;
        this.board[row][7] = null;
      } else if (move.to.col === 2) { // Queenside
        const rook = this.board[row][0];
        this.board[row][3] = rook;
        this.board[row][0] = null;
      }
    }

    // Handle Promotion
    if (move.flags.isPromotion && move.promotion) {
      this.board[move.to.row][move.to.col] = { type: move.promotion, color: move.piece.color };
    }

    // Update En Passant Target
    // If pawn moved 2 squares, set target
    if (move.piece.type === PieceType.PAWN && Math.abs(move.from.row - move.to.row) === 2) {
      this.enPassantTarget = {
        row: (move.from.row + move.to.row) / 2,
        col: move.from.col
      };
    } else {
      this.enPassantTarget = null;
    }

    // Update Castling Rights
    // If King moves, lose all rights
    if (move.piece.type === PieceType.KING) {
      if (move.piece.color === 'w') { this.castling.w.k = false; this.castling.w.q = false; }
      else { this.castling.b.k = false; this.castling.b.q = false; }
    }
    // If Rook moves or is captured
    const updateRookRights = (r: number, c: number) => {
      if (r === 7 && c === 7) this.castling.w.k = false;
      if (r === 7 && c === 0) this.castling.w.q = false;
      if (r === 0 && c === 7) this.castling.b.k = false;
      if (r === 0 && c === 0) this.castling.b.q = false;
    };
    if (move.piece.type === PieceType.ROOK) {
      updateRookRights(move.from.row, move.from.col);
    }
    // If rook is captured
    if (move.captured && move.captured.type === PieceType.ROOK) {
      updateRookRights(move.to.row, move.to.col);
    }

    // Switch Turn
    this.turn = this.turn === 'w' ? 'b' : 'w';

    if (validate) {
      this.moveHistory.push(move);
      // Update Game Status
      if (this.isCheckmate(this.turn)) {
        this.status = GameStatus.CHECKMATE;
      } else if (this.isStalemate(this.turn)) {
        this.status = GameStatus.STALEMATE;
      } else if (this.isDraw()) {
          this.status = GameStatus.DRAW;
      } else {
        this.status = GameStatus.ACTIVE;
      }
    }

    return true;
  }
}
