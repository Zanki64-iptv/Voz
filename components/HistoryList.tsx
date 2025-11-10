
import React from 'react';
import type { HistoryItem } from '../types';

interface HistoryListProps {
  history: HistoryItem[];
  onPlay: (audioDataUrl: string) => void;
  onDelete: (id: number) => void;
  onClear: () => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, onPlay, onDelete, onClear }) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg col-span-1 lg:col-span-2">
      <div className="flex justify-between items-center w-full text-center border-b border-gray-700 pb-3 mb-4">
        <div className="w-1/3"></div> {/* Spacer */}
        <h2 className="text-2xl font-semibold w-1/3">
          Histórico
        </h2>
        <div className="w-1/3 flex justify-end">
           {history.length > 0 && (
            <button
              onClick={onClear}
              className="text-sm text-red-400 hover:text-red-500 transition-colors"
            >
              Limpar
            </button>
          )}
        </div>
      </div>
      
      {history.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {history.map((item) => (
            <div
              key={item.id}
              className="bg-gray-700 p-3 rounded-lg flex items-center justify-between gap-4 animate-fade-in"
            >
              <div className="flex-1 min-w-0">
                <p
                  className="text-white truncate font-medium"
                  title={item.text}
                >
                  {item.text}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => onPlay(item.audioDataUrl)}
                  className="p-2 rounded-full bg-purple-500 hover:bg-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
                  aria-label="Play"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-white"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="p-2 rounded-full bg-red-500 hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
                  aria-label="Delete"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-white"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
         <div className="text-center text-gray-500 py-8">
            <p>Seu histórico de áudios aparecerá aqui.</p>
        </div>
      )}
    </div>
  );
};

export default HistoryList;
