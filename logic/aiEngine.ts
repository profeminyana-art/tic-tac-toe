
import { Player, Difficulty } from "../types";
import { checkWinner } from "../constants";

const minimax = (board: Player[], depth: number, isMaximizing: boolean): number => {
  const result = checkWinner(board);
  if (result.winner === 'O') return 10 - depth;
  if (result.winner === 'X') return depth - 10;
  if (result.winner === 'Draw') return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        const score = minimax(board, depth + 1, false);
        board[i] = null;
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'X';
        const score = minimax(board, depth + 1, true);
        board[i] = null;
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
};

export const getAiMove = (board: Player[], difficulty: Difficulty): number => {
  const availableMoves = board.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];

  // NIVEL FÁCIL: Completamente aleatorio
  if (difficulty === Difficulty.EASY) {
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  // NIVEL MEDIO: 50% probabilidad de usar Minimax, 50% aleatorio
  if (difficulty === Difficulty.MEDIUM) {
    if (Math.random() > 0.5) {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
  }

  // NIVEL EXPERTO (o parte del Medio): Minimax Puro
  let bestScore = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'O';
      const score = minimax(board, 0, false);
      board[i] = null;
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move === -1 ? availableMoves[0] : move;
};
