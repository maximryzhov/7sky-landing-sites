import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "./legal.css";

export type LegalKind = "privacy" | "consent";

const content: Record<LegalKind, { title: string; paragraphs: string[] }> = {
  privacy: {
    title: "Политика конфиденциальности",
    paragraphs: [
      "Настоящая политика описывает, как 7SKY обрабатывает персональные данные, которые вы оставляете на этом сайте.",
      "Мы используем имя и номер телефона только для того, чтобы подготовить расчёт стоимости сайта и связаться с вами по вашей заявке. Данные не используются для рассылок без отдельного согласия.",
      "Персональные данные хранятся не дольше, чем это необходимо для обработки заявки и исполнения договорённостей. Доступ к ним есть только у сотрудников, которые работают с вашим проектом.",
      "Вы можете запросить уточнение, блокирование или удаление своих данных, написав на info@7-sky.net. Обращения рассматриваются в течение рабочего дня.",
    ],
  },
  consent: {
    title: "Согласие на обработку персональных данных",
    paragraphs: [
      "Отправляя форму на сайте, вы даёте согласие на обработку персональных данных: имени и номера телефона.",
      "Цель обработки — подготовка расчёта стоимости сайта, связь по заявке и согласование условий проекта.",
      "Согласие действует до момента его отзыва. Отозвать согласие можно письмом на info@7-sky.net — после этого мы прекратим обработку данных, если нет иных законных оснований.",
    ],
  },
};

type Props = {
  kind: LegalKind | null;
  onClose: () => void;
};

export function LegalModal({ kind, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!kind) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("is-locked");
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("is-locked");
    };
  }, [kind, onClose]);

  if (!kind) return null;

  const doc = content[kind];

  return createPortal(
    <div
      className="legal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="legal__dialog" role="dialog" aria-modal="true" aria-labelledby="legal-title">
        <button className="legal__close" type="button" onClick={onClose} aria-label="Закрыть" ref={closeRef}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M1 1l16 16M17 1L1 17" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>

        <h2 className="legal__title display" id="legal-title">
          {doc.title}
        </h2>

        <div className="legal__body">
          {doc.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
