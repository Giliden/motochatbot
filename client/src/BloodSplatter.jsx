import { useEffect, useMemo, useState } from "react";

// Random number between min and max
const rand = (min, max) => min + Math.random() * (max - min);

// When the sword cut lands, and when the blood starts to fly (seconds)
const SLASH_TIME = 0.35;
const BLOOD_START = 0.3;
// clicks before this are ignored, so the death plays out first (seconds)
const CLICK_READY = 1.8;

// Builds one splat: a main blob, smaller lumps around it, flying droplets and a few drips
const makeSplat = (x, y, size, delay) => {
  const lumps = Array.from({ length: 9 }, () => {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(0.2, 0.7) * size;
    return { cx: x + Math.cos(angle) * dist, cy: y + Math.sin(angle) * dist, r: rand(0.25, 0.5) * size };
  });

  // droplets start at the centre and fly outwards to where they land
  const droplets = Array.from({ length: 18 }, () => {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(1.1, 2.8) * size;
    return {
      cx: x + Math.cos(angle) * dist,
      cy: y + Math.sin(angle) * dist,
      r: rand(0.03, 0.12) * size,
      dx: -Math.cos(angle) * dist, // offset back to the centre, used by the animation
      dy: -Math.sin(angle) * dist,
      delay: delay + rand(0, 0.12),
    };
  });

  const drips = Array.from({ length: 3 }, () => ({
    x: x + rand(-0.5, 0.5) * size,
    y: y + rand(0.1, 0.4) * size,
    width: rand(0.06, 0.14) * size,
    length: rand(2, 5) * size,
    delay: delay + rand(0.5, 1.2),
    duration: rand(3, 6), // each drip runs at its own speed
  }));

  return { x, y, size, delay, lumps, droplets, drips };
};

// Full-screen sword slash and blood splatter, shown when Musashi kills the user
// onRevive is called when the user clicks anywhere to come back to life
function BloodSplatter({ onRevive }) {
  const [canRevive, setCanRevive] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setCanRevive(true), CLICK_READY * 1000);
    return () => clearTimeout(timer);
  }, []);

  const width = window.innerWidth;
  const height = window.innerHeight;

  // useMemo keeps the same random splats instead of re-rolling on every render
  const { slash, splats } = useMemo(() => {
    const big = Math.min(width, height);

    // the cut goes diagonally across the screen, slightly different each time
    const slash = {
      x1: width * rand(0.05, 0.2), y1: height * rand(0.05, 0.25),
      x2: width * rand(0.8, 0.95), y2: height * rand(0.75, 0.95),
    };

    // blood lands along the line of the cut, biggest in the middle
    const along = (t) => [slash.x1 + (slash.x2 - slash.x1) * t, slash.y1 + (slash.y2 - slash.y1) * t];
    const splats = [0.5, 0.2, 0.8, 0.35, 0.65, 0.1, 0.9].map((t, i) => {
      const [lx, ly] = along(t);
      const size = i === 0 ? big * 0.14 : big * rand(0.04, 0.09);
      const delay = BLOOD_START + Math.abs(t - 0.5) * 0.5; // spreads out from the middle
      return makeSplat(lx + rand(-0.08, 0.08) * width, ly + rand(-0.08, 0.08) * height, size, delay);
    });
    return { slash, splats };
  }, [width, height]);

  // shake the scroll when the blow lands
  useEffect(() => {
    const scroll = document.querySelector(".scroll");
    if (!scroll) return;
    const timer = setTimeout(() => scroll.classList.add("screen-shake"), SLASH_TIME * 1000);
    const stop = () => scroll.classList.remove("screen-shake");
    scroll.addEventListener("animationend", stop);
    return () => {
      clearTimeout(timer);
      scroll.removeEventListener("animationend", stop);
      stop();
    };
  }, []);

  return (
    <div
      className={canRevive ? "blood-overlay can-revive" : "blood-overlay"}
      onClick={() => canRevive && onRevive()}
    >
      <div className="blood-flash" style={{ animationDelay: `${SLASH_TIME}s` }} />
      <svg aria-hidden="true" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* the sword cut: a bright line that sweeps across, then fades */}
        <line className="sword-slash" {...slash} pathLength="1" />

        {splats.map((s, i) => (
          <g key={i}>
            {/* main splat bursts out from its centre */}
            <g className="blood-splat" style={{ transformOrigin: `${s.x}px ${s.y}px`, animationDelay: `${s.delay}s` }}>
              <circle cx={s.x} cy={s.y} r={s.size * 0.75} />
              {s.lumps.map((l, j) => <circle key={j} {...l} />)}
            </g>
            {s.droplets.map((d, j) => (
              <circle
                key={j}
                className="blood-droplet"
                cx={d.cx}
                cy={d.cy}
                r={d.r}
                style={{ "--dx": `${d.dx}px`, "--dy": `${d.dy}px`, animationDelay: `${d.delay}s` }}
              />
            ))}
            {s.drips.map((d, j) => (
              <rect
                key={j}
                className="blood-drip"
                x={d.x - d.width / 2}
                y={d.y}
                width={d.width}
                height={d.length}
                rx={d.width / 2}
                style={{
                  transformOrigin: `${d.x}px ${d.y}px`,
                  animationDelay: `${d.delay}s`,
                  animationDuration: `${d.duration}s`,
                }}
              />
            ))}
          </g>
        ))}
      </svg>

      {/* shown on top of the blood so it can always be read */}
      <div className="death-banner" role="alert">
        You have been slain.
        <small>Click anywhere to rise again.</small>
      </div>
    </div>
  );
}

export default BloodSplatter;
