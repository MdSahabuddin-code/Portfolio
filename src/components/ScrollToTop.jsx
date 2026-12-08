import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Resets viewport scroll to the very top whenever route location changes,
 * including across async lazy-loaded chunks and focused footer/nav links,
 * so clicking any page always starts from the beginning.
 */
function ScrollToTop() {
  const { pathname, search, hash, key } = useLocation();

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "auto" });
        return;
      }
    }

    // Release active focus on offscreen nav/footer links so the browser
    // does not pull scroll position back down after lazy route swaps.
    if (
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body &&
      document.activeElement.tagName === "A"
    ) {
      document.activeElement.blur();
    }

    const resetScroll = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;

      const adminMain = document.querySelector(".admin-main");
      if (adminMain) {
        adminMain.scrollTop = 0;
      }
    };

    resetScroll();

    let userInteracted = false;
    const cancelGuard = () => {
      userInteracted = true;
    };

    window.addEventListener("wheel", cancelGuard, { passive: true, once: true });
    window.addEventListener("touchstart", cancelGuard, { passive: true, once: true });

    const raf1 = requestAnimationFrame(() => {
      if (!userInteracted) resetScroll();
    });

    // Guard against async lazy-chunk mount restoring old footer/body scroll.
    const observer = new MutationObserver(() => {
      if (!userInteracted) resetScroll();
    });

    const root = document.getElementById("root") || document.body;
    observer.observe(root, { childList: true, subtree: true });

    const guardTimer = setTimeout(() => {
      observer.disconnect();
    }, 1200);

    return () => {
      cancelAnimationFrame(raf1);
      clearTimeout(guardTimer);
      observer.disconnect();
      window.removeEventListener("wheel", cancelGuard);
      window.removeEventListener("touchstart", cancelGuard);
    };
  }, [pathname, search, hash, key]);

  return null;
}

export default ScrollToTop;
