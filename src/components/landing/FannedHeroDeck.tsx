"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";

interface DeckCardConfig {
  id: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  gradient: string;
  textColorClass: string;
  subtitleColorClass: string;
  /** Desktop fan geometry relative to center */
  width: number;
  height: number;
  baseX: number;
  baseY: number;
  baseRotate: number;
  baseZ: number;
  entranceDelay: number;
  visibilityClass: string;
  paddingClass: string;
  imageClass: string;
  ambientShadow: string;
  /** Scroll-linked un-fanning deltas */
  scrollRotateDelta: number;
  scrollXDelta: number;
  scrollYRange: [number, number];
  scrollScaleEnd: number;
}

/**
 * RTL order visually from right to left:
 * 0: Far-Right Mint (مساعد مكان الذكي)
 * 1: Inner-Right Deep Navy (دروس مباشرة ومتابعة)
 * 2: Center Steel Blue (نخبة المدرسين المعتمدين)
 * 3: Inner-Left Soft Ice (ألعاب سمسم للغات)
 * 4: Far-Left Rose-Pink (متابعة ولي الأمر)
 */
const DECK_CARDS: DeckCardConfig[] = [
  {
    id: "ai-assistant",
    title: "مساعد مكان الذكي",
    subtitle: "شرح وتلخيص فوري",
    imageSrc: "/images/ai_robot_vector.png",
    imageAlt: "روبوت مكان التعليمي الذكي يحمل كتاباً مفتوحاً ويلوح بيده",
    gradient: "linear-gradient(180deg, #BFE3D3 0%, #F2FAF6 100%)",
    textColorClass: "text-[#112D4E]",
    subtitleColorClass: "text-[#2D5A47]",
    width: 238,
    height: 360,
    baseX: 429,
    baseY: 42,
    baseRotate: 10,
    baseZ: 30,
    entranceDelay: 0.58,
    visibilityClass: "hidden xl:flex",
    paddingClass: "pt-[24px] px-[22px] pb-0",
    imageClass:
      "h-[255px] w-auto max-w-none object-contain object-bottom -rotate-4 translate-x-1.5",
    ambientShadow: "0 28px 56px rgba(45, 90, 71, 0.24)",
    scrollRotateDelta: 5,
    scrollXDelta: 28,
    scrollYRange: [0, 34],
    scrollScaleEnd: 1,
  },
  {
    id: "live-lessons",
    title: "دروس مباشرة ومتابعة",
    subtitle: "تجربة تعليمية هادئة",
    imageSrc: "/images/parent_child_vector.png",
    imageAlt: "أم وابنتها تبتسمان مع الحاسوب اللوحي والدفتر",
    gradient: "linear-gradient(180deg, #0D223C 0%, #2B4E7C 100%)",
    textColorClass: "text-white",
    subtitleColorClass: "text-white/80",
    width: 258,
    height: 386,
    baseX: 227,
    baseY: 18,
    baseRotate: 5,
    baseZ: 40,
    entranceDelay: 0.48,
    visibilityClass: "hidden md:flex",
    paddingClass: "pt-[24px] px-[22px] pb-0",
    imageClass: "h-[260px] w-auto object-contain object-bottom",
    ambientShadow: "0 28px 56px rgba(13, 34, 60, 0.38)",
    scrollRotateDelta: 3,
    scrollXDelta: 16,
    scrollYRange: [0, 8],
    scrollScaleEnd: 1,
  },
  {
    id: "certified-teachers",
    title: "نخبة المدرسين المعتمدين",
    subtitle: "فيديوهات تعريفية حقيقية",
    imageSrc: "/images/teacher_female_vector.png",
    imageAlt: "معلمة مبتسمة ترتدي حجاباً ناعماً وسترة كحلية وتحمل كتاباً",
    gradient: "linear-gradient(180deg, #27538A 0%, #689BD2 100%)",
    textColorClass: "text-white",
    subtitleColorClass: "text-white/85",
    width: 290,
    height: 410,
    baseX: 0,
    baseY: 0,
    baseRotate: 0,
    baseZ: 50,
    entranceDelay: 0.38,
    visibilityClass: "flex",
    paddingClass: "pt-[26px] px-[24px] pb-0",
    imageClass: "h-[296px] w-auto object-contain object-bottom",
    ambientShadow: "0 30px 60px rgba(39, 83, 138, 0.36)",
    scrollRotateDelta: 0,
    scrollXDelta: 0,
    scrollYRange: [0, -28],
    scrollScaleEnd: 1.02,
  },
  {
    id: "sesame-games",
    title: "ألعاب سمسم للغات",
    subtitle: "عربي وإنجليزي باللعب",
    imageSrc: "/images/sesame_games_vector.png",
    imageAlt: "دميتان تعليميتان تحملان مكعبات الحروف",
    gradient: "linear-gradient(180deg, #B8CCE8 0%, #EFF5FD 100%)",
    textColorClass: "text-[#112D4E]",
    subtitleColorClass: "text-[#3B5578]",
    width: 258,
    height: 386,
    baseX: -227,
    baseY: 18,
    baseRotate: -5,
    baseZ: 40,
    entranceDelay: 0.48,
    visibilityClass: "hidden md:flex",
    paddingClass: "pt-[24px] pr-[48px] pl-[20px] pb-0",
    imageClass: "h-[256px] w-auto object-contain object-bottom",
    ambientShadow: "0 28px 56px rgba(63, 114, 175, 0.25)",
    scrollRotateDelta: -3,
    scrollXDelta: -16,
    scrollYRange: [0, 8],
    scrollScaleEnd: 1,
  },
  {
    id: "parent-follow",
    title: "متابعة ولي الأمر",
    subtitle: "تواصل مباشر مع الأبناء",
    imageSrc: "/images/parent_study_vector.png",
    imageAlt: "أم وابنها يتابعان الدروس معاً عبر الحاسوب اللوحي",
    gradient: "linear-gradient(180deg, #EC7B9B 0%, #FADCE5 100%)",
    textColorClass: "text-white",
    subtitleColorClass: "text-white/90",
    width: 238,
    height: 360,
    baseX: -429,
    baseY: 42,
    baseRotate: -10,
    baseZ: 30,
    entranceDelay: 0.58,
    visibilityClass: "hidden xl:flex",
    paddingClass: "pt-[24px] pr-[36px] pl-[18px] pb-0",
    // Lifted upward & proportionally scaled so parent's head, face, and upper torso sit clearly above the bottom fold
    imageClass:
      "h-[208px] w-full object-contain object-bottom -translate-y-10 scale-[1.12]",
    ambientShadow: "0 28px 56px rgba(236, 123, 155, 0.34)",
    scrollRotateDelta: -5,
    scrollXDelta: -28,
    scrollYRange: [0, 34],
    scrollScaleEnd: 1,
  },
];

function DeckCard({
  card,
  index,
  hoveredIndex,
  hasMounted,
  onHoverStart,
  onHoverEnd,
  scrollYProgress,
}: {
  card: DeckCardConfig;
  index: number;
  hoveredIndex: number | null;
  hasMounted: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  scrollYProgress: MotionValue<number>;
}) {
  const prefersReduced = useReducedMotion();
  const isHovered = hoveredIndex === index;
  const hasHovered = hoveredIndex !== null;

  // Scroll-linked transforms
  const scrollX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, card.scrollXDelta],
  );
  const scrollY = useTransform(scrollYProgress, [0, 1], card.scrollYRange);
  const scrollRotate = useTransform(
    scrollYProgress,
    [0, 1],
    [0, card.scrollRotateDelta],
  );
  const scrollScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, card.scrollScaleEnd],
  );

  // Sibling parting nudge when another card is hovered (remember: RTL, right cards have positive x, left cards have negative x)
  let siblingNudgeX = 0;
  if (hasHovered && !isHovered) {
    siblingNudgeX = index < hoveredIndex ? 10 : -10;
  }

  const hoverTarget = isHovered
    ? {
        x: card.baseX,
        y: card.baseY - 22,
        rotate: card.baseRotate * 0.5,
        scale: 1.045,
        opacity: 1,
      }
    : {
        x: card.baseX + siblingNudgeX,
        y: card.baseY,
        rotate: card.baseRotate,
        scale: 1,
        opacity: hasHovered ? 0.92 : 1,
      };

  return (
    <motion.div
      style={{
        width: card.width,
        height: card.height,
        marginLeft: -card.width / 2,
        zIndex: isHovered ? 70 : card.baseZ,
        ...(prefersReduced
          ? {}
          : {
              x: scrollX,
              y: scrollY,
              rotate: scrollRotate,
              scale: scrollScale,
            }),
      }}
      className={`${card.visibilityClass} absolute bottom-0 left-1/2`}
    >
      <motion.div
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
        initial={
          prefersReduced
            ? { opacity: 0, x: card.baseX, y: card.baseY, rotate: card.baseRotate }
            : { opacity: 0, x: 0, y: 72, rotate: 0, scale: 0.9 }
        }
        animate={
          prefersReduced
            ? { opacity: 1, x: card.baseX, y: card.baseY, rotate: card.baseRotate }
            : hoverTarget
        }
        transition={
          prefersReduced
            ? { duration: 0.25 }
            : {
                type: "spring",
                stiffness: 155,
                damping: 24,
                mass: 0.95,
                opacity: { duration: 0.35, delay: hasMounted ? 0 : card.entranceDelay },
                delay: hasMounted ? 0 : card.entranceDelay,
              }
        }
        style={{
          background: card.gradient,
          boxShadow: isHovered
            ? card.ambientShadow
            : "0 24px 48px rgba(17, 45, 78, 0.18)",
        }}
        className={`flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border border-white/30 ${card.paddingClass}`}
      >
        <div className="relative z-10 flex flex-col items-start gap-[3px]">
          <h2
            className={`text-[19px] font-bold leading-[1.25] ${card.textColorClass}`}
          >
            {card.title}
          </h2>
          <p
            className={`text-[12.5px] font-normal leading-[1.4] ${card.subtitleColorClass}`}
          >
            {card.subtitle}
          </p>
        </div>

        <div className="pointer-events-none relative mt-auto flex min-h-0 flex-1 items-end justify-center select-none">
          <motion.img
            src={card.imageSrc}
            alt={card.imageAlt}
            animate={
              prefersReduced
                ? undefined
                : {
                    y: isHovered ? -4 : 0,
                    scale: isHovered ? 1.03 : 1,
                  }
            }
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            className={`relative z-10 block drop-shadow-[0_16px_24px_rgba(17,45,78,0.22)] ${card.imageClass}`}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function FannedHeroDeck({
  scrollYProgress,
}: {
  scrollYProgress: MotionValue<number>;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHasMounted(true), 1100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative mx-auto mt-8 w-full max-w-[1200px]">
      <div className="relative flex min-h-[430px] items-end justify-center pt-10 md:min-h-[470px]">
        {DECK_CARDS.map((card, index) => (
          <DeckCard
            key={card.id}
            card={card}
            index={index}
            hoveredIndex={hoveredIndex}
            hasMounted={hasMounted}
            onHoverStart={() => setHoveredIndex(index)}
            onHoverEnd={() =>
              setHoveredIndex((prev) => (prev === index ? null : prev))
            }
            scrollYProgress={scrollYProgress}
          />
        ))}
      </div>
    </div>
  );
}
