import { useEffect, useRef, useState } from "react";
import { features } from "../data/content";
import { useMediaQuery } from "../hooks/useMediaQuery";
import "./features.css";

const featureIconSources = [
  "/media/feature-icon-structure.webp",
  "/media/feature-icon-design.webp",
  "/media/feature-icon-responsive.webp",
  "/media/feature-icon-cms.webp",
  "/media/feature-icon-function.webp",
];

type Curtain = {
  upper: number;
  lower: number;
  progress: number;
};

type RowGap = {
  top: number;
  height: number;
};

export function Features() {
  const isDesktop = useMediaQuery("(min-width: 1200px)");
  const visualRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState(false);
  const [scrollActive, setScrollActive] = useState(false);
  const [curtain, setCurtain] = useState<Curtain>({ upper: 0, lower: 0, progress: 0 });
  const [rowGaps, setRowGaps] = useState<RowGap[]>([]);

  useEffect(() => {
    if (isDesktop) {
      setScrollActive(false);
      return;
    }

    const update = () => {
      const node = visualRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const upperThird = window.innerHeight / 3;
      setScrollActive(rect.top < upperThird && rect.bottom > 0);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isDesktop]);

  useEffect(() => {
    if (!isDesktop) {
      setCurtain({ upper: 0, lower: 0, progress: 0 });
      setRowGaps([]);
      return;
    }

    const update = () => {
      const frame = frameRef.current;
      const list = listRef.current;
      if (!frame || !list) return;

      const frameRect = frame.getBoundingClientRect();
      const frameCenter = frameRect.top + frameRect.height / 2;
      const rows = Array.from(list.children) as HTMLElement[];
      if (rows.length < 2) return;

      const rowRects = rows.map((row) => row.getBoundingClientRect());
      const centers = rowRects.map((rect) => rect.top + rect.height / 2);

      let upper = 0;
      let lower = 0;

      if (frameCenter <= centers[0]) {
        upper = 0;
        lower = 0;
      } else if (frameCenter >= centers[centers.length - 1]) {
        upper = centers.length - 1;
        lower = upper;
      } else {
        for (let index = 0; index < centers.length - 1; index += 1) {
          if (frameCenter >= centers[index] && frameCenter <= centers[index + 1]) {
            upper = index;
            lower = index + 1;
            break;
          }
        }
      }

      let progress = 0;
      if (upper !== lower) {
        const gapCenter = (rowRects[upper].bottom + rowRects[lower].top) / 2;
        const seamFraction = (gapCenter - frameRect.top) / frameRect.height;
        progress = 1 - Math.min(1, Math.max(0, seamFraction));
      }

      setCurtain({ upper, lower, progress });

      const gaps: RowGap[] = [];
      for (let index = 0; index < rowRects.length - 1; index += 1) {
        const prev = rowRects[index];
        const next = rowRects[index + 1];
        const top = prev.bottom - frameRect.top;
        const height = next.top - prev.bottom;
        if (height > 0 && top < frameRect.height && top + height > 0) {
          gaps.push({ top, height });
        }
      }
      setRowGaps(gaps);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isDesktop]);

  const clipFor = (index: number) => {
    if (curtain.upper === curtain.lower) {
      return index === curtain.upper ? "inset(0 0 0 0)" : "inset(100% 0 0 0)";
    }
    if (index === curtain.upper) {
      return `inset(0 0 ${(curtain.progress * 100).toFixed(3)}% 0)`;
    }
    if (index === curtain.lower) {
      return `inset(${((1 - curtain.progress) * 100).toFixed(3)}% 0 0 0)`;
    }
    return "inset(100% 0 0 0)";
  };

  const active = isDesktop ? hovered : scrollActive;
  const stampIndex = featureIconSources.length;
  const lastIconIndex = featureIconSources.length - 1;
  const lowerShift = "translateY(calc(14px * var(--u)))";

  return (
    <section className="features" id="features" aria-labelledby="features-title">
      <div className="container">
        <div
          className="features__stage"
          onMouseMove={(event) => {
            const target = event.target as HTMLElement;
            if (!target.closest(".features__hit")) setHovered(false);
          }}
        >
          <h2 className="features__title display display--tight" id="features-title">
            За внешним видом — продуманная работа
          </h2>

          <div
            className={`features__visual${active ? " is-active" : ""}`}
            ref={visualRef}
            role="img"
            aria-label="Бык 7SKY с ноутбуком и летающей тарелкой"
          >
            <img
              className="features__image features__image--saucer"
              src="/media/feature-saucer.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
            <img
              className="features__image features__image--bull-main"
              src="/media/feature-bull-main.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
            <img
              className="features__image features__image--bull-hover"
              src="/media/feature-bull-hover.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
            <div
              className="features__hit features__hit--bull"
              aria-hidden="true"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={(event) => {
                const next = event.relatedTarget as HTMLElement | null;
                if (next?.closest(".features__hit")) return;
                setHovered(false);
              }}
            />
            <div
              className="features__hit features__hit--saucer"
              aria-hidden="true"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={(event) => {
                const next = event.relatedTarget as HTMLElement | null;
                if (next?.closest(".features__hit")) return;
                setHovered(false);
              }}
            />
          </div>

          <ul className="features__list" ref={listRef}>
            {features.map((feature) => (
              <li className="feature-row" key={feature.title}>
                <h3 className="feature-row__title display">{feature.title}</h3>
                <p className="feature-row__description">{feature.description}</p>
              </li>
            ))}
          </ul>

          <div className="features__frame-slot" aria-hidden="true">
            <div className="features__frame" ref={frameRef}>
              {featureIconSources.map((src, index) => {
                const shift = index === lastIconIndex;
                return (
                  <div
                    className="features__frame-layer"
                    key={src}
                    style={{ clipPath: clipFor(index) }}
                  >
                    <img
                      className="features__frame-icon"
                      src={src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={shift ? { transform: lowerShift } : undefined}
                    />
                  </div>
                );
              })}

              <div
                className="features__frame-layer"
                style={{ clipPath: clipFor(stampIndex) }}
              >
                <img
                  className="features__frame-stamp"
                  src="/media/feature-thumb-6.webp"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={
                    curtain.upper !== curtain.lower && stampIndex === curtain.lower
                      ? { transform: lowerShift }
                      : undefined
                  }
                />
              </div>

              {rowGaps.map((gap, index) => (
                <div
                  className="features__frame-row-gap"
                  key={`${index}-${gap.top}`}
                  style={{ top: gap.top, height: gap.height }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
