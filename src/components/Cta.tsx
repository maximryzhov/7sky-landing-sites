import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { siteFormats } from "../data/content";
import "./cta.css";

type Props = {
  onOpenPrivacy: () => void;
};

const FORMAT_PLACEHOLDER = "Выберите Формат сайта";

function SelectChevron() {
  return (
    <svg className="cta-select__chevron" viewBox="0 0 17 13" aria-hidden="true" focusable="false">
      <path d="M1 1l7.5 10L16 1" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function formatPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("7") || digits.startsWith("8")) digits = digits.slice(1);
  digits = digits.slice(0, 10);

  const p1 = digits.slice(0, 3);
  const p2 = digits.slice(3, 6);
  const p3 = digits.slice(6, 8);
  const p4 = digits.slice(8, 10);

  let out = "";
  if (p1) out += `(${p1}`;
  if (digits.length >= 3) out += ")";
  if (p2) out += ` ${p2}`;
  if (p3) out += `-${p3}`;
  if (p4) out += `-${p4}`;
  return out;
}

export function Cta({ onOpenPrivacy }: Props) {
  const nameId = useId();
  const phoneId = useId();
  const listboxId = useId();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [format, setFormat] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);
  const [activeFormatIndex, setActiveFormatIndex] = useState(0);

  const selectRef = useRef<HTMLDivElement>(null);
  const selectButtonRef = useRef<HTMLButtonElement>(null);

  const optionId = (index: number) => `${listboxId}-option-${index}`;

  const openFormatList = (index?: number) => {
    const selectedIndex = siteFormats.indexOf(format);
    setActiveFormatIndex(index ?? (selectedIndex >= 0 ? selectedIndex : 0));
    setFormatOpen(true);
  };

  const chooseFormat = (value: string) => {
    setFormat(value);
    setFormatOpen(false);
    setError("");
    selectButtonRef.current?.focus();
  };

  useEffect(() => {
    if (!formatOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!selectRef.current?.contains(event.target as Node)) {
        setFormatOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [formatOpen]);

  const handleFormatKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const lastIndex = siteFormats.length - 1;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!formatOpen) {
          openFormatList();
        } else {
          setActiveFormatIndex((index) => (index >= lastIndex ? 0 : index + 1));
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!formatOpen) {
          openFormatList(lastIndex);
        } else {
          setActiveFormatIndex((index) => (index <= 0 ? lastIndex : index - 1));
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (formatOpen) {
          chooseFormat(siteFormats[activeFormatIndex]);
        } else {
          openFormatList();
        }
        break;
      case "Escape":
        if (formatOpen) {
          event.preventDefault();
          setFormatOpen(false);
        }
        break;
      case "Home":
        if (formatOpen) {
          event.preventDefault();
          setActiveFormatIndex(0);
        }
        break;
      case "End":
        if (formatOpen) {
          event.preventDefault();
          setActiveFormatIndex(lastIndex);
        }
        break;
      case "Tab":
        if (formatOpen) setFormatOpen(false);
        break;
      default:
        break;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      setError("Укажите имя — как к вам обращаться.");
      return;
    }
    if (phone.replace(/\D/g, "").length !== 10) {
      setError("Введите корректный номер телефона.");
      return;
    }
    if (!format) {
      setError("Выберите формат сайта.");
      return;
    }
    if (!consent) {
      setError("Подтвердите согласие на обработку персональных данных.");
      return;
    }

    setError("");
    setFormatOpen(false);
    setSent(true);
  };

  const reset = () => {
    setName("");
    setPhone("");
    setFormat("");
    setConsent(false);
    setError("");
    setFormatOpen(false);
    setSent(false);
  };

  return (
    <section className="cta" id="contact" aria-labelledby="cta-title">
      <div className="container">
        <div className="cta__stage">
          <img
            className="cta__background"
            src="/media/cta-bg.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />

          <div className="cta__content">
            <h2 className="cta__title display display--tight" id="cta-title">
              Задача с&nbsp;характером? Нам&nbsp;по&nbsp;силам.
            </h2>

            {sent ? (
              <div className="cta__success" role="status">
                <p className="cta__success-title display">Заявка отправлена</p>
                <p className="cta__success-text">
                  Спасибо! Свяжемся с вами в течение рабочего дня и&nbsp;подготовим расчёт.
                </p>
                <button className="btn btn--white cta__success-button" type="button" onClick={reset}>
                  Отправить ещё одну
                </button>
              </div>
            ) : (
              <form
                className={`cta__form${formatOpen ? " is-select-open" : ""}`}
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="cta__fields">
                  <div className="cta-field">
                    <label className="sr-only" htmlFor={nameId}>
                      Ваше имя
                    </label>
                    <input
                      id={nameId}
                      className="cta-field__input display"
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="Например, Фердинанд"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </div>

                  <div className="cta-field cta-field--phone">
                    <label className="sr-only" htmlFor={phoneId}>
                      Телефон
                    </label>
                    <span className="cta-field__prefix display" aria-hidden="true">
                      +7
                    </span>
                    <input
                      id={phoneId}
                      className="cta-field__input display"
                      type="tel"
                      name="phone"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="(999) 999-99-99"
                      value={phone}
                      onChange={(event) => setPhone(formatPhone(event.target.value))}
                    />
                  </div>

                  <div
                    className={`cta-field cta-field--select${formatOpen ? " is-open" : ""}`}
                    ref={selectRef}
                  >
                    <button
                      ref={selectButtonRef}
                      type="button"
                      className="cta-select__control"
                      role="combobox"
                      aria-haspopup="listbox"
                      aria-expanded={formatOpen}
                      aria-controls={formatOpen ? listboxId : undefined}
                      aria-activedescendant={formatOpen ? optionId(activeFormatIndex) : undefined}
                      aria-label="Формат сайта"
                      onClick={() => {
                        if (formatOpen) {
                          setFormatOpen(false);
                        } else {
                          openFormatList();
                        }
                      }}
                      onKeyDown={handleFormatKeyDown}
                    >
                      <span className={`cta-select__value display${format ? "" : " is-placeholder"}`}>
                        {format || FORMAT_PLACEHOLDER}
                      </span>
                      <SelectChevron />
                    </button>

                    {formatOpen ? (
                      <div
                        className="cta-select__panel"
                        onMouseDown={(event) => event.preventDefault()}
                      >
                        <div
                          className="cta-select__header"
                          aria-hidden="true"
                          onClick={() => setFormatOpen(false)}
                        >
                          <span
                            className={`cta-select__value display${format ? "" : " is-placeholder"}`}
                          >
                            {format || FORMAT_PLACEHOLDER}
                          </span>
                          <SelectChevron />
                        </div>

                        <ul
                          className="cta-select__list"
                          id={listboxId}
                          role="listbox"
                          aria-label="Формат сайта"
                        >
                          {siteFormats.map((item, index) => (
                            <li
                              key={item}
                              id={optionId(index)}
                              role="option"
                              aria-selected={format === item}
                              className={[
                                "cta-select__option display",
                                format === item ? "is-selected" : "",
                                activeFormatIndex === index ? "is-active" : "",
                              ]
                                .filter(Boolean)
                                .join(" ")}
                              onMouseEnter={() => setActiveFormatIndex(index)}
                              onClick={() => chooseFormat(item)}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <input type="hidden" name="format" value={format} />
                  </div>
                </div>

                <label className="cta-consent">
                  <input
                    className="cta-consent__input sr-only"
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                  />
                  <span className="cta-consent__box" aria-hidden="true">
                    <svg width="16" height="12" viewBox="0 0 16 12">
                      <path d="M1 6l5 5L15 1" fill="none" stroke="currentColor" strokeWidth="2.4" />
                    </svg>
                  </span>
                  <span className="cta-consent__text">
                    Даю&nbsp;согласие на&nbsp;обработку персональных данных и&nbsp;подтверждаю
                    ознакомление с{" "}
                    <button
                      className="cta-consent__link"
                      type="button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onOpenPrivacy();
                      }}
                    >
                      политикой конфиденциальности
                    </button>
                    .
                  </span>
                </label>

                {error ? (
                  <p className="cta__error" role="alert">
                    {error}
                  </p>
                ) : null}

                <button className="btn btn--blue cta__submit" type="submit">
                  Получить расчёт сайта
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
