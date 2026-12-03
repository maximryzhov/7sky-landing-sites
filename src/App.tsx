import { useCallback, useState } from "react";
import { Hero } from "./components/Hero";
import { Services } from "./components/Services";
import { Cases } from "./components/Cases";
import { Features } from "./components/Features";
import { Process } from "./components/Process";
import { Faq } from "./components/Faq";
import { Cta } from "./components/Cta";
import { Footer } from "./components/Footer";
import { LegalModal } from "./components/LegalModal";
import type { LegalKind } from "./components/LegalModal";
import { useViewportUnit } from "./hooks/useViewportUnit";

export default function App() {
  useViewportUnit();
  const [legal, setLegal] = useState<LegalKind | null>(null);

  const openLegal = useCallback((kind: LegalKind) => setLegal(kind), []);
  const closeLegal = useCallback(() => setLegal(null), []);
  const openPrivacy = useCallback(() => setLegal("privacy"), []);

  return (
    <>
      <a className="skip-link" href="#main">
        К содержанию
      </a>

      <main id="main">
        <Hero />
        <Services />
        <Cases />
        <Features />
        <Process />
        <Faq />
        <Cta onOpenPrivacy={openPrivacy} />
      </main>

      <Footer onOpenLegal={openLegal} />
      <LegalModal kind={legal} onClose={closeLegal} />
    </>
  );
}
