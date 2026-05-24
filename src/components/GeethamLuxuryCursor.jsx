import { useState, useEffect, useRef, useCallback } from "react";

const VEGGIES = ["🌿", "🥬", "🌱", "🍃", "🥦", "🫑", "🌾"];
const TRAIL_COUNT = 10;

const HOVER_LABELS = {
  button: "order now",
  card: "explore",
  link: "visit",
  nav: "navigate",
};

const cursorStyles = `
  * { cursor: none !important; }

  .vc-main {
    position: fixed;
    top: 0; left: 0;
    pointer-events: none;
    z-index: 99999;
    transform: translate(-50%, -50%);
    font-size: 28px;
    filter: drop-shadow(0 0 8px rgba(80, 200, 80, 0.6));
    line-height: 1;
    will-change: left, top;
  }
  .vc-main.hovering {
    font-size: 38px;
    filter: drop-shadow(0 0 14px rgba(120, 240, 80, 0.9));
    animation: vc-spin 0.5s ease forwards;
  }
  @keyframes vc-spin {
    0%   { transform: translate(-50%, -50%) rotate(0deg)   scale(1); }
    50%  { transform: translate(-50%, -50%) rotate(180deg) scale(1.3); }
    100% { transform: translate(-50%, -50%) rotate(360deg) scale(1.15); }
  }

  .vc-ring {
    position: fixed;
    top: 0; left: 0;
    pointer-events: none;
    z-index: 99998;
    transform: translate(-50%, -50%);
    width: 48px; height: 48px;
    border-radius: 50%;
    border: 1.5px solid rgba(120, 210, 80, 0.4);
    transition: width 0.2s ease, height 0.2s ease, border-color 0.2s ease, border-radius 0.2s ease;
    will-change: left, top;
  }
  .vc-ring.hovering {
    width: 64px; height: 64px;
    border-color: rgba(160, 240, 80, 0.7);
    animation: vc-morph 2.5s ease-in-out infinite;
  }
  @keyframes vc-morph {
    0%,100% { border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%; }
    25%     { border-radius: 58% 42% 75% 25% / 76% 46% 54% 24%; }
    50%     { border-radius: 50% 50% 33% 67% / 55% 27% 73% 45%; }
    75%     { border-radius: 33% 67% 58% 42% / 63% 68% 32% 37%; }
  }

  .vc-label {
    position: fixed;
    top: 0; left: 0;
    pointer-events: none;
    z-index: 99997;
    transform: translate(12px, 20px);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(160, 240, 120, 0.9);
    background: rgba(13, 26, 14, 0.75);
    padding: 3px 8px;
    border-radius: 20px;
    border: 0.5px solid rgba(120, 200, 80, 0.3);
    backdrop-filter: blur(4px);
    opacity: 0;
    transition: opacity 0.2s ease, transform 0.2s ease;
    white-space: nowrap;
    will-change: left, top;
  }
  .vc-label.visible {
    opacity: 1;
    transform: translate(16px, 22px);
  }

  .vc-trail {
    position: fixed;
    top: 0; left: 0;
    pointer-events: none;
    z-index: 99990;
    transform: translate(-50%, -50%);
    font-size: 14px;
    opacity: 0;
    line-height: 1;
    filter: drop-shadow(0 0 4px rgba(80, 200, 80, 0.4));
    will-change: left, top, opacity, transform;
  }
`;

function useAnimFrame(cb) {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    let id;
    const loop = () => { cbRef.current(); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

export default function GeethamLuxuryCursor() {
  const mousePos = useRef({ x: -200, y: -200 });
  const ringPos = useRef({ x: -200, y: -200 });
  const trailData = useRef(
    Array.from({ length: TRAIL_COUNT }, () => ({ x: -200, y: -200, born: 0, emoji: VEGGIES[0] }))
  );
  const trailPointer = useRef(0);
  const lastTrailTime = useRef(0);
  const emojiIndex = useRef(0);

  const [cursorEmoji, setCursorEmoji] = useState("🌿");
  const [isHovering, setIsHovering] = useState(false);
  const [hoverLabel, setHoverLabel] = useState("");
  const [showLabel, setShowLabel] = useState(false);

  const mainRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const trailRefs = useRef([]);

  const onMouseMove = useCallback((e) => {
    mousePos.current = { x: e.clientX, y: e.clientY };
    const now = performance.now();
    if (now - lastTrailTime.current > 60) {
      lastTrailTime.current = now;
      const idx = trailPointer.current % TRAIL_COUNT;
      trailData.current[idx] = {
        x: e.clientX,
        y: e.clientY,
        born: now,
        emoji: VEGGIES[emojiIndex.current % VEGGIES.length],
      };
      trailPointer.current++;
      emojiIndex.current++;
    }
  }, []);

  const onMouseOver = useCallback((e) => {
    const el = e.target;
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute("data-cursor");
    let type = null;
    if (role) type = role;
    else if (tag === "button") type = "button";
    else if (tag === "a") type = "link";
    else if (el.closest("nav")) type = "nav";
    else if (el.closest("[data-card]")) type = "card";

    if (type) {
      setIsHovering(true);
      setHoverLabel(HOVER_LABELS[type] || "");
      setShowLabel(!!HOVER_LABELS[type]);
      setCursorEmoji(VEGGIES[Math.floor(Math.random() * VEGGIES.length)]);
    } else {
      setIsHovering(false);
      setShowLabel(false);
    }
  }, []);

  useAnimFrame(() => {
    const { x: mx, y: my } = mousePos.current;
    const rp = ringPos.current;
    rp.x += (mx - rp.x) * 0.1;
    rp.y += (my - rp.y) * 0.1;

    if (mainRef.current) {
      mainRef.current.style.left = mx + "px";
      mainRef.current.style.top = my + "px";
    }
    if (ringRef.current) {
      ringRef.current.style.left = rp.x + "px";
      ringRef.current.style.top = rp.y + "px";
    }
    if (labelRef.current) {
      labelRef.current.style.left = mx + "px";
      labelRef.current.style.top = my + "px";
    }

    const now = performance.now();
    trailData.current.forEach((tp, i) => {
      const el = trailRefs.current[i];
      if (!el || !tp.born) return;
      const age = now - tp.born;
      const lifetime = 700;
      if (age > lifetime) { el.style.opacity = "0"; return; }
      const progress = age / lifetime;
      el.style.left = tp.x + "px";
      el.style.top = (tp.y + progress * 20) + "px";
      el.style.opacity = ((1 - progress) * 0.75).toString();
      el.style.transform = `translate(-50%, -50%) scale(${1 - progress * 0.5}) rotate(${progress * 60}deg)`;
      el.textContent = tp.emoji;
    });
  });

  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseover", onMouseOver, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseover", onMouseOver);
    };
  }, [onMouseMove, onMouseOver]);

  return (
    <>
      <style>{cursorStyles}</style>

      <div ref={mainRef} className={`vc-main${isHovering ? " hovering" : ""}`} aria-hidden="true">
        {cursorEmoji}
      </div>

      <div ref={ringRef} className={`vc-ring${isHovering ? " hovering" : ""}`} aria-hidden="true" />

      <div ref={labelRef} className={`vc-label${showLabel ? " visible" : ""}`} aria-hidden="true">
        {hoverLabel}
      </div>

      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <div key={i} ref={el => trailRefs.current[i] = el} className="vc-trail" aria-hidden="true" />
      ))}
    </>
  );
}