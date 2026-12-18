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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      {/* Cloudy Sky Background */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(180deg, #BCD3EC 0%, #D3E3F4 32%, #E6EEF8 62%, #F4F7FB 100%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            filter: "blur(18px)",
            background: [
              "radial-gradient(ellipse 22% 11% at 8% 20%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 26% 12% at 24% 8%, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 30% 13% at 52% 14%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 24% 12% at 80% 10%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 22% 11% at 96% 30%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 28% 12% at 14% 52%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 28% 12% at 88% 56%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 100%)",
            ].join(", "),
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
        className="fixed inset-x-0 top-0 z-50 px-4 pt-4 pb-2 md:px-6 md:pt-5"
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              aria-label="فتح قائمة التنقل"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              style={elevatedPillStyle}
              className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[#D5DCE6] bg-white text-[#112D4E] shadow-xs md:hidden"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 sm:h-5 sm:w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {mobileMenuOpen ? (
                  <>
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </>
                ) : (
                  <>
                    <line x1="4" x2="20" y1="6" y2="6" />
                    <line x1="4" x2="20" y1="12" y2="12" />
                    <line x1="4" x2="20" y1="18" y2="18" />
                  </>
                )}
              </svg>
            </button>
            <Link
              href="#top"
              style={elevatedPillStyle}
              className={`inline-flex shrink-0 items-center rounded-full px-3 py-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF] ${
                navElevated ? "border border-[#D5DCE6]" : "border border-transparent"
              }`}
              aria-label="منصة مكان التعليمية"
            >
              <span className="sm:hidden">
                <MakanLogo size="sm" />
              </span>
              <span className="hidden sm:inline-flex">
                <MakanLogo size="lg" />
              </span>
            </Link>
          </div>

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
            className="inline-flex h-[42px] shrink-0 items-center rounded-full border border-[#D5DCE6] bg-white p-1 shadow-[0_8px_24px_rgba(17,45,78,0.05)] transition-all duration-200 sm:h-[48px]"
          >
            <Link
              href="/login"
              className="inline-flex h-[34px] items-center justify-center whitespace-nowrap px-2.5 text-[12.5px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF] sm:h-[40px] sm:px-[18px] sm:text-[14px]"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/register"
              className="inline-flex h-[34px] items-center justify-center whitespace-nowrap rounded-full bg-[#3F72AF] px-3 text-[12.5px] font-bold text-white transition-colors duration-150 hover:bg-[#112D4E] sm:h-[40px] sm:px-[20px] sm:text-[14px]"
            >
              إنشاء حساب
            </Link>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="قائمة الجوال"
            className="mx-auto mt-2 flex max-w-[1200px] flex-col gap-1 rounded-[20px] border border-[#D5DCE6] bg-white/95 p-3 shadow-[0_14px_32px_rgba(17,45,78,0.10)] backdrop-blur-md md:hidden"
          >
            <a
              href="#directory"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-[#112D4E] hover:bg-[#F4F6FA]"
            >
              دليل المدرسين
            </a>
            <a
              href="#games"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-[#112D4E] hover:bg-[#F4F6FA]"
            >
              الألعاب
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-[#112D4E] hover:bg-[#F4F6FA]"
            >
              المساعد الذكي
            </a>
            <a
              href="#achievements"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-[#112D4E] hover:bg-[#F4F6FA]"
            >
              إنجازاتنا
            </a>
          </nav>
        )}
      </motion.header>

      {/* SECTION 2 — EDITORIAL HERO HEADER & LAYERED 5-CARD SHOWCASE DECK */}
      <section className="relative z-10 mx-auto w-full max-w-[1260px] px-4 pt-[96px] pb-0 md:px-6 md:pt-[104px]">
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

      {/* FOREGROUND CLOUD MIST IN FRONT OF THE DECK */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-[150px] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-x-[-5%] bottom-[-30px] h-[170px]"
          style={{
            filter: "blur(14px)",
            background: [
              "radial-gradient(ellipse 22% 55% at 6% 80%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 24% 60% at 26% 85%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 26% 65% at 48% 90%, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 24% 60% at 70% 85%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)",
              "radial-gradient(ellipse 22% 55% at 94% 80%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)",
            ].join(", "),
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[70px]"
          style={{
            background:
              "linear-gradient(to top, #F9F7F7 0%, rgba(249, 247, 247, 0.7) 45%, rgba(249, 247, 247, 0) 100%)",
          }}
        />
      </div>
    </div>
  );
}
