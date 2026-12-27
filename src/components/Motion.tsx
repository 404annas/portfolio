"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/** Smooth scrolling, section reveals and the stacking project cards. */
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Touch screens scroll natively. Text there is pinned by the browser and only fades,
      // because moving it from script against the scroll makes it shake.
      const touch = matchMedia("(pointer: coarse)").matches;
      document.documentElement.toggleAttribute("data-pin", touch);
      const lenis = new Lenis({
        anchors: true, lerp: 0.12,
        // A long message scrolls inside its box; otherwise the page keeps gliding.
        prevent: (node) => node.tagName === "TEXTAREA" && node.scrollHeight > node.clientHeight + 1,
      });
      const ready = () => { lenis.start(); ScrollTrigger.refresh(); };
      if (!("ready" in document.documentElement.dataset)) lenis.stop();
      window.addEventListener("site-ready", ready);
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, { y: 48, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
      // Each skill glides at one constant speed, slower than the page, so it never seems to catch or
      // let go. Only its opacity eases in and out. Positions follow the section's center, so text
      // length never matters, and one skill appears as the last one leaves.
      const vh = (n: number) => () => innerHeight * n;
      // On tall screens the text sits under the object, so it travels less and stays clear of it.
      const glide = () => innerHeight * (innerWidth <= innerHeight ? 0.5 : innerHeight <= 520 ? 0.48 : 0.34);
      // Pinned text hangs from its bottom edge on tall screens and from its middle on wide ones.
      const rest = () => (innerWidth <= innerHeight ? -100 : -50);
      gsap.utils.toArray<HTMLElement>(".capability-text").forEach((el) => {
        if (touch) {
          gsap.timeline({
            defaults: { ease: "sine.inOut" },
            scrollTrigger: { trigger: el.parentElement, start: "center 90%", end: "center 10%", scrub: true, invalidateOnRefresh: true },
          })
            .fromTo(el, { autoAlpha: 0, y: 28, yPercent: rest }, { autoAlpha: 1, y: 0, yPercent: rest, duration: 32 })
            .to(el, { autoAlpha: 0, y: -28, duration: 32 }, 68);
          return;
        }
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el.parentElement, start: "center 108%", end: "center -8%", scrub: true, invalidateOnRefresh: true },
        })
          .fromTo(el, { y: () => -glide() }, { y: glide, duration: 100 }, 0)
          .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 38, ease: "sine.inOut" }, 0)
          .to(el, { opacity: 0, duration: 40, ease: "sine.inOut" }, 60);
      });
      gsap.to(".hero h1, .hero-foot", {
        y: touch ? 0 : vh(0.3), opacity: 0, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: touch ? "bottom 62%" : "bottom 45%", scrub: true, invalidateOnRefresh: true },
      });

      // The title flies in from the end of the tunnel, then past the viewer as the first card arrives.
      gsap.timeline({ scrollTrigger: { trigger: ".portal", start: "top 55%", end: "bottom bottom", scrub: true } })
        .fromTo(".portal-title", { scale: 0.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.33, ease: "power2.out" })
        .to(".portal-title", { scale: 1.12, duration: 0.35, ease: "none" })
        .to(".portal-title", { scale: 2.1, opacity: 0, duration: 0.32, ease: "power2.in" });

      // The rail fills as the steps pass, and each numbered block lights up when it is reached.
      gsap.fromTo(".rail span", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 62%", end: "bottom 62%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".step").forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: "top 62%", end: "max", onToggle: (t) => el.toggleAttribute("data-ahead", !t.isActive), onRefresh: (t) => el.toggleAttribute("data-ahead", !t.isActive) });
      });

      return () => {
        window.removeEventListener("site-ready", ready);
        document.documentElement.removeAttribute("data-pin");
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });

    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 700px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".project");
      cards.slice(0, -1).forEach((card, i) => {
        // Each card tips back in depth as the next one slides over it.
        gsap.to(card.firstElementChild, {
          scale: 0.9, rotateX: -9, y: -24, ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 12%", scrub: true },
        });
      });
    });

    // Buttons fill from the point where the cursor enters and drain where it leaves.
    const mark = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>(".button");
      if (!el || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointerover", mark, { passive: true });
    document.addEventListener("pointerout", mark, { passive: true });

    return () => {
      document.removeEventListener("pointerover", mark);
      document.removeEventListener("pointerout", mark);
      mm.revert();
    };
  }, []);
  return null;
}
