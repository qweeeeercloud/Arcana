import { useEffect, useId, useRef } from "react";
import type { CSSProperties } from "react";
import type { ArtMotionLayer } from "../data/wordIllustrations";

/** Decorative source-space layers share the painting's dimensions and crop. */
export function ArtMotion({
  layers,
  width,
  height,
  contain,
  rate,
  seed,
}: {
  layers: ArtMotionLayer[];
  width: number;
  height: number;
  contain: boolean;
  rate: number;
  seed: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, "");
  const phase = Array.from(seed).reduce((value, char) =>
    (value * 31 + char.charCodeAt(0)) % 997, 0) / 97;

  useEffect(() => {
    const element = ref.current!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      element.dataset.motionRunning = String(
        visible && !document.hidden && !preference.matches,
      );
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    preference.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      preference.removeEventListener("change", update);
    };
  }, []);

  return (
    <svg
      ref={ref}
      className="world-painting word-painting art-motion"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio={`xMidYMid ${contain ? "meet" : "slice"}`}
      data-motion-running="false"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {layers.map((layer, index) => (
          <radialGradient key={index} id={`art-soft-${uid}-${index}`}>
            <stop stopColor={layer.color} stopOpacity="0.85" />
            <stop offset="0.3" stopColor={layer.color} stopOpacity="0.5" />
            <stop offset="0.65" stopColor={layer.color} stopOpacity="0.14" />
            <stop offset="1" stopColor={layer.color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {layers.map((layer, layerIndex) => (
        <g
          key={layerIndex}
          color={layer.color}
          opacity={layer.opacity}
          data-motion-kind={layer.kind}
        >
          {layer.points.map((point, pointIndex) => {
            const w = point.width * width / 100;
            const h = point.height * height / 100;
            const dx = `${layer.drift?.[0] ?? 0}%`;
            const dy = `${layer.drift?.[1] ?? 0}%`;
            const soft = `url(#art-soft-${uid}-${layerIndex})`;
            return (
              <g
                key={pointIndex}
                transform={`translate(${point.x * width / 100} ${point.y * height / 100})`}
              >
                <g
                  className={`art-motion-item motion-${layer.kind}${layer.variant === "petal" ? " motion-petal" : ""}`}
                  style={{
                    "--motion-duration": `${layer.duration * rate}s`,
                    "--motion-delay": `${-(phase + (point.delay ?? pointIndex * 1.7))}s`,
                    "--drift-x": dx,
                    "--drift-y": dy,
                    "--half-drift-x": `calc(${dx} / 2)`,
                    "--half-drift-y": `calc(${dy} / 2)`,
                  } as CSSProperties}
                >
                  {layer.kind === "stars" ? (
                    <>
                      <ellipse rx={w * 1.7} ry={h * 1.7} fill={soft} opacity="0.65" />
                      <path
                        d={`M0 ${-h / 2} Q${w / 14} ${-h / 14} ${w / 2} 0 Q${w / 14} ${h / 14} 0 ${h / 2} Q${-w / 14} ${h / 14} ${-w / 2} 0 Q${-w / 14} ${-h / 14} 0 ${-h / 2}Z`}
                        fill="currentColor"
                      />
                    </>
                  ) : layer.variant === "petal" ? (
                    <path
                      d={`M${-w / 2} 0 Q${-w / 3} ${-h * 0.85} ${w / 2} ${-h / 4} Q${w / 3} ${h * 0.7} ${-w / 2} 0Z`}
                      fill="currentColor"
                    />
                  ) : (
                    <ellipse rx={w / 2} ry={h / 2} fill={soft} />
                  )}
                </g>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
