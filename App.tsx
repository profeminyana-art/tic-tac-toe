
import React, { useState, useEffect, useCallback } from 'react';
import Square from './components/Square';
import { Player, Difficulty, GameMode } from './types';
import { INITIAL_BOARD, checkWinner } from './constants';
import { getAiMove } from './logic/aiEngine';
import { getAiCommentary } from './services/geminiService';

const App: React.FC = () => {
  const [board, setBoard] = useState<Player[]>(INITIAL_BOARD);
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [mode, setMode] = useState<GameMode>(GameMode.PVE);
  const [winnerInfo, setWinnerInfo] = useState<{ winner: Player | 'Draw' | null, line: number[] | null }>({ winner: null, line: null });
  const [aiComment, setAiComment] = useState<string>("¿Te atreves a jugar?");
  const [isLoadingComment, setIsLoadingComment] = useState<boolean>(false);
  const [scores, setScores] = useState({ X: 0, O: 0, Draws: 0 });

  const resetGame = () => {
    setBoard(INITIAL_BOARD);
    setIsXNext(true);
    setWinnerInfo({ winner: null, line: null });
    setAiComment("Partida nueva. ¡Suerte!");
  };

  const handleSquareClick = useCallback(async (index: number) => {
    if (board[index] || winnerInfo.winner) return;

    const newBoard = [...board];
    const currentMark = isXNext ? 'X' : 'O';
    newBoard[index] = currentMark;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result.winner) {
      setWinnerInfo(result);
      if (result.winner === 'X') setScores(prev => ({ ...prev, X: prev.X + 1 }));
      else if (result.winner === 'O') setScores(prev => ({ ...prev, O: prev.O + 1 }));
      else setScores(prev => ({ ...prev, Draws: prev.Draws + 1 }));
      
      setIsLoadingComment(true);
      const comment = await getAiCommentary(newBoard, index, currentMark, difficulty, result.winner as Player);
      setAiComment(comment);
      setIsLoadingComment(false);
      return;
    }

    setIsXNext(!isXNext);

    if (mode === GameMode.PVE && isXNext) {
       setIsLoadingComment(true);
       getAiCommentary(newBoard, index, 'X', difficulty, null).then(comment => {
         setAiComment(comment);
         setIsLoadingComment(false);
       });
    }
  }, [board, winnerInfo, isXNext, mode, difficulty]);

  useEffect(() => {
    if (mode === GameMode.PVE && !isXNext && !winnerInfo.winner) {
      const timer = setTimeout(() => {
        const move = getAiMove(board, difficulty);
        handleSquareClick(move);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isXNext, mode, board, difficulty, winnerInfo, handleSquareClick]);

  return (
    <div className="w-full max-w-md mx-auto p-4 flex flex-col items-center">
      {/* Marcador Principal */}
      <div className="grid grid-cols-3 gap-4 w-full mb-6">
        <div className="glass p-3 rounded-xl text-center border-b-4 border-cyan-500">
          <div className="text-[10px] text-slate-400 uppercase font-bold">Jugador X</div>
          <div className="text-2xl font-black text-cyan-400">{scores.X}</div>
        </div>
        <div className="glass p-3 rounded-xl text-center border-b-4 border-slate-500">
          <div className="text-[10px] text-slate-400 uppercase font-bold">Empates</div>
          <div className="text-2xl font-black text-white">{scores.Draws}</div>
        </div>
        <div className="glass p-3 rounded-xl text-center border-b-4 border-rose-500">
          <div className="text-[10px] text-slate-400 uppercase font-bold">IA / O</div>
          <div className="text-2xl font-black text-rose-400">{scores.O}</div>
        </div>
      </div>

      {/* Selector de Dificultad */}
      <div className="w-full glass p-3 rounded-xl mb-6 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-400">Dificultad:</span>
        <div className="flex bg-black/20 p-1 rounded-lg flex-1">
          {Object.values(Difficulty).map(d => (
            <button
              key={d}
              onClick={() => { setDifficulty(d); resetGame(); }}
              className={`flex-1 py-1 text-[10px] font-bold rounded transition-all ${difficulty === d ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Tablero */}
      <div className="relative w-full aspect-square glass p-3 rounded-2xl shadow-2xl">
        <div className="grid grid-cols-3 gap-2 h-full">
          {board.map((square, i) => (
            <Square
              key={i}
              value={square}
              onClick={() => handleSquareClick(i)}
              isWinningSquare={winnerInfo.line?.includes(i) ?? false}
              disabled={!!winnerInfo.winner || (mode === GameMode.PVE && !isXNext)}
            />
          ))}
        </div>
        
        {winnerInfo.winner && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md rounded-2xl animate-in fade-in zoom-in duration-300">
            <h3 className="text-3xl font-black mb-4 text-white">
              {winnerInfo.winner === 'Draw' ? "¡EMPATE!" : `¡GANÓ ${winnerInfo.winner}!`}
            </h3>
            <button
              onClick={resetGame}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-full transition-transform active:scale-95"
            >
              JUGAR OTRA VEZ
            </button>
          </div>
        )}
      </div>

      {/* Comentario de la IA */}
      <div className="w-full mt-6 glass p-4 rounded-xl min-h-[80px] flex items-center justify-center text-center">
        {isLoadingComment ? (
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          </div>
        ) : (
          <p className="text-sm italic text-slate-300 font-medium leading-tight">"{aiComment}"</p>
        )}
      </div>

      <button
        onClick={resetGame}
        className="mt-6 text-[10px] uppercase tracking-widest text-slate-500 font-bold hover:text-slate-300 transition-colors"
      >
        Reiniciar Marcadores
      </button>
    </div>
  );
};

export default App;
