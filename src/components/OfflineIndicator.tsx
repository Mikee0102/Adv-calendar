import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#C69C4A]/40 bg-[#241916] px-4 py-2 text-xs font-medium text-[#FAF6F0] shadow-lg whitespace-nowrap"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#D9B462]" aria-hidden="true" />
      <span>Modo sin conexión · Copia guardada</span>
    </div>
  );
};
