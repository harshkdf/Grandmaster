import { ChessEngine } from './engine';
import { Color, Move, PieceType, GameStatus } from '../types';
import { PIECE_VALUES, PST } from './constants';

export class ChessAI {
  engine: ChessEngine;
  depth: number;

  constructor(engine: ChessEngine, depth: number = 3) {
    this.engine = engine;
    this.depth = depth;
  }

  // Calculate best move using Minimax + Alpha-Beta Pruning
  getBestMove(): Move | null {
    const legalMoves = this.engine.getLegalMoves();
    if (legalMoves.length === 0) return null;

    let bestMove: Move | null = null;
    let bestValue = -Infinity;
    const alpha = -Infinity;
    const beta = Infinity;
    const isMaximizing = true; // AI is always maximizing its own score relative to 'turn'

    // Sort moves for better pruning (captures first)
    legalMoves.sort((a, b) => {
        const valA = (a.captured ? PIECE_VALUES[a.captured.type] : 0) + (a.flags.isPromotion ? 500 : 0);
        const valB = (b.captured ? PIECE_VALUES[b.captured.type] : 0) + (b.flags.isPromotion ? 500 : 0);
        return valB - valA;
    });

    for (const move of legalMoves) {
      const sim = this.engine.clone();
      sim.makeMove(move); // Move updates turn
      const boardValue = this.minimax(sim, this.depth - 1, alpha, beta, !isMaximizing);
      
      if (boardValue > bestValue) {
        bestValue = boardValue;
        bestMove = move;
      }
    }
    return bestMove || legalMoves[0];
  }

  // Minimax
  private minimax(game: ChessEngine, depth: number, alpha: number, beta: number, isMaximizing: boolean): number {
    if (depth === 0 || game.status !== GameStatus.ACTIVE) {
      return this.evaluateBoard(game);
    }

    const legalMoves = game.getLegalMoves();
    
    // Checkmate/Stalemate check (if status not yet updated, though makeMove updates it)
    if (legalMoves.length === 0) {
        if (game.isCheck(game.turn)) return isMaximizing ? -Infinity : Infinity; // Checkmate
        return 0; // Stalemate
    }

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (const move of legalMoves) {
        const sim = game.clone();
        sim.makeMove(move);
        const evalNum = this.minimax(sim, depth - 1, alpha, beta, false);
        maxEval = Math.max(maxEval, evalNum);
        alpha = Math.max(alpha, evalNum);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of legalMoves) {
        const sim = game.clone();
        sim.makeMove(move);
        const evalNum = this.minimax(sim, depth - 1, alpha, beta, true);
        minEval = Math.min(minEval, evalNum);
        beta = Math.min(beta, evalNum);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  // Static board evaluation
  private evaluateBoard(game: ChessEngine): number {
    let totalEvaluation = 0;
    // We evaluate from the perspective of the AI (the player who called getBestMove initially)
    // Actually, minimax standard is: Maximizing player is current turn at root.
    // So if AI is Black, positive score means Black winning.
    
    // However, engine board iteration:
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = game.board[r][c];
        if (piece) {
            // Calculate piece value + positional value
            let value = PIECE_VALUES[piece.type];
            
            // Adjust PST based on color (PST is defined for White perspective usually)
            // If black, we mirror the row/col logic? 
            // My PST defined in constants are generic 8x8. 
            // Usually PST is defined for White. For Black, we need to flip the row index (7-row).
            let pstVal = 0;
            if (piece.color === 'w') {
                pstVal = PST[piece.type][r][c];
            } else {
                pstVal = PST[piece.type][7-r][c];
            }
            value += pstVal;

            // If AI is Black, and this is a Black piece, add. 
            // Wait, Minimax relies on consistent score. White is positive, Black is negative.
            if (piece.color === 'w') {
                totalEvaluation += value;
            } else {
                totalEvaluation -= value;
            }
        }
      }
    }
    
    // If the root caller was 'b', and totalEvaluation is negative (good for black), we return negative?
    // Minimax assumes Max player wants Higher score.
    // If AI is White: wants Positive.
    // If AI is Black: wants Negative?
    // My minimax implementation above assumes `isMaximizing` for the current turn. 
    // If turn is Black, and isMaximizing is true, Black wants to maximize "Black's Score".
    // So if turn is Black, we should invert the totalEvaluation so positive means "Good for Black".
    
    // Let's stick to standard: White = +, Black = -.
    // If turn is White at node, it tries to Maximize (+).
    // If turn is Black at node, it tries to Minimize (-).
    
    // BUT my minimax has `isMaximizing` flag.
    // If `isMaximizing` is true, we want highest number.
    // If it's White's turn, highest number is good for White.
    // If it's Black's turn, highest number is BAD for Black (if we use standard eval).
    
    // CORRECTION: 
    // In `getBestMove`, we set `isMaximizing = true`. 
    // This means the AI wants to Maximize the returned value.
    // If AI is Black, we need the evaluation function to return Positive for Black advantage.
    
    const aiColor = this.engine.turn; // The color moving at the root
    return aiColor === 'w' ? totalEvaluation : -totalEvaluation;
  }
}
