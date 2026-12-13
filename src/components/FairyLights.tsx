import { useEffect, useState } from 'react';

const BULB_COUNT = 22;
const BULB_COUNT_MOBILE = 14;
const MOBILE_QUERY = '(max-width: 640px)';

/**
 * Christmas fairy lights strung across the top of the Hero.
 * Rendered only when isXmasSeason() is true (data-season="xmas").
 * Bulb colors come from --fairy-1..4 theme tokens; twinkle is CSS-only.
 * Bulb count adapts to viewport width so lights stay evenly spaced.
 */
export default function FairyLights() {
  const [count, setCount] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
      ? BULB_COUNT_MOBILE
      : BULB_COUNT
  );

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setCount(mq.matches ? BULB_COUNT_MOBILE : BULB_COUNT);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <div className="fairy-lights" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="fairy-light"
          style={{
            left: `${((i + 0.5) / count) * 100}%`,
            top: `${6 + (i % 3) * 2}px`,
            color: `var(--fairy-${(i % 4) + 1})`,
            animationDelay: `${-(i * 0.37)}s`,
          }}
        />
      ))}
    </div>
  );
}
