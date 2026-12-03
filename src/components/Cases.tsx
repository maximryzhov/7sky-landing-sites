import { cases, casesBullTransform } from "../data/content";
import { CroppedImage } from "./CroppedImage";
import "./cases.css";

export function Cases() {
  return (
    <section className="cases" id="cases" aria-labelledby="cases-title">
      <div className="container">
        <div className="cases__stage">
          <h2 className="cases__title display display--tight" id="cases-title">
            Идёт бычок, качается.
            <br />
            А сайт уже запускается
          </h2>

          <div className="cases__bull" aria-hidden="true">
            <CroppedImage
              className="cases__bull-image"
              src="/media/cases-bull.webp"
              transform={casesBullTransform}
            />
          </div>

          <div className="cases__grid">
            {cases.map((item) => (
              <article className={`case-card case-card--${item.theme}`} key={item.id}>
                <div className="case-card__cover" aria-hidden="true">
                  <CroppedImage
                    className="case-card__cover-image"
                    src={item.image}
                    transform={item.coverTransform}
                  />
                </div>

                <div className="case-card__head">
                  <h3 className="case-card__title display">{item.title}</h3>
                  <span className="case-card__tag display">{item.tag}</span>
                  <p className="case-card__subtitle">{item.subtitle}</p>
                </div>

                <div className="case-card__footer">
                  <a className="btn case-card__button" href="#contact">
                    Смотреть проект
                  </a>

                  <div className="case-card__info">
                    <ul className="case-card__chips">
                      {item.chips.map((chip) => (
                        <li className="case-card__chip" key={chip}>
                          {chip}
                        </li>
                      ))}
                    </ul>
                    <p className="case-card__text">{item.text}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
