import React, { useEffect, useRef } from 'react';

const random = (a, b) => a + Math.random() * (b - a);

// Draw only during a pass. The starlight underneath is a static background.
export default function Meteors() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer, frame;

    function pass() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * density);
      canvas.height = Math.round(h * density);
      ctx.scale(density, density);

      const side = Math.random() < 0.8 ? -1 : 1;
      const angle = random(0.29, 0.72);
      const dx = Math.cos(angle) * side, dy = Math.sin(angle);
      const distance = Math.min(w * random(.46, .76), h * .90, 735);
      const trail = distance * random(.24, .41);
      const offset = Math.abs(dx) * distance;
      const startX = random(.04*w, .96*w - offset) + (side < 0 ? offset : 0);
      const startY = random(.16*h, .93*h - distance * dy);
      const birth = performance.now();
      const duration = random(1250, 2040);
      const luminosity = random(.73, 1);
      const streak = ctx.createLinearGradient(-trail, 0, 0, 0);
      streak.addColorStop(0, 'rgba(102, 154, 236, 0)');
      streak.addColorStop(.58, 'rgba(155, 199, 253, .25)');
      streak.addColorStop(.91, 'rgba(205, 230, 255, .84)');
      streak.addColorStop(1, '#f6fbff');

      function draw(now) {
        const t = Math.max(0, (now - birth) / duration);
        ctx.clearRect(0, 0, w, h);
        if (t >= 1) {
          timer = setTimeout(pass, random(3300, 8600));
          return;
        }
        // Keep a constant velocity, with a short ignition and longer afterglow.
        ctx.save();
        ctx.globalAlpha = luminosity * Math.min(1, t * 6) * Math.min(1, (1-t) * 2.6);
        ctx.translate(startX + t * distance * dx, startY + t * distance * dy);
        ctx.rotate(Math.atan2(dy, dx));
        ctx.scale(Math.min(1, t * distance / trail), 1);
        ctx.strokeStyle = streak;
        ctx.shadowColor = '#89bcff';
        ctx.shadowBlur = 6 * density;
        ctx.beginPath();
        ctx.moveTo(-trail, 0);
        ctx.lineTo(0, 0);
        ctx.lineWidth = 1.15;
        ctx.stroke();
        ctx.fillStyle = '#f5fbff';
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.8, 1.1, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
        frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    }

    function pause() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    function schedule() {
      pause();
      if (!document.hidden && !reduced.matches) timer = setTimeout(pass, random(600, 1600));
    }
    schedule();
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      pause();
      document.removeEventListener('visibilitychange', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);

  return <canvas className="meteors" aria-hidden="true" ref={ref} />;
}
