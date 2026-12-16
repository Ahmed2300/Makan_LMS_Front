"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { MakanLogo } from "./MakanLogo";
import { FannedHeroDeck } from "./FannedHeroDeck";
import { LUXURY_EASE } from "./ScrollReveal";

export function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [navElevated, setNavElevated] = useState(false);

  const { scrollY: globalScrollY } = useScroll();
  useMotionValueEvent(globalScrollY, "change", (latest) => {
    const next = latest > 36;
    if (next !== navElevated) {
      setNavElevated(next);
    }
  });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Architectural square grid 0.25x vertical drift
  const gridY = useTransform(scrollYProgress, [0, 1], [0, 45]);

  // Hero text & CTAs graceful recession on scroll (0 -> 0.65)
  const heroTextY = useTransform(scrollYProgress, [0, 0.65], [0, -42]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.15]);
  const heroTextScale = useTransform(scrollYProgress, [0, 0.65], [1, 0.97]);

  const elevatedPillStyle = navElevated
    ? {
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        backgroundColor: "rgba(255, 255, 255, 0.88)",
        borderColor: "rgba(232, 237, 244, 0.9)",
        boxShadow: "0 8px 28px rgba(17, 45, 78, 0.08)",
      }
    : undefined;

  return (
    <div ref={heroRef} className="relative overflow-hidden bg-[#F9F7F7]">
      {/* Soft Editorial Cloudy Sky Background */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 0%, #D8E6F5 0%, #DBE2EF 45%, #F9F7F7 100%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 42% 28% at 86% 8%, rgba(255, 255, 255, 0.72) 0%, rgba(249, 247, 247, 0.25) 55%, rgba(249, 247, 247, 0) 100%), radial-gradient(ellipse 58% 36% at 50% 24%, rgba(255, 255, 255, 0.66) 0%, rgba(249, 247, 247, 0.22) 60%, rgba(249, 247, 247, 0) 100%)",
          }}
        />
      </div>

      {/* Delicate 36px Architectural Grid with 0.25x Parallax Drift */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
        style={{
          y: prefersReduced ? 0 : gridY,
          backgroundImage:
            "linear-gradient(to right, rgba(63, 114, 175, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(63, 114, 175, 0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* SECTION 1 — FLOATING-PILL NAVBAR */}
      <motion.header
        initial={prefersReduced ? { opacity: 0 } : { y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: prefersReduced ? 0.2 : 0.55, ease: LUXURY_EASE }}
        className="sticky top-0 z-50 px-4 pt-6 pb-2 md:px-6"
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2">
          <Link
            href="#top"
            className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF]"
            aria-label="منصة مكان التعليمية"
          >
            <MakanLogo size="lg" />
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            style={elevatedPillStyle}
            className="hidden h-[48px] items-center gap-[28px] rounded-full border border-[#D5DCE6] bg-white px-[28px] shadow-[0_10px_28px_rgba(17,45,78,0.05)] transition-all duration-200 md:inline-flex"
          >
            <a
              href="#directory"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              دليل المدرسين
            </a>
            <a
              href="#games"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              الألعاب
            </a>
            <a
              href="#features"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              المساعد الذكي
            </a>
            <a
              href="#achievements"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              إنجازاتنا
            </a>
          </nav>

          <div
            style={elevatedPillStyle}
            className="inline-flex h-[48px] shrink-0 items-center rounded-full border border-[#D5DCE6] bg-white p-1 shadow-[0_8px_24px_rgba(17,45,78,0.05)] transition-all duration-200"
          >
            <Link
              href="/login"
              className="inline-flex h-[40px] items-center justify-center whitespace-nowrap px-[14px] text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF] sm:px-[18px]"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/register"
              className="inline-flex h-[40px] items-center justify-center whitespace-nowrap rounded-full bg-[#3F72AF] px-[16px] text-[14px] font-bold text-white transition-colors duration-150 hover:bg-[#112D4E] sm:px-[20px]"
            >
              إنشاء حساب
            </Link>
          </div>
        </div>
      </motion.header>

      {/* SECTION 2 — EDITORIAL HERO HEADER & LAYERED 5-CARD SHOWCASE DECK */}
      <section className="relative z-10 mx-auto w-full max-w-[1260px] px-4 pt-6 pb-0 md:px-6">
        <motion.div
          style={
            prefersReduced
              ? undefined
              : {
                  y: heroTextY,
                  opacity: heroTextOpacity,
                  scale: heroTextScale,
                }
          }
          className="mx-auto flex max-w-[880px] flex-col items-center text-center"
        >
          {/* Masked Editorial Headline Reveal */}
          <h1 className="text-[32px] font-extrabold leading-[1.28] text-[#112D4E] text-balance sm:text-[42px] lg:text-[54px] lg:leading-[1.24]">
            <span className="block overflow-hidden py-0.5">
              <motion.span
                className="block"
                initial={prefersReduced ? { opacity: 0 } : { y: "105%" }}
                animate={prefersReduced ? { opacity: 1 } : { y: "0%" }}
                transition={{
                  duration: prefersReduced ? 0.2 : 0.7,
                  delay: 0.08,
                  ease: LUXURY_EASE,
                }}
              >
                مكانك الأذكى للتعلّم
              </motion.span>
            </span>

            <span className="block overflow-hidden pb-3">
              <motion.span
                className="block"
                initial={prefersReduced ? { opacity: 0 } : { y: "105%" }}
                animate={prefersReduced ? { opacity: 1 } : { y: "0%" }}
                transition={{
                  duration: prefersReduced ? 0.2 : 0.7,
                  delay: 0.18,
                  ease: LUXURY_EASE,
                }}
              >
                والمتابعة مع{" "}
                <span className="relative inline-block">
                  نخبة المدرسين
                  <svg
                    className="pointer-events-none absolute -bottom-2.5 right-0 h-[14px] w-full"
                    viewBox="0 0 260 14"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M256 9.5C182 2.5 78 3.5 4 10.5"
                      stroke="#E8C86A"
                      strokeWidth={4}
                      strokeLinecap="round"
                      initial={
                        prefersReduced
                          ? { opacity: 1 }
                          : { pathLength: 0, opacity: 0 }
                      }
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        delay: prefersReduced ? 0 : 0.42,
                        duration: prefersReduced ? 0.2 : 0.65,
                        ease: LUXURY_EASE,
                      }}
                    />
                  </svg>
                </span>
              </motion.span>
            </span>
          </h1>

          {/* Staggered Subtitle */}
          <motion.p
            initial={prefersReduced ? { opacity: 0 } : { y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              delay: prefersReduced ? 0 : 0.32,
              duration: prefersReduced ? 0.2 : 0.6,
              ease: LUXURY_EASE,
            }}
            className="mt-[14px] max-w-[680px] text-[16px] font-normal leading-[1.6] text-[#4B607F] text-pretty sm:text-[17px]"
          >
            دليل مدرسين معتمدين، ألعاب تعليمية، ومساعد ذكي لمتابعة أبنائك في مكان
            واحد.
          </motion.p>

          {/* Dual Pill CTAs */}
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              delay: prefersReduced ? 0 : 0.42,
              duration: prefersReduced ? 0.2 : 0.6,
              ease: LUXURY_EASE,
            }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.a
              href="#directory"
              whileHover={prefersReduced ? undefined : { scale: 1.02 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              className="group relative inline-flex h-[50px] items-center justify-center gap-2 overflow-hidden rounded-full bg-[#3F72AF] px-8 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(63,114,175,0.22)] transition-colors duration-150 hover:bg-[#112D4E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#112D4E]"
            >
              {/* Diagonal Light Sheen Sweep */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -right-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-all duration-700 group-hover:right-[120%] group-hover:opacity-100"
              />
              <span className="relative z-10">استكشف المدرسين الآن</span>
              <svg
                className="relative z-10 h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:-translate-x-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="M11 6l-6 6 6 6" />
              </svg>
            </motion.a>

            <Link
              href="/login"
              className="inline-flex h-[50px] items-center justify-center gap-2 rounded-full border border-[#D5DCE6] bg-white px-6 text-[15px] font-semibold text-[#112D4E] transition-colors duration-150 hover:border-[#3F72AF] hover:bg-[#DBE2EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF]"
            >
              <svg
                className="h-[18px] w-[18px] shrink-0 text-[#3F72AF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="7.5" cy="15.5" r="4.5" />
                <path d="M11 12l9-9" />
                <path d="M17 6l3 3" />
                <path d="M14.5 8.5l2.5 2.5" />
              </svg>
              <span>دخول الطالب بالكود</span>
            </Link>
          </motion.div>
        </motion.div>

        {/* SYMMETRICAL 5-CARD FANNED ARC SHOWCASE DECK */}
        <FannedHeroDeck scrollYProgress={scrollYProgress} />
      </section>

      {/* SOFT BOTTOM EDGE ATMOSPHERIC FADE */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[120px]"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to top, #F9F7F7 0%, rgba(249, 247, 247, 0.72) 48%, rgba(249, 247, 247, 0) 100%)",
        }}
      />

      {/* FOREGROUND ATMOSPHERIC BOTTOM MIST FADE */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-[88px]"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to top, #F9F7F7 0%, rgba(249, 247, 247, 0.72) 35%, rgba(249, 247, 247, 0.22) 70%, rgba(249, 247, 247, 0) 100%)",
        }}
      />
    </div>
  );
}
