"use client";

import { useEffect, useRef } from "react";
import type { Stage } from "./scene/stage";

const SEEN = "intro-seen";

/** The fixed 3D canvas plus the loader that runs on it. */
export function Experience3D() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stage: Stage | undefined;
    let raf = 0;
    let gone = false;
    let skipped = false;

    const finish = () => {
      if (gone) return;
      cancelAnimationFrame(raf);
      stage?.release();
      root.dataset.ready = "";
      try { sessionStorage.setItem(SEEN, "1"); } catch {}
      window.dispatchEvent(new Event("site-ready"));
    };
    const skip = () => { skipped = true; };

    (async () => {
      let done = 0;
      const jobs = [
        document.fonts.ready,
        import("./scene/stage").then((m) => {
          if (gone || !canvas.current) return;
          stage = m.createStage(canvas.current, still);
        }),
      ];
      // Without WebGL the site still opens, just without the blocks.
      jobs.forEach((j) => j.catch(() => {}).then(() => { done++; }));
      if (still) { await Promise.allSettled(jobs); finish(); return; }

      let seen = false;
      try { seen = sessionStorage.getItem(SEEN) === "1"; } catch {}
      const least = seen ? 2400 : 3600;
      let last = 0;
      let played = 0;
      const tick = (now: number) => {
        const ready = done === jobs.length;
        // Capped steps keep the count in time with the blocks on slow machines.
        if (stage) played += Math.min(now - last, 100) / least;
        else if (ready) played = 1;
        last = now;
        const value = Math.min(played, ready ? 1 : 0.9);
        stage?.setLoad(value);
        if (count.current) count.current.textContent = String(Math.round(value * 100));
        if (bar.current) bar.current.style.transform = `scaleX(${value})`;
        // Leave a beat at 100 so the finished cube is seen.
        if (skipped && ready) return finish();
        if (value >= 1) { raf = window.setTimeout(finish, seen ? 300 : 500); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    })();

    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      clearTimeout(raf);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      stage?.dispose();
    };
  }, []);

  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <div className="loader" aria-hidden="true">
        <p className="loader-count"><span ref={count}>0</span></p>
        <span className="loader-track"><span ref={bar} /></span>
      </div>
    </>
  );
}
