import { PlayingCard } from './PlayingCard';

interface CardStackProps {
  count: number;
  orientation: 'horizontal' | 'vertical';
}

export function CardStack({ count, orientation }: CardStackProps) {
  const safeCount = Math.max(0, Math.min(13, count));
  if (safeCount === 0) return null;

  if (orientation === 'horizontal') {
    const mid = (safeCount - 1) / 2;
    return (
      <div
        className="flex items-center justify-center"
        aria-label={`${safeCount} cards`}
      >
        {Array.from({ length: safeCount }).map((_, idx) => {
          const offset = idx - mid;
          const angle = offset * 3.1;
          const arcY = Math.abs(offset) * 0.75;
          return (
            <div
              key={idx}
              style={{
                transform: `rotate(${angle}deg) translateY(${arcY}px)`,
              }}
              className="-ml-[1.1rem] first:ml-0 @3xl/stage:-ml-[1.32rem] @5xl/stage:-ml-[1.5rem]"
            >
              <PlayingCard faceDown size="stack" />
            </div>
          );
        })}
      </div>
    );
  }

  const mid = (safeCount - 1) / 2;
  return (
    <div
      className="flex flex-col items-center justify-center"
      aria-label={`${safeCount} cards`}
    >
      {Array.from({ length: safeCount }).map((_, idx) => {
        const offset = idx - mid;
        const angle = 90 + offset * 2.1;
        return (
          <div
            key={idx}
            className="-mt-[1.48rem] first:mt-0 flex h-[1.3rem] w-[1.9rem] items-center justify-center @3xl/stage:-mt-[1.78rem] @3xl/stage:h-[1.6rem] @3xl/stage:w-[2.3rem] @5xl/stage:-mt-[2.05rem] @5xl/stage:h-[1.9rem] @5xl/stage:w-[2.7rem]"
          >
            <div style={{ transform: `rotate(${angle}deg)` }}>
              <PlayingCard faceDown size="stack" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
