import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff, Heart } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-pink-900/90 text-white px-3.5 py-1.5 text-xs font-medium shadow-lg backdrop-blur-md border border-pink-700/50 animate-in fade-in slide-in-from-top-2">
      <WifiOff className="w-3.5 h-3.5 text-pink-300" />
      <span>Modo Offline</span>
      <span className="text-pink-300/80">•</span>
      <span className="text-[11px] text-pink-200 flex items-center gap-1">
        Todas as 111 frases funcionam sem internet <Heart className="w-3 h-3 fill-pink-400 text-pink-400 inline" />
      </span>
    </div>
  );
};
