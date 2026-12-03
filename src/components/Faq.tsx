import { useEffect, useState } from "react";
import { faq, faqAvatarTransform } from "../data/content";
import { useInView } from "../hooks/useInView";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { CroppedImage } from "./CroppedImage";
import "./faq.css";

export function Faq() {
  const reduceMotion = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  const [step, setStep] = useState(0);
  const [typingIndex, setTypingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!inView) return;

    if (reduceMotion) {
      setStep(faq.length * 2);
      setTypingIndex(null);
      return;
    }

    const timers: number[] = [];
    setStep(1);

    for (let index = 0; index < faq.length; index += 1) {
      const base = 700 + index * 1400;

      timers.push(
        window.setTimeout(() => {
          setTypingIndex(index);
        }, base),
      );

      timers.push(
        window.setTimeout(() => {
          setTypingIndex(null);
          setStep(index * 2 + 2);
        }, base + 750),
      );

      if (index < faq.length - 1) {
        timers.push(window.setTimeout(() => setStep(index * 2 + 3), base + 1150));
      }
    }

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [inView, reduceMotion]);

  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <img
        className="faq__background"
        src="/media/faq-bg-vector.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />

      <div className="container">
        <div className="faq__stage" ref={ref}>
          <h2 className="faq__title display display--tight" id="faq-title">
            Всё&nbsp;разжуём по&nbsp;порядку
          </h2>

          <div className="faq__chat" aria-label="Частые вопросы и ответы">
            {faq.map((item, index) => {
              const questionVisible = step >= index * 2 + 1;
              const answerVisible = step >= index * 2 + 2;
              const isTyping = typingIndex === index;

              return (
                <div className="faq__pair" key={item.question}>
                  <div
                    className={`faq-row faq-row--question${questionVisible ? " is-revealed" : ""}`}
                  >
                    <p className="faq-bubble faq-bubble--question display">{item.question}</p>
                  </div>

                  <div
                    className={`faq-row faq-row--answer${isTyping || answerVisible ? " is-revealed" : ""}`}
                  >
                    <span className="faq-avatar" aria-hidden="true">
                      <CroppedImage
                        className="faq-avatar__image"
                        src="/media/faq-avatar.webp"
                        transform={faqAvatarTransform}
                      />
                    </span>
                    <p
                      className={`faq-bubble faq-bubble--answer${answerVisible ? " is-visible" : ""}`}
                    >
                      {item.answer}
                    </p>

                    {isTyping ? (
                      <span className="faq-typing" aria-label="Печатает…">
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
