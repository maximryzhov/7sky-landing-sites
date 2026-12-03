import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { services } from "../data/content";
import "./services.css";

type DragState = {
  active: boolean;
  startX: number;
  startScroll: number;
  lastX: number;
  lastT: number;
  velocity: number;
  moved: boolean;
  raf: number;
};

export function Services() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({
    active: false,
    startX: 0,
    startScroll: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    moved: false,
    raf: 0,
  });
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      viewport.scrollLeft += event.deltaX;
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    return () => cancelAnimationFrame(dragRef.current.raf);
  }, []);

  const momentum = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const step = () => {
      const state = dragRef.current;
      state.velocity *= 0.94;
      if (Math.abs(state.velocity) < 0.02) return;
      viewport.scrollLeft -= state.velocity * 16;
      state.raf = requestAnimationFrame(step);
    };

    step();
  };

  const endDrag = (pointerId?: number) => {
    const viewport = viewportRef.current;
    const state = dragRef.current;
    if (!viewport || !state.active) return;

    state.active = false;
    viewport.classList.remove("is-dragging");
    if (pointerId != null && viewport.hasPointerCapture(pointerId)) {
      viewport.releasePointerCapture(pointerId);
    }

    if (state.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 320);
      momentum();
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if ((event.target as HTMLElement).closest("a, button")) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    cancelAnimationFrame(dragRef.current.raf);
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScroll: viewport.scrollLeft,
      lastX: event.clientX,
      lastT: performance.now(),
      velocity: 0,
      moved: false,
      raf: 0,
    };
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    const state = dragRef.current;
    if (!viewport || !state.active) return;

    const dx = event.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > 5) state.moved = true;

    const now = performance.now();
    const dt = now - state.lastT;
    if (dt > 0) {
      state.velocity = (event.clientX - state.lastX) / dt;
      state.lastX = event.clientX;
      state.lastT = now;
    }

    viewport.scrollLeft = state.startScroll - dx;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    endDrag(event.pointerId);
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const scrollByCard = (direction: 1 | -1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const card = viewport.querySelector<HTMLElement>(".service-card");
    const amount = card ? card.offsetWidth + 20 : viewport.clientWidth * 0.8;
    viewport.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="services" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="services__stage">
          <h2 className="services__title display display--tight" id="services-title">
            Что будем создавать?
          </h2>

          <div
            className="services__strip"
            ref={viewportRef}
            role="region"
            aria-roledescription="карусель"
            aria-label="Форматы сайтов — перетаскивайте, чтобы увидеть все"
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClickCapture={handleClickCapture}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                scrollByCard(1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                scrollByCard(-1);
              }
            }}
          >
            <div className="services__track">
              {services.map((service) => {
                const { cx, cy, w, h, matrix } = service.imageBox;
                const style = {
                  "--ixp": `${((cx - w / 2) / 593) * 100}%`,
                  "--iyp": `${((cy - h / 2) / 493) * 100}%`,
                  "--iwp": `${(w / 593) * 100}%`,
                  "--ihp": `${(h / 493) * 100}%`,
                  "--ia": `${matrix[0]}`,
                  "--ib": `${matrix[1]}`,
                  "--ic": `${matrix[2]}`,
                  "--id": `${matrix[3]}`,
                } as CSSProperties;

                return (
                  <article className="service-card" key={service.id}>
                    <img
                      className="service-card__image"
                      src={service.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={style}
                    />
                    <div className="service-card__content">
                      <h3 className="service-card__title display">{service.title}</h3>
                      <p className="service-card__description">{service.description}</p>
                      <p className="service-card__price display">{service.price}</p>
                      <a className="btn btn--dark service-card__button" href="#contact">
                        Рассчитать
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
