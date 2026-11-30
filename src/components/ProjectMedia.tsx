"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/data/projects";
import ProjectVisual from "./ProjectVisual";

// The project's clip, or its still / drawn visual when there is no clip yet.
// Clips only play on larger screens with motion allowed; phones get the still frame.
export default function ProjectMedia({ p }: { p: Project }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [canPlay, setCanPlay] = useState(false);
  useEffect(() => {
    const ok =
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      window.matchMedia("(min-width: 901px)").matches;
    setCanPlay(ok);
  }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // Play only while the box is on screen. The check repeats, because a clip started
    // while the box was still hidden (before it slides in) gets paused by the browser.
    let onScreen = false;
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        if (!onScreen) v.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(v);
    const tick = window.setInterval(() => {
      if (onScreen && v.paused && !document.hidden) v.play().catch(() => {});
    }, 400);
    return () => {
      io.disconnect();
      window.clearInterval(tick);
    };
  }, [canPlay, p.key]);

  const v = p.video;
  // The clip is sized to its own shape inside the box, so its rounded corners show.
  const style = v ? ({ "--r": v.ratio, "--lift": `${v.lift ?? 0}px` } as CSSProperties) : undefined;
  if (v && (canPlay || v.poster)) {
    return (
      <div className="pm fit" style={style}>
        <div className="pm-area">
          {canPlay ? (
            <video
              ref={ref}
              src={v.src}
              poster={v.poster}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              aria-label={`${p.name} demo`}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.poster} alt={`${p.name} screenshot`} />
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="pm drawn">
      <ProjectVisual k={p.key} />
    </div>
  );
}
