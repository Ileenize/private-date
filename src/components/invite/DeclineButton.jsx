import { useEffect, useRef, useState } from 'react';

export default function DeclineButton({ attempts, onAttempt, disabled, acceptRef }) {
  const areaRef = useRef(null);
  const buttonRef = useRef(null);
  const lastAttempt = useRef(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const area = areaRef.current;
    const observer = new ResizeObserver(() => {
      if (!area || !buttonRef.current) return;
      const maxX = Math.max(0, area.clientWidth - buttonRef.current.offsetWidth);
      const maxY = Math.max(0, area.clientHeight - buttonRef.current.offsetHeight);
      setPosition((prev) => ({ x: Math.min(prev.x, maxX), y: Math.min(prev.y, maxY) }));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);
  function dodge(event) {
    if (event.cancelable) event.preventDefault();
    if (disabled || attempts >= 3 || Date.now() - lastAttempt.current < 350) return;
    lastAttempt.current = Date.now();
    const next = attempts + 1;
    if (next < 3) {
      const area = areaRef.current,
        button = buttonRef.current;
      const maxX = Math.max(0, area.clientWidth - button.offsetWidth);
      const maxY = Math.max(0, area.clientHeight - button.offsetHeight);
      setPosition((prev) => ({
        x: prev.x < maxX / 2 ? maxX * (0.65 + Math.random() * 0.35) : maxX * Math.random() * 0.25,
        y: Math.random() * maxY,
      }));
    }
    onAttempt(next);
    if (next === 3 || event.type === 'focus') acceptRef.current?.focus();
  }
  return (
    <div className="decline-section">
      <div className="decline-playground" ref={areaRef}>
        <button
          ref={buttonRef}
          type="button"
          className={`decline-button ${attempts >= 3 ? 'vanished' : ''}`}
          style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
          disabled={disabled || attempts >= 3}
          tabIndex={attempts >= 3 ? -1 : 0}
          aria-hidden={attempts >= 3}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') dodge(event);
          }}
          onPointerDown={dodge}
          onFocus={dodge}
          onClick={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              dodge(event);
            }
          }}
        >
          ปฏิเสธ
        </button>
      </div>
      <p className="playful-caption" aria-live="polite">
        {
          ['ปุ่มนี้อาจจะขี้อายนิดนึงนะ…', 'อ๊ะ จับไม่ทันเลย 🤭', 'อีกนิดเดียวเองนะ ♡', 'ปุ่มเขินจนหายไปแล้ว ♡'][
            attempts
          ]
        }
      </p>
    </div>
  );
}
