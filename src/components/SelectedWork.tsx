"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PROJECTS, AREA_LABEL, AREA_HREF, type Project, type VisualKey } from "@/data/projects";
import ProjectVisual from "./ProjectVisual";
import ProjectIcon from "./ProjectIcon";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SIZE = 600;
const C = SIZE / 2;
const TILE_R = 232;
const DOT_R = 268;
// Positions are rounded so the server-rendered HTML and the browser agree exactly.
const r2 = (n: number) => Math.round(n * 100) / 100;

const DOTS = Array.from({ length: 100 }, (_, i) => {
  const a = (i / 100) * Math.PI * 2;
  return { left: r2(C + DOT_R * Math.cos(a) - 1.25), top: r2(C + DOT_R * Math.sin(a) - 1.25) };
});

// The project's clip, or its still / drawn visual when there is no clip yet.
// Clips only play on larger screens with motion allowed; phones get the still frame.
function CardMedia({ p }: { p: Project }) {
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
  const cls = v?.portrait ? "sw-media phone" : "sw-media";
  if (v && canPlay) {
    return (
      <div className={cls}>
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
      </div>
    );
  }
  if (v?.poster) {
    return (
      <div className={cls}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={v.poster} alt={`${p.name} screenshot`} />
      </div>
    );
  }
  return (
    <div className="sw-media drawn">
      <ProjectVisual k={p.key} />
    </div>
  );
}

const angleOf = (i: number) => ((-90 + i * (360 / PROJECTS.length)) * Math.PI) / 180;

// Group labels sit outside the ring, at the middle of each group's tiles.
const GROUPS = (["games", "software", "ai"] as const).map((area) => {
  const idx = PROJECTS.map((p, i) => (p.area === area ? i : -1)).filter((i) => i >= 0);
  const mid = (angleOf(idx[0]) + angleOf(idx[idx.length - 1])) / 2;
  const label = area === "games" ? "Game Dev" : area === "software" ? "Software" : "AI";
  return { label, left: r2(C + 300 * Math.cos(mid)), top: r2(C + 300 * Math.sin(mid)) };
});

export default function SelectedWork() {
  const [sel, setSel] = useState<VisualKey>(PROJECTS[0].key);
  const p = PROJECTS.find((x) => x.key === sel) ?? PROJECTS[0];
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1181px) and (prefers-reduced-motion: no-preference)", () => {
        const stage = root.current?.querySelector<HTMLElement>(".sw-stage");
        const wheel = root.current?.querySelector<HTMLElement>(".wheel");
        const card = root.current?.querySelector<HTMLElement>(".sw-left");
        if (!stage || !wheel || !card) return;
        // How far the wheel must move left to sit in the centre of the stage.
        // Measured on the wheel's container, which is never transformed,
        // so the result does not depend on where the animation currently is.
        const holder = wheel.parentElement ?? wheel;
        const offset = () => {
          const s = stage.getBoundingClientRect();
          const w = holder.getBoundingClientRect();
          return s.left + s.width / 2 - (w.left + w.width / 2);
        };
        gsap.set(wheel, { transformPerspective: 1400, rotationY: -24, rotationX: 6, x: 0 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=120%",
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        // 1. Only the wheel, centred and facing front. 2. It slides right while tilting.
        // 3. Once it has arrived, the title and project card fade in.
        tl.fromTo(
          wheel,
          { x: () => offset(), rotationY: 0, rotationX: 0 },
          { x: 0, rotationY: -24, rotationX: 6, ease: "power2.inOut", duration: 1 }
        )
          .fromTo(card, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, ease: "power2.out", duration: 0.5 }, 0.85)
          .to({}, { duration: 0.25 });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const tile = (k: VisualKey, short: string, name: string, style?: CSSProperties) => (
    <button
      key={k}
      type="button"
      className={sel === k ? "tile on" : "tile"}
      style={style}
      aria-pressed={sel === k}
      aria-label={name}
      onMouseEnter={() => setSel(k)}
      onFocus={() => setSel(k)}
      onClick={() => setSel(k)}
    >
      <ProjectIcon k={k} />
      <span>{short}</span>
    </button>
  );

  return (
    <section id="selected" ref={root} className="sw" aria-labelledby="sw-title">
      <div className="wrap sw-stage">
        <div className="sw-left">
          <h2 id="sw-title" className="disp sec-title">
            Selected work
          </h2>
          <div className="sw-strip" role="group" aria-label="Projects">
            {PROJECTS.map((x) => tile(x.key, x.short, x.name))}
          </div>
          <div className="sw-card">
            <div key={`m-${p.key}`} className="sw-fill swap-in">
              <CardMedia p={p} />
            </div>
            <div key={`n-${p.key}`} className="sw-head swap-in" aria-live="polite">
              <span className="mono sw-area">{AREA_LABEL[p.area]}</span>
              <h3 className="mono sw-name">{p.name}</h3>
            </div>
            <div className="sw-actions">
              {p.link ? (
                <a href={p.link.href} target="_blank" rel="noopener" className="sw-btn">
                  {p.link.label} ↗
                </a>
              ) : (
                <span />
              )}
              <Link href={`${AREA_HREF[p.area]}#${p.key}`} className="sw-btn sw-btn-go">
                Details →
              </Link>
            </div>
          </div>
        </div>
        <div className="wheel-wrap">
          <div className="wheel" role="group" aria-label="Projects wheel">
            <div className="wheel-ring" />
            <div className="wheel-dots" aria-hidden="true">
              {DOTS.map((d, i) => (
                <i key={i} style={{ left: d.left, top: d.top }} />
              ))}
            </div>
            {GROUPS.map((g) => (
              <span key={g.label} className="mono wheel-group" style={{ left: g.left, top: g.top }} aria-hidden="true">
                {g.label}
              </span>
            ))}
            {PROJECTS.map((x, i) => {
              const a = angleOf(i);
              return tile(x.key, x.short, x.name, {
                left: r2(C + TILE_R * Math.cos(a) - 50),
                top: r2(C + TILE_R * Math.sin(a) - 50),
              });
            })}
            <span className="mono wheel-hub" aria-hidden="true">
              {AREA_LABEL[p.area]}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
