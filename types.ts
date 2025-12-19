
export type Player = 'X' | 'O' | null;

export enum Difficulty {
  EASY = 'Fácil',
  MEDIUM = 'Medio',
  HARD = 'Experto'
}

export enum GameMode {
  PVE = 'Contra IA',
  PVP = '2 Jugadores'
}

export interface GameState {
  board: Player[];
  isXNext: boolean;
  winner: Player | 'Draw';
  winningLine: number[] | null;
}
