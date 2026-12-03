import "./footer.css";

type LegalKind = "privacy" | "consent";

type Props = {
  onOpenLegal: (kind: LegalKind) => void;
};

export function Footer({ onOpenLegal }: Props) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__stage">
          <a className="footer__logo" href="#top" aria-label="7SKY — в начало страницы">
            <img src="/media/logo.svg" alt="7SKY" width={283} height={113} />
          </a>

          <p className="footer__tagline display">создаём, запускаем, развиваем</p>

          <a className="footer__email display" href="mailto:info@7-sky.net">
            info@7-sky.net
          </a>

          <a className="footer__phone footer__phone--first display" href="tel:+79874811952">
            +7&nbsp;987&nbsp;481-19-52
          </a>
          <a className="footer__phone footer__phone--second display" href="tel:+79177551031">
            +7&nbsp;917&nbsp;755-10-31
          </a>

          <div className="footer__legal">
            <button type="button" onClick={() => onOpenLegal("consent")}>
              Согласие на обработку персональных данных
            </button>
            <button type="button" onClick={() => onOpenLegal("privacy")}>
              Политика конфиденциальности
            </button>
            <span className="footer__copyright">© 2026 7SKY</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
