import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { Eyebrow } from "../components/features/Eyebrow";
import { PortfolioGallery } from "../components/portfolio/PortfolioGallery";
import CTASection from "../components/CTASection/CTASection";
import { softRevealVariants } from "../components/animation/animationVariants";
import { SEO } from "../components/features/SEO";
import { seo } from "../data/seo";

import "./PortfolioPage.css";

export function PortfolioPage() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const shouldAnimate = !useReducedMotion();

  useEffect(() => {
    function updateVisibility() {
      setShowBackToTop(window.scrollY > 500);
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  return (
    <>
      <SEO data={seo.portfolio} />
      <main id="main-content" tabIndex={-1}>
          <div className="page-main site-container site-container--wide">
              <motion.section
                  className="page-heading"
                  variants={softRevealVariants}
                  initial={shouldAnimate ? "hidden" : false}
                  animate={shouldAnimate ? "visible" : undefined}
              >
                  <Eyebrow>Utvalda arbeten</Eyebrow>
                  <h1>Portfolio</h1>
                  <p>En samling uttryck, människor och fina samarbeten.</p>
              </motion.section>
              <a
                className="skip-link"
                href="#portfolio-contact-cta"
                onClick={(event) => {
                  event.preventDefault();
                  const target = document.querySelector<HTMLElement>(
                    "#portfolio-contact-cta .button--cta",
                  );
                  target?.focus();
                  target?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                Hoppa till kontaktknappen
              </a>
              <PortfolioGallery onLightboxChange={setIsLightboxOpen} />
          </div>
          <div id="portfolio-contact-cta">
            <CTASection
                  title="Gillar du vad du ser?"
                  description="Låt oss prata om dina önskemål och hur vi kan skapa din look."
                  buttonText="Hör av dig"
                  buttonHref="/kontakt/"
                  />
          </div>
      </main>
      {showBackToTop && !isLightboxOpen && (
        <button
          className="portfolio-back-to-top"
          type="button"
          aria-label="Till sidans början"
          title="Till sidans början"
          onClick={() => {
            const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth";
            window.scrollTo({ top: 0, behavior });
          }}
        >
          <ArrowUp size={21} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
