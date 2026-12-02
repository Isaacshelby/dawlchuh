import React, { useEffect } from 'react';
import { useTableTheme } from '@/src/lib/ThemeContext';
import { TableBackdrop } from './TableBackdrop';

interface LandscapeStageProps {
  children: React.ReactNode;
}

export function LandscapeStage({ children }: LandscapeStageProps) {
  const { theme } = useTableTheme();

  useEffect(() => {
    const orientation = window.screen?.orientation as
      | (ScreenOrientation & { lock?: (o: string) => Promise<void>; unlock?: () => void })
      | undefined;

    if (orientation?.lock) {
      orientation.lock('landscape').catch(() => {
        // Browsers outside fullscreen/PWA may ignore orientation lock;
        // .landscape-stage CSS handles forced landscape seamlessly.
      });
    }

    return () => {
      try {
        orientation?.unlock?.();
      } catch {
        // Ignore unlock errors
      }
    };
  }, []);

  return (
    <div
      className={`landscape-stage table-surface-${theme} @container/stage select-none`}
    >
      <TableBackdrop theme={theme} />
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[min(100%,195cqh)] flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}
