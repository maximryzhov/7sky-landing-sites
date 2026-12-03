import { useState } from "react";
import type { CSSProperties } from "react";
import {
  processSteps,
  processHoverLeftTransform,
} from "../data/content";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { CroppedImage } from "./CroppedImage";
import "./process.css";

const cardPositions = [
  { left: 0, top: 120 },
  { left: 460, top: 120 },
  { left: 0, top: 672 },
  { left: 460, top: 672 },
  { left: 920, top: 672 },
];

export function Process() {
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [active, setActive] = useState<number | null>(null);

  return (
    <section className="process" id="process" aria-labelledby="process-title">
      <div className="container">
        <div className="process__stage" onMouseLeave={() => setActive(null)}>
          <h2 className="process__title display display--tight" id="process-title">
            от&nbsp;рогов до&nbsp;копыт
          </h2>

          <div
            className={`process__visual${active !== null ? " is-active" : ""}`}
            aria-hidden="true"
            onMouseEnter={canHover ? () => setActive(0) : undefined}
            onMouseLeave={canHover ? () => setActive(null) : undefined}
          >
            <img
              className="process__main"
              src="/media/process-main.webp"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div className="process__hover">
              <div className="process__piece process__piece--main">
                <img
                  className="process__piece-image"
                  src="/media/process-hover-main.webp"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="process__piece process__piece--right">
                <img
                  className="process__piece-image"
                  src="/media/process-hover-right.webp"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="process__piece process__piece--left">
                <CroppedImage
                  className="process__piece-image"
                  src="/media/process-hover-left.webp"
                  transform={processHoverLeftTransform}
                />
              </div>
            </div>
          </div>

          <div className="process__cards">
            {processSteps.map((step, index) => {
              const position = cardPositions[index];
              const { cx, cy, w, h, matrix } = step.imageBox;
              const style = {
                "--left": `${position.left}px`,
                "--top": `${position.top}px`,
                "--ixp": `${((cx - w / 2) / 440) * 100}%`,
                "--iyp": `${((cy - h / 2) / 532) * 100}%`,
                "--iwp": `${(w / 440) * 100}%`,
                "--ihp": `${(h / 532) * 100}%`,
                "--ia": `${matrix[0]}`,
                "--ib": `${matrix[1]}`,
                "--ic": `${matrix[2]}`,
                "--id": `${matrix[3]}`,
              } as CSSProperties;

              return (
                <article
                  className="process-card"
                  key={step.id}
                  style={style}
                >
                  <div className="process-card__clip">
                    <img
                      className="process-card__image"
                      src={step.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                    <div className="process-card__content">
                    <span className="process-card__number display">{step.number}</span>
                    <div className="process-card__text">
                      <h3 className="process-card__title display">
                        {step.title}
                      </h3>
                      <p className="process-card__description">{step.description}</p>
                    </div>
                    </div>
                  </div>
                  {index === 0 ? (
                    <img
                      className="process-card__bull"
                      src="/media/process-card-bull.webp"
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  ) : null}
                </article>
              );
            })}
          </div>

          <div
            className={`process__front${active !== null ? " is-active" : ""}`}
            aria-hidden="true"
            onMouseEnter={canHover ? () => setActive(0) : undefined}
            onMouseLeave={canHover ? () => setActive(null) : undefined}
          >
            <div className="process__piece process__piece--right">
              <img
                className="process__piece-image"
                src="/media/process-hover-right.webp"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="process__piece process__piece--left">
              <CroppedImage
                className="process__piece-image"
                src="/media/process-hover-left.webp"
                transform={processHoverLeftTransform}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
