import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import { CLIENT_CATEGORIES, CLIENT_STORIES } from "../../services/clientShelfData";
import "../../styles/client-shelf.css";

const BLOB_DELAYS = [0, 120, 220, 300, 360, 420, 180];
const CATEGORY_FIRST = {
  all: 0,
  web: CLIENT_STORIES.findIndex((item) => item.category === "web"),
  app: CLIENT_STORIES.findIndex((item) => item.category === "app"),
  software: CLIENT_STORIES.findIndex((item) => item.category === "software"),
};
const PERSPECTIVE = 2200;

const mod = (n, m) => ((n % m) + m) % m;
const smoothstep = (x) => x * x * (3 - 2 * x);

function ClientShelfSection() {
  const sectionRef = useRef(null);
  const shelfRef = useRef(null);
  const stageRef = useRef(null);
  const playTagRef = useRef(null);
  const capTitleRef = useRef(null);
  const capSubRef = useRef(null);
  const capYearRef = useRef(null);
  const tabIndRef = useRef(null);
  const tabBtnsRef = useRef([]);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const cursorRef = useRef(null);

  // Portal overlay refs (mounted into document.body)
  const detailRef = useRef(null);
  const detailCloseRef = useRef(null);
  const detailTopbarRef = useRef(null);
  const detailSubRef = useRef(null);
  const detailTitleRef = useRef(null);
  const detailMetaRef = useRef(null);
  const detailSynRef = useRef(null);
  const detailCreditRef = useRef(null);
  const detailWatchRef = useRef(null);
  const detailRiseRefs = useRef([]);
  const posterImgRef = useRef(null);
  const blobRefs = useRef([]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const shelfEl = shelfRef.current;
    const stageEl = stageRef.current;
    const playTag = playTagRef.current;
    const capTitle = capTitleRef.current;
    const capSub = capSubRef.current;
    const capYear = capYearRef.current;
    const tabInd = tabIndRef.current;
    const tabBtns = tabBtnsRef.current.filter(Boolean);
    const prevBtn = prevBtnRef.current;
    const nextBtn = nextBtnRef.current;
    const cursorEl = cursorRef.current;

    const detailEl = detailRef.current;
    const detailClose = detailCloseRef.current;
    const detailTopbar = detailTopbarRef.current;
    const detailSub = detailSubRef.current;
    const detailTitle = detailTitleRef.current;
    const detailMeta = detailMetaRef.current;
    const detailSyn = detailSynRef.current;
    const detailCredit = detailCreditRef.current;
    const detailRises = detailRiseRefs.current.filter(Boolean);
    const posterImg = posterImgRef.current;
    const blobs = blobRefs.current.filter(Boolean);

    if (
      !sectionEl ||
      !shelfEl ||
      !stageEl ||
      !playTag ||
      !capTitle ||
      !capSub ||
      !capYear ||
      !tabInd ||
      !detailEl ||
      !posterImg
    ) {
      return undefined;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isReduced = () => reduceMotion.matches;

    let W = sectionEl.clientWidth || window.innerWidth;
    let VH = sectionEl.clientHeight || window.innerHeight;
    let H = 0;
    let ws = 0;
    let d = 0;
    let gap = 0;

    const probe = document.createElement("div");
    probe.style.cssText =
      "position:absolute;visibility:hidden;pointer-events:none;height:var(--cs-H);";
    sectionEl.appendChild(probe);

    const N = CLIENT_STORIES.length;
    const TOTAL = N * 3;
    const tapes = [];
    stageEl.innerHTML = "";

    // State (starts centered on index 3: MetroMart Supply — Custom Software)
    let s = 3 + N;
    let T = s;
    let hover = -1;
    let active = -1;
    let activeCategoryOverride = null;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let cx = mx;
    let cy = my;
    let tiltX = 0;
    let tiltY = 0;
    let onCover = false;
    let overBtn = false;
    let pointerInside = false;
    let isOpen = false;
    let isClosing = false;
    let rafId = null;

    let dragging = false;
    let moved = false;
    let suppressClick = false;
    let dragStartX = 0;
    let dragStartT = 0;
    let wheelTimer = null;

    let detailAnims = [];
    let inkRaf = null;
    const blobRadii = blobs.map(() => 0);

    function relIndex(v, pos) {
      let r = mod(v - pos, TOTAL);
      if (r > TOTAL / 2) r -= TOTAL;
      return r;
    }

    function B(r) {
      if (Math.abs(r) < 1) return (r + Math.sin(Math.PI * r) / Math.PI) / 2;
      return r > 0 ? 0.5 : -0.5;
    }

    function F(r) {
      return r * (ws + gap) + (d - ws + 2.2 * gap) * B(r);
    }

    function updateTabIndicator() {
      if (active < 0) return;
      const targetTab =
        activeCategoryOverride || CLIENT_STORIES[active].category;
      let activeBtn = null;

      tabBtns.forEach((btn) => {
        const match = btn.dataset.category === targetTab;
        btn.classList.toggle("active", match);
        if (match) activeBtn = btn;
      });

      if (activeBtn) {
        tabInd.style.width = `${activeBtn.offsetWidth}px`;
        tabInd.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
      }
    }

    function measure() {
      W = sectionEl.clientWidth || window.innerWidth;
      VH = sectionEl.clientHeight || window.innerHeight;
      H = probe.getBoundingClientRect().height || Math.min(VH * 0.44, W * 0.28);
      ws = H * (188 / 1089);
      d = H * (375 / 675);
      gap = H * 0.026;
      stageEl.style.setProperty("--cs-ws", `${ws}px`);
      stageEl.style.setProperty("--cs-d", `${d}px`);
      updateTabIndicator();
    }

    function swapLine(container, text, dir, immediate) {
      if (immediate || isReduced()) {
        container.innerHTML = "";
        const span = document.createElement("span");
        span.textContent = text;
        container.appendChild(span);
        return;
      }

      const existing = [...container.children].filter(
        (el) => !el.dataset.leaving
      );
      const next = document.createElement("span");
      next.textContent = text;
      container.appendChild(next);

      const opts = {
        duration: 650,
        easing: "cubic-bezier(.2,.8,.2,1)",
        fill: "both",
      };

      next.animate(
        [
          { transform: `translateY(${dir * 105}%)` },
          { transform: "translateY(0%)" },
        ],
        opts
      );

      existing.forEach((old) => {
        old.dataset.leaving = "1";
        const curTransform = getComputedStyle(old).transform;
        const from =
          curTransform && curTransform !== "none"
            ? curTransform
            : "translateY(0%)";
        const anim = old.animate(
          [
            { transform: from },
            { transform: `translateY(${-dir * 105}%)` },
          ],
          opts
        );
        anim.onfinish = () => old.remove();
      });
    }

    function setActive(idx, dir = 1, immediate = false) {
      if (idx === active) return;
      active = idx;
      const story = CLIENT_STORIES[idx];
      swapLine(capTitle, story.client, dir, immediate);
      swapLine(capSub, `${story.categoryLabel} · ${story.reviewer}`, dir, immediate);
      swapLine(capYear, story.deliverable, dir, immediate);
      updateTabIndicator();
    }

    function getProjectedCoverRect() {
      const shelfRect = shelfEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const zTotal = 0.2 * H + (ws / 2 - 0.5);
      const pScale = PERSPECTIVE / (PERSPECTIVE - zTotal);
      const pw = d * pScale;
      const ph = H * pScale;
      const pcx = shelfRect.left + shelfRect.width / 2;
      const pcy = shelfRect.top + shelfRect.height / 2 - 0.025 * H * pScale;

      return {
        top: Math.max(0, pcy - ph / 2),
        left: Math.max(0, pcx - pw / 2),
        right: Math.max(0, vw - (pcx + pw / 2)),
        bottom: Math.max(0, vh - (pcy + ph / 2)),
        cx: pcx,
        cy: pcy,
      };
    }

    function openDetail() {
      if (isOpen || isClosing || active < 0) return;
      isOpen = true;
      T = Math.round(T);

      const story = CLIENT_STORIES[active];
      detailSub.textContent = story.categoryLabel;
      detailTitle.textContent = story.client;
      detailMeta.textContent = `DELIVERABLE: ${story.deliverable}`;
      detailSyn.textContent = `“${story.message}”`;
      detailCredit.textContent = `${story.reviewer} — ${story.credit}`;

      posterImg.setAttribute("href", story.coverSrc);
      posterImg.setAttribute("x", "0");
      posterImg.setAttribute("y", "0");
      posterImg.setAttribute("width", "375");
      posterImg.setAttribute("height", "675");

      blobs.forEach((b, i) => {
        blobRadii[i] = 0;
        b.setAttribute("r", "0");
      });
      cancelAnimationFrame(inkRaf);

      const rect = getProjectedCoverRect();
      detailEl.scrollTop = 0;
      detailEl.style.visibility = "visible";
      detailEl.style.opacity = "1";
      detailEl.style.pointerEvents = "auto";
      detailEl.style.transformOrigin = `${rect.cx}px ${rect.cy}px`;

      const reduced = isReduced();
      detailAnims.forEach((a) => a.cancel());
      detailAnims = [];

      [detailClose, detailTopbar].forEach((el) => {
        if (el) el.style.opacity = "1";
      });

      detailAnims.push(
        detailEl.animate(
          [
            {
              clipPath: `inset(${rect.top}px ${rect.right}px ${rect.bottom}px ${rect.left}px round 2px)`,
              transform: "rotate(-4.5deg)",
            },
            {
              clipPath: "inset(0px 0px 0px 0px round 0px)",
              transform: "rotate(0deg)",
            },
          ],
          {
            duration: reduced ? 1 : 950,
            easing: "cubic-bezier(.76,0,.18,1)",
            fill: "both",
          }
        )
      );

      detailRises.forEach((el, idx) => {
        detailAnims.push(
          el.animate(
            [
              { transform: "translateY(110%)" },
              { transform: "translateY(0%)" },
            ],
            {
              duration: reduced ? 1 : 820,
              delay: reduced ? 0 : 520 + idx * 70,
              easing: "cubic-bezier(.2,.8,.2,1)",
              fill: "both",
            }
          )
        );
      });

      const inkStart = performance.now() + (reduced ? -5000 : 460);
      function tickInk(now) {
        const elapsed = now - inkStart;
        blobs.forEach((b, idx) => {
          const t = elapsed - BLOB_DELAYS[idx];
          const p = Math.max(0, Math.min(1, t / 1200));
          const ease = 1 - Math.pow(1 - p, 3);
          const r = ease * 580;
          blobRadii[idx] = r;
          b.setAttribute("r", r.toFixed(1));
        });
        if (elapsed < 2300 && isOpen && !isClosing) {
          inkRaf = requestAnimationFrame(tickInk);
        }
      }
      inkRaf = requestAnimationFrame(tickInk);
    }

    function closeDetail(immediate = false) {
      if (!isOpen || isClosing) return;
      isClosing = true;
      cancelAnimationFrame(inkRaf);

      const rect = getProjectedCoverRect();
      detailEl.style.transformOrigin = `${rect.cx}px ${rect.cy}px`;

      const reduced = immediate || isReduced();
      const closeDur = reduced ? 1 : 720;

      detailRises.forEach((el) => {
        detailAnims.push(
          el.animate(
            [
              { transform: "translateY(0%)" },
              { transform: "translateY(110%)" },
            ],
            {
              duration: reduced ? 1 : 220,
              easing: "cubic-bezier(.4,0,.2,1)",
              fill: "both",
            }
          )
        );
      });

      [detailClose, detailTopbar].forEach((el) => {
        if (!el) return;
        detailAnims.push(
          el.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: reduced ? 1 : 180,
            easing: "ease-out",
            fill: "both",
          })
        );
      });

      const startRadii = [...blobRadii];
      const retractStart = performance.now();
      const retractDur = reduced ? 1 : 260;
      function tickRetract(now) {
        const p = Math.min(1, (now - retractStart) / retractDur);
        const inv = 1 - p * p;
        blobs.forEach((b, idx) => {
          const r = startRadii[idx] * inv;
          blobRadii[idx] = r;
          b.setAttribute("r", r.toFixed(1));
        });
        if (p < 1 && isClosing) {
          inkRaf = requestAnimationFrame(tickRetract);
        }
      }
      inkRaf = requestAnimationFrame(tickRetract);

      const foldAnim = detailEl.animate(
        [
          {
            clipPath: "inset(0px 0px 0px 0px round 0px)",
            transform: "rotate(0deg)",
          },
          {
            clipPath: `inset(${rect.top}px ${rect.right}px ${rect.bottom}px ${rect.left}px round 2px)`,
            transform: "rotate(-4.5deg)",
          },
        ],
        {
          duration: closeDur,
          easing: "cubic-bezier(.76,0,.18,1)",
          fill: "both",
        }
      );

      const fadeAnim = detailEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduced ? 1 : 280,
        delay: reduced ? 0 : Math.max(0, closeDur - 280),
        easing: "ease-out",
        fill: "both",
      });

      detailAnims.push(foldAnim, fadeAnim);

      foldAnim.onfinish = () => {
        detailEl.style.visibility = "hidden";
        detailEl.style.pointerEvents = "none";
        detailAnims.forEach((a) => a.cancel());
        detailAnims = [];
        isOpen = false;
        isClosing = false;
      };
    }

    // Build 27 3D book volumes (3 seamless loops of 9 client volumes)
    for (let copy = 0; copy < 3; copy++) {
      for (let i = 0; i < N; i++) {
        const v = copy * N + i;
        const story = CLIENT_STORIES[i];

        const el = document.createElement("div");
        el.className = "cs-tape";

        const sp = document.createElement("div");
        sp.className = "cs-face cs-sp";
        sp.style.backgroundImage = `url("${story.spineSrc}")`;
        sp.style.backgroundSize = "100% 100%";

        const cv = document.createElement("div");
        cv.className = "cs-face cs-cv";
        cv.style.backgroundImage = `url("${story.coverSrc}")`;
        cv.style.backgroundSize = "100% 100%";

        el.append(sp, cv);
        stageEl.appendChild(el);

        const tape = { v, i, el, sp, cv, lift: 0, r: 0 };
        tapes.push(tape);

        el.addEventListener("pointerenter", () => {
          hover = v;
        });
        el.addEventListener("pointerleave", () => {
          if (hover === v) hover = -1;
        });
        el.addEventListener("click", () => {
          if (suppressClick || isOpen) return;
          activeCategoryOverride = null;
          const r = relIndex(v, s);
          if (Math.abs(r) < 0.5) {
            openDetail();
          } else {
            T = Math.round(T + r);
          }
        });
      }
    }

    function jumpToStory(targetIdx) {
      const cur = mod(Math.round(T), N);
      let diff = targetIdx - cur;
      if (diff > N / 2) diff -= N;
      if (diff < -N / 2) diff += N;
      T = Math.round(T) + diff;
    }

    const handleTabClicks = tabBtns.map((btn) => {
      const listener = () => {
        if (isOpen) return;
        const cat = btn.dataset.category;
        activeCategoryOverride = cat === "all" ? "all" : null;
        if (cat === "all") {
          jumpToStory(CATEGORY_FIRST.all);
          updateTabIndicator();
          return;
        }
        const curStory = CLIENT_STORIES[mod(Math.round(T), N)];
        if (curStory && curStory.category === cat) {
          // Cycle to next story inside this category
          const matchingIndices = CLIENT_STORIES.map((item, index) =>
            item.category === cat ? index : -1
          ).filter((idx) => idx !== -1);
          const pos = matchingIndices.indexOf(
            mod(Math.round(T), N)
          );
          const nextIdx =
            matchingIndices[(pos + 1) % matchingIndices.length];
          jumpToStory(nextIdx);
        } else {
          jumpToStory(CATEGORY_FIRST[cat] ?? 0);
        }
      };
      btn.addEventListener("click", listener);
      return { btn, listener };
    });

    const onPrev = () => {
      if (isOpen) return;
      activeCategoryOverride = null;
      T = Math.round(T) - 1;
    };
    const onNext = () => {
      if (isOpen) return;
      activeCategoryOverride = null;
      T = Math.round(T) + 1;
    };
    const onOpenClick = () => {
      if (!isOpen) openDetail();
    };
    const onCloseClick = () => closeDetail();

    prevBtn?.addEventListener("click", onPrev);
    nextBtn?.addEventListener("click", onNext);
    playTag.addEventListener("click", onOpenClick);
    detailClose?.addEventListener("click", onCloseClick);

    const onKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        closeDetail();
        return;
      }
      if (isOpen) return;
      if (!sectionEl.contains(document.activeElement) && !pointerInside) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Only capture horizontal trackpad swipe inside shelf so normal page vertical scrolling stays free
    const onShelfWheel = (e) => {
      if (isOpen) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        activeCategoryOverride = null;
        T += (e.deltaX / (ws + gap)) * 0.5;
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => {
          if (!dragging) T = Math.round(T);
        }, 160);
      }
    };
    shelfEl.addEventListener("wheel", onShelfWheel, { passive: false });

    const onShelfPointerDown = (e) => {
      if (isOpen || e.button !== 0) return;
      dragging = true;
      moved = false;
      dragStartX = e.clientX;
      dragStartT = T;
    };
    shelfEl.addEventListener("pointerdown", onShelfPointerDown);

    const onPointerMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      overBtn = Boolean(
        e.target && e.target.closest && e.target.closest("button, a")
      );

      if (dragging) {
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 5) moved = true;
        if (moved) {
          activeCategoryOverride = null;
          T = dragStartT - dx / (ws + gap);
        }
      }
    };
    window.addEventListener("pointermove", onPointerMove);

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        T = Math.round(T);
        suppressClick = true;
        setTimeout(() => {
          suppressClick = false;
        }, 40);
      }
    };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    const onEnterSection = () => {
      pointerInside = true;
    };
    const onLeaveSection = () => {
      pointerInside = false;
    };
    sectionEl.addEventListener("pointerenter", onEnterSection);
    sectionEl.addEventListener("pointerleave", onLeaveSection);

    let lastTime = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const reduced = isReduced();

      if (reduced) {
        s = T;
      } else {
        const k = dragging ? 18 : 5.2;
        s += (T - s) * (1 - Math.exp(-k * dt));
        if (Math.abs(T - s) < 1e-4) s = T;
      }

      if (Math.abs(s) > TOTAL * 4) {
        const shift = Math.trunc(s / TOTAL) * TOTAL;
        s -= shift;
        T -= shift;
      }

      const curStoryIdx = mod(Math.round(s), N);
      if (curStoryIdx !== active) {
        const dir = T - s >= 0 ? 1 : -1;
        setActive(curStoryIdx, dir, active === -1);
      }

      const shelfRect = shelfEl.getBoundingClientRect();
      const shelfCx = shelfRect.left + shelfRect.width / 2;
      const shelfCy = shelfRect.top + shelfRect.height / 2;

      onCover =
        !isOpen &&
        pointerInside &&
        Math.abs(T - s) < 0.3 &&
        Math.abs(mx - shelfCx) < 0.55 * d &&
        Math.abs(my - shelfCy) < 0.55 * H;

      const targetTiltY = isOpen
        ? 0
        : onCover
          ? ((mx - shelfCx) / (0.55 * d)) * 9
          : pointerInside
            ? ((mx - shelfCx) / Math.max(1, W)) * 5
            : 0;
      const targetTiltX = isOpen
        ? 0
        : onCover
          ? -((my - shelfCy) / Math.max(1, H / 2)) * 6
          : 0;

      const tiltAlpha = reduced ? 1 : 1 - Math.exp(-7 * dt);
      tiltX += (targetTiltX - tiltX) * tiltAlpha;
      tiltY += (targetTiltY - tiltY) * tiltAlpha;

      const cullLimit = Math.min(W * 0.44, Math.max(W * 0.36, H * 2.05)) + d;
      const liftAlpha = reduced ? 1 : 1 - Math.exp(-12 * dt);
      let hoverIsSpine = false;

      for (let idx = 0; idx < TOTAL; idx++) {
        const t = tapes[idx];
        const r = relIndex(t.v, s);
        t.r = r;
        const x = F(r);

        if (Math.abs(x) > cullLimit) {
          t.el.style.visibility = "hidden";
          continue;
        }
        t.el.style.visibility = "visible";

        const isHoveredSpine =
          !isOpen && hover === t.v && Math.abs(r) > 0.5;
        if (isHoveredSpine) hoverIsSpine = true;

        const liftTarget = isHoveredSpine ? 1 : 0;
        t.lift += (liftTarget - t.lift) * liftAlpha;

        const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const ry = -90 * o + tiltY * o;
        const rx = tiltX * o;
        const rz = -4.5 * o;
        const tz = o * 0.2 * H;
        const ty = -o * 0.025 * H - t.lift * 0.045 * H;

        t.el.style.transform =
          `translate3d(${x.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) ` +
          `rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        t.el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));

        t.sp.style.setProperty("--shade", (o * 0.55).toFixed(3));
        t.cv.style.setProperty("--shade", ((1 - o) * 0.5).toFixed(3));
        t.cv.style.setProperty("--o", o.toFixed(3));
        t.cv.style.visibility = o > 0.01 ? "visible" : "hidden";
      }

      const playScale = isOpen
        ? 0
        : smoothstep(Math.max(0, 1 - Math.abs(T - s) * 3));
      playTag.style.transform = `scale(${playScale.toFixed(3)})`;
      playTag.style.pointerEvents = playScale > 0.5 ? "auto" : "none";

      if (cursorEl) {
        const curAlpha = reduced ? 1 : 1 - Math.exp(-16 * dt);
        cx += (mx - cx) * curAlpha;
        cy += (my - cy) * curAlpha;
        cursorEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        cursorEl.classList.toggle("cs-cursor-active", pointerInside || isOpen);
        cursorEl.classList.toggle("open", onCover && !overBtn);
        cursorEl.classList.toggle("btn", overBtn && !onCover);
        cursorEl.classList.toggle(
          "spine",
          !onCover && !overBtn && hoverIsSpine
        );
      }

      rafId = requestAnimationFrame(frame);
    }

    measure();
    setActive(3, 1, true);
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateTabIndicator);
    }
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(inkRaf);
      clearTimeout(wheelTimer);
      detailAnims.forEach((a) => a.cancel());
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      shelfEl.removeEventListener("wheel", onShelfWheel);
      shelfEl.removeEventListener("pointerdown", onShelfPointerDown);
      sectionEl.removeEventListener("pointerenter", onEnterSection);
      sectionEl.removeEventListener("pointerleave", onLeaveSection);
      prevBtn?.removeEventListener("click", onPrev);
      nextBtn?.removeEventListener("click", onNext);
      playTag.removeEventListener("click", onOpenClick);
      detailClose?.removeEventListener("click", onCloseClick);
      handleTabClicks.forEach(({ btn, listener }) =>
        btn.removeEventListener("click", listener)
      );
      probe.remove();
      stageEl.innerHTML = "";
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="cs-section"
      aria-label="Client Testimonials & Custom Product Book Archive"
    >
      {/* Top editorial header */}
      <header className="cs-topbar">
        <span className="cs-box cs-lbl cs-top-back">CLIENT FEEDBACK</span>

        <div className="cs-logo" aria-label="S-DevWorks Client Chronicles">
          <span className="cs-logo-sc">Client Chronicles</span>
          <span className="cs-logo-en">S-DEVWORKS REVIEWS</span>
        </div>

        <div className="cs-lbl cs-top-career">
          SERVICES &amp; CUSTOM PRODUCTS
        </div>
      </header>

      {/* Service / Custom Product category filter tabs */}
      <nav className="cs-tabs" aria-label="Service and Product Categories">
        <div ref={tabIndRef} className="cs-tab-ind" aria-hidden="true" />
        {CLIENT_CATEGORIES.map((category, index) => (
          <button
            key={category.id}
            ref={(el) => {
              tabBtnsRef.current[index] = el;
            }}
            type="button"
            className="cs-tab cs-lbl"
            data-category={category.id}
          >
            {category.label}
          </button>
        ))}
      </nav>

      {/* 3D Book Shelf */}
      <div
        ref={shelfRef}
        className="cs-shelf"
        aria-label="3D Client Stories Shelf"
      >
        <div ref={stageRef} className="cs-stage" />
      </div>

      {/* Prev / Next arrows */}
      <button
        ref={prevBtnRef}
        type="button"
        className="cs-arrow cs-prev"
        aria-label="Previous client book"
      >
        <svg
          width="18"
          height="10"
          viewBox="0 0 18 10"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 1L1 5L5 9M1 5H17"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="square"
          />
        </svg>
      </button>
      <button
        ref={nextBtnRef}
        type="button"
        className="cs-arrow cs-next"
        aria-label="Next client book"
      >
        <svg
          width="18"
          height="10"
          viewBox="0 0 18 10"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M13 1L17 5L13 9M17 5H1"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="square"
          />
        </svg>
      </button>

      {/* Caption + integrated Open Review button */}
      <div className="cs-caption" aria-live="polite">
        <div ref={capTitleRef} className="cs-cap-line cs-cap-title" />
        <div ref={capSubRef} className="cs-cap-line cs-cap-sub cs-lbl" />
        <div ref={capYearRef} className="cs-cap-line cs-cap-year" />
        <button
          ref={playTagRef}
          type="button"
          className="cs-play-tag cs-lbl"
          aria-label="Open client message"
        >
          <svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true">
            <polygon points="0,0.5 8,4.5 0,8.5" fill="currentColor" />
          </svg>
          <span>Read Note</span>
        </button>
      </div>

      {/* Subtle paper grain overlay inside this section */}
      <div className="cs-grain" aria-hidden="true" />

      {/* Detail Sheet Dialog & Custom Cursor mounted at document.body */}
      {createPortal(
        <>
          <div
            ref={detailRef}
            className="cs-detail"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cs-detail-title"
          >
            <button
              ref={detailCloseRef}
              type="button"
              className="cs-box cs-lbl cs-detail-close"
            >
              Close
            </button>

            <div ref={detailTopbarRef} className="cs-detail-topbar">
              <div className="cs-logo" aria-hidden="true">
                <span className="cs-logo-sc">Client Chronicles</span>
                <span className="cs-logo-en">S-DEVWORKS REVIEWS</span>
              </div>
            </div>

            <div className="cs-detail-info">
              <div className="cs-d-mask">
                <div
                  ref={(el) => {
                    detailRiseRefs.current[0] = el;
                    detailSubRef.current = el;
                  }}
                  className="cs-d-rise cs-d-sub cs-lbl"
                />
              </div>
              <div className="cs-d-mask">
                <h2
                  id="cs-detail-title"
                  ref={(el) => {
                    detailRiseRefs.current[1] = el;
                    detailTitleRef.current = el;
                  }}
                  className="cs-d-rise cs-d-title"
                />
              </div>
              <div className="cs-d-mask">
                <div
                  ref={(el) => {
                    detailRiseRefs.current[2] = el;
                    detailMetaRef.current = el;
                  }}
                  className="cs-d-rise cs-d-meta cs-lbl"
                />
              </div>
              <div className="cs-d-mask">
                <p
                  ref={(el) => {
                    detailRiseRefs.current[3] = el;
                    detailSynRef.current = el;
                  }}
                  className="cs-d-rise cs-d-synopsis"
                />
              </div>
              <div className="cs-d-mask">
                <p
                  ref={(el) => {
                    detailRiseRefs.current[4] = el;
                    detailCreditRef.current = el;
                  }}
                  className="cs-d-rise cs-d-credit"
                />
              </div>
              <div className="cs-d-mask">
                <div
                  ref={(el) => {
                    detailRiseRefs.current[5] = el;
                    detailWatchRef.current = el;
                  }}
                  className="cs-d-rise"
                >
                  <Link
                    to="/contact"
                    className="cs-d-watch cs-lbl"
                    onClick={() => closeDetail(true)}
                  >
                    Start a Similar Project
                  </Link>
                </div>
              </div>
            </div>

            <div className="cs-detail-poster">
              <svg
                className="cs-poster-svg"
                viewBox="0 0 375 675"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="cs-poster-clip">
                    <rect x="0" y="0" width="375" height="675" rx="4" />
                  </clipPath>
                  <filter
                    id="cs-ink-filter"
                    x="-40%"
                    y="-40%"
                    width="180%"
                    height="180%"
                  >
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.013"
                      numOctaves="3"
                      seed="7"
                      result="noise"
                    />
                    <feDisplacementMap
                      in="SourceGraphic"
                      in2="noise"
                      scale="95"
                      xChannelSelector="R"
                      yChannelSelector="G"
                    />
                  </filter>
                  <mask
                    id="cs-ink-mask"
                    maskUnits="userSpaceOnUse"
                    x="-150"
                    y="-150"
                    width="675"
                    height="975"
                  >
                    <g filter="url(#cs-ink-filter)">
                      {[
                        [118, 248],
                        [268, 450],
                        [196, 90],
                        [72, 570],
                        [315, 188],
                        [206, 645],
                        [182, 352],
                      ].map(([cxVal, cyVal], idx) => (
                        <circle
                          key={`${cxVal}-${cyVal}`}
                          ref={(el) => {
                            blobRefs.current[idx] = el;
                          }}
                          className="cs-blob"
                          cx={cxVal}
                          cy={cyVal}
                          r="0"
                          fill="#fff"
                        />
                      ))}
                    </g>
                  </mask>
                </defs>
                <g mask="url(#cs-ink-mask)">
                  <g clipPath="url(#cs-poster-clip)">
                    <image
                      ref={posterImgRef}
                      id="cs-poster-img"
                      preserveAspectRatio="none"
                    />
                  </g>
                </g>
              </svg>
            </div>
          </div>

          <div ref={cursorRef} className="cs-cursor" aria-hidden="true">
            <div className="cs-cursor-ring" />
            <div className="cs-cursor-dot" />
            <div className="cs-cursor-label">
              READ
              <br />
              NOTE
            </div>
          </div>
        </>,
        document.body
      )}
    </section>
  );
}

export default ClientShelfSection;
