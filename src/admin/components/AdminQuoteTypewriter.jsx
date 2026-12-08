import { useEffect, useRef, useState } from "react";

import techQuotes from "../data/techQuotes";

const TYPING_SPEED_MS = 32;
const DELETING_SPEED_MS = 16;
const HOLD_AFTER_TYPE_MS = 3200;
const HOLD_AFTER_DELETE_MS = 400;

// Deterministic shuffle so the very first quote shown on each page load
// differs from the previous one, while still looping endlessly afterwards.
function pickStartIndex(total) {
  return Math.floor(Math.random() * total);
}

/**
 * Animated, typewriter-style rotating quote panel. Cycles endlessly through
 * a local library of positive quotes from well-known technology leaders,
 * typing the quote text out letter-by-letter, holding briefly, then erasing
 * it before animating in the author credit for the next quote.
 */
function AdminQuoteTypewriter() {
  const quotes = techQuotes;
  const [quoteIndex, setQuoteIndex] = useState(() => pickStartIndex(quotes.length));
  const [displayedText, setDisplayedText] = useState("");
  const [phase, setPhase] = useState("typing"); // typing | holding | deleting
  const timeoutRef = useRef(null);

  useEffect(() => {
    const currentQuote = quotes[quoteIndex].text;

    if (phase === "typing") {
      if (displayedText.length < currentQuote.length) {
        timeoutRef.current = setTimeout(() => {
          setDisplayedText(currentQuote.slice(0, displayedText.length + 1));
        }, TYPING_SPEED_MS);
      } else {
        timeoutRef.current = setTimeout(() => setPhase("holding"), HOLD_AFTER_TYPE_MS);
      }
    } else if (phase === "holding") {
      timeoutRef.current = setTimeout(() => setPhase("deleting"), 10);
    } else if (phase === "deleting") {
      if (displayedText.length > 0) {
        timeoutRef.current = setTimeout(() => {
          setDisplayedText(currentQuote.slice(0, displayedText.length - 1));
        }, DELETING_SPEED_MS);
      } else {
        timeoutRef.current = setTimeout(() => {
          setQuoteIndex((previous) => (previous + 1) % quotes.length);
          setPhase("typing");
        }, HOLD_AFTER_DELETE_MS);
      }
    }

    return () => clearTimeout(timeoutRef.current);
  }, [displayedText, phase, quoteIndex, quotes]);

  const currentQuote = quotes[quoteIndex];
  const isDeleting = phase === "deleting";

  return (
    <figure className="admin-login-quote" aria-live="polite">
      <span className="admin-login-quote-mark" aria-hidden="true">
        &ldquo;
      </span>

      <blockquote className="admin-login-quote-text">
        {displayedText}
        <span
          className={`admin-login-quote-caret${isDeleting ? " admin-login-quote-caret--deleting" : ""}`}
          aria-hidden="true"
        />
      </blockquote>

      <figcaption className="admin-login-quote-author">
        <span className="admin-login-quote-author-name">— {currentQuote.author}</span>
        <span className="admin-login-quote-author-role">{currentQuote.role}</span>
      </figcaption>
    </figure>
  );
}

export default AdminQuoteTypewriter;
