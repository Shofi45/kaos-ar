import { useEffect, useRef } from "react";
import Navbar from "../site/Navbar";
import Footer from "../site/Footer";
import "../styles/pages.css";

export default function Page({ title, lead, children, className = "" }) {
  const mainRef = useRef(null);

  useEffect(() => {
    const main = mainRef.current;
    if (
      !main ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const scrollContainer = main.parentElement;
    let previousScrollTop = scrollContainer?.scrollTop || 0;
    let scrollDirection = "down";
    const onScroll = () => {
      const currentScrollTop = scrollContainer?.scrollTop || 0;
      if (currentScrollTop !== previousScrollTop) {
        scrollDirection = currentScrollTop < previousScrollTop ? "up" : "down";
        previousScrollTop = currentScrollTop;
      }
    };
    scrollContainer?.addEventListener("scroll", onScroll, { passive: true });

    const revealTokens = new WeakMap();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target;
          const token = (revealTokens.get(element) || 0) + 1;
          revealTokens.set(element, token);
          if (!entry.isIntersecting) {
            element.classList.remove("scroll-reveal-visible");
            return;
          }

          element.classList.toggle(
            "scroll-reveal-from-top",
            scrollDirection === "up",
          );
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              if (revealTokens.get(element) === token && element.isConnected) {
                element.classList.add("scroll-reveal-visible");
              }
            });
          });
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" },
    );

    const observeSections = () => {
      Array.from(main.children).forEach((element, index) => {
        const revealable =
          element.tagName === "SECTION" ||
          element.classList.contains("pg-head");
        if (!revealable || element.classList.contains("scroll-reveal")) return;
        element.classList.add("scroll-reveal");
        element.style.setProperty(
          "--reveal-delay",
          `${Math.min(index, 4) * 55}ms`,
        );
        observer.observe(element);
      });
    };

    observeSections();
    const mutationObserver = new MutationObserver(observeSections);
    mutationObserver.observe(main, { childList: true });

    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
      scrollContainer?.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div style={{ height: "100%", overflowY: "auto" }}>
      <Navbar />
      <main className={["pg", className].filter(Boolean).join(" ")} ref={mainRef}>
        {title && (
          <header className="pg-head">
            <h1>{title}</h1>
            {lead && <p>{lead}</p>}
          </header>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
}
