
import React from 'react';
import { Player } from '../types';

interface SquareProps {
  value: Player;
  onClick: () => void;
  isWinningSquare: boolean;
  disabled: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinningSquare, disabled }) => {
  return (
    <button
      disabled={disabled || !!value}
      onClick={onClick}
      className={`
        relative w-full aspect-square flex items-center justify-center text-4xl sm:text-6xl font-bold rounded-xl transition-all duration-300
        ${!value && !disabled ? 'hover:bg-white/10 cursor-pointer active:scale-95' : 'cursor-default'}
        ${isWinningSquare ? 'bg-indigo-500/40 border-2 border-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.5)]' : 'bg-white/5 border border-white/10'}
        overflow-hidden
      `}
    >
      {value === 'X' && (
        <svg className="w-2/3 h-2/3 text-cyan-400 animate-in zoom-in duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      )}
      {value === 'O' && (
        <svg className="w-2/3 h-2/3 text-rose-400 animate-in zoom-in duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
        </svg>
      )}
    </button>
  );
};

export default Square;
