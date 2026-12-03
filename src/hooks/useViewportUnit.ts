import { useEffect } from "react";

/**
 * Sets `--u` on <html>: one design pixel from the 1920px-wide Figma frame.
 * Capped at 1 so the layout never scales above its native size on huge screens.
 */
export function useViewportUnit() {
  useEffect(() => {
    const apply = () => {
      const width = document.documentElement.clientWidth;
      const unit = Math.min(1, width / 1920);
      document.documentElement.style.setProperty("--u", unit.toFixed(5));
    };

    apply();
    window.addEventListener("resize", apply);
    window.addEventListener("orientationchange", apply);

    const observer = new ResizeObserver(apply);
    observer.observe(document.documentElement);

    return () => {
      window.removeEventListener("resize", apply);
      window.removeEventListener("orientationchange", apply);
      observer.disconnect();
    };
  }, []);
}
