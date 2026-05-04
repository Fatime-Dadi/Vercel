'use client';

import { useEffect, useState } from 'react';

type CursorState = {
  x: number;
  y: number;
  visible: boolean;
  interactive: boolean;
};

const interactiveSelector = 'a, button, input, textarea, select, [role="button"]';

export default function LandingCursor() {
  const [cursor, setCursor] = useState<CursorState>({
    x: 0,
    y: 0,
    visible: false,
    interactive: false,
  });

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)');
    if (!media.matches) {
      return;
    }

    const handleMove = (event: MouseEvent) => {
      const target = event.target as Element | null;
      setCursor({
        x: event.clientX,
        y: event.clientY,
        visible: true,
        interactive: Boolean(target?.closest(interactiveSelector)),
      });
    };

    const handleLeave = () => {
      setCursor((previous) => ({
        ...previous,
        visible: false,
        interactive: false,
      }));
    };

    const handleDown = () => {
      setCursor((previous) => ({
        ...previous,
        interactive: true,
      }));
    };

    const handleUp = (event: MouseEvent) => {
      const target = event.target as Element | null;
      setCursor((previous) => ({
        ...previous,
        interactive: Boolean(target?.closest(interactiveSelector)),
      }));
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseout', handleLeave);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseout', handleLeave);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, []);

  return (
    <>
      <div
        className={`landing-cursor-dot ${cursor.visible ? 'is-visible' : ''} ${cursor.interactive ? 'is-interactive' : ''}`}
        style={{
          transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
        }}
      />
      <div
        className={`landing-cursor-ring ${cursor.visible ? 'is-visible' : ''} ${cursor.interactive ? 'is-interactive' : ''}`}
        style={{
          transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
        }}
      />
    </>
  );
}
