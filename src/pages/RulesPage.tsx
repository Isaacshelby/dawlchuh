import { useEffect } from 'react';
import { RulesContent } from '@/src/components/game/RulesContent';

export function RulesPage() {
  useEffect(() => {
    document.title = 'Rules — DAWLCHUH';
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-2 sm:px-6">
      <RulesContent />
    </main>
  );
}
