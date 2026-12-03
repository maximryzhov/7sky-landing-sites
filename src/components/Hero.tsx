import "./hero.css";

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <img
          className="hero__bg-image"
          src="/media/hero-bg.webp"
          alt=""
          loading="eager"
          decoding="async"
        />
      </div>
      <img
        className="hero__decor hero__decor--one"
        src="/media/hero-decor.webp"
        alt=""
        aria-hidden="true"
      />
      <img
        className="hero__decor hero__decor--two"
        src="/media/hero-decor.webp"
        alt=""
        aria-hidden="true"
      />
      <div className="container hero__container">
        <div className="hero__stage">
          <img
            className="hero__bull"
            src="/media/hero-bull.webp"
            alt="Бык 7SKY за ноутбуком"
            width={1424}
            height={1273}
          />
          <img className="hero__stamp" src="/media/hero-stamp.webp" alt="" aria-hidden="true" />

          <a className="hero__logo" href="#top" aria-label="7SKY — в начало страницы">
            <img src="/media/logo.svg" alt="7SKY" width={143} height={57} />
          </a>

          <h1 className="hero__title display display--tight" id="hero-title">
            РАЗНОСИМ ШАБЛОНЫ.
            <br />
            СОБИРАЕМ
          </h1>

          <p className="hero__subtitle">
            Лендинги, корпоративные сайты и&nbsp;интернет-магазины. Проектируем структуру,
            создаём дизайн, разрабатываем и&nbsp;запускаем.
          </p>

          <a className="btn btn--white hero__cta" href="#contact">
            Рассчитать мой сайт
          </a>

          <div className="hero__note">
            <p>Вы&nbsp;за&nbsp;фарфор не&nbsp;переживайте</p>
          </div>
        </div>
      </div>
    </section>
  );
}
