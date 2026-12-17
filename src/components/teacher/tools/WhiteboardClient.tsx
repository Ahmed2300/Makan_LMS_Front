"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type PaperMode = "blank" | "grid" | "ruled";
type ToolId =
  | "select"
  | "pen"
  | "highlighter"
  | "laser"
  | "shapes"
  | "text"
  | "eraser"
  | "image";
type StrokeSize = "sm" | "md" | "lg";

interface Point {
  x: number;
  y: number;
}

interface StrokeElement {
  id: string;
  kind: "pen" | "highlighter";
  color: string;
  width: number;
  points: Point[];
}

interface ShapeElement {
  id: string;
  kind: "rect";
  color: string;
  width: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface TextElement {
  id: string;
  kind: "text";
  color: string;
  x: number;
  y: number;
  text: string;
}

interface ImageElement {
  id: string;
  kind: "image";
  x: number;
  y: number;
  w: number;
  h: number;
  src: string;
}

type BoardElement = StrokeElement | ShapeElement | TextElement | ImageElement;

interface BoardCard {
  id: string;
  title: string;
  subtitle?: string;
  x: number;
  y: number;
  color: string;
  variant: "heading" | "card" | "example";
  hiddenAnswer?: boolean;
}

interface PageData {
  id: string;
  paperMode: PaperMode;
  elements: BoardElement[];
  redoStack: BoardElement[];
  cards: BoardCard[];
}

const INK_COLORS = [
  { hex: "#112D4E", label: "كحلي عميق" },
  { hex: "#3F72AF", label: "أزرق فولاذي" },
  { hex: "#E15B78", label: "مرجاني" },
  { hex: "#1E8E5A", label: "أخضر زمردي" },
];

const STROKE_WIDTH_MAP: Record<StrokeSize, number> = {
  sm: 2.5,
  md: 4.5,
  lg: 8,
};

const MINDMAP_STARTER_CARDS: BoardCard[] = [
  {
    id: "card-head",
    title: "أنواع الخبر في الجملة الاسمية",
    x: 260,
    y: 40,
    color: "#3F72AF",
    variant: "heading",
  },
  {
    id: "card-1",
    title: "خبر مفرد",
    subtitle: "كلمة واحدة ليست جملة ولا شبه جملة",
    x: 560,
    y: 190,
    color: "#3F72AF",
    variant: "card",
  },
  {
    id: "card-2",
    title: "خبر جملة",
    subtitle: "(اسمية أو فعلية)",
    x: 310,
    y: 190,
    color: "#112D4E",
    variant: "card",
  },
  {
    id: "card-3",
    title: "خبر شبه جملة",
    subtitle: "(جار ومجرور أو ظرف)",
    x: 60,
    y: 190,
    color: "#1E8E5A",
    variant: "card",
  },
  {
    id: "card-ex",
    title: "الطالبُ مجتهدٌ",
    subtitle: "اضغط لإخفاء/إظهار الإجابة",
    x: 560,
    y: 330,
    color: "#E15B78",
    variant: "example",
    hiddenAnswer: false,
  },
];

const INITIAL_PAGES: PageData[] = [
  { id: "p1", paperMode: "grid", elements: [], redoStack: [], cards: MINDMAP_STARTER_CARDS },
  { id: "p2", paperMode: "grid", elements: [], redoStack: [], cards: [] },
  { id: "p3", paperMode: "ruled", elements: [], redoStack: [], cards: [] },
];

const BOARD_STORAGE_KEY = "makan_whiteboard_v2";

export function WhiteboardClient() {
  const [title, setTitle] = useState("حصة النحو — الصف الأول الإعدادي");
  const [pages, setPages] = useState<PageData[]>(INITIAL_PAGES);
  const [pageIdx, setPageIdx] = useState(0);
  const [activeTool, setActiveTool] = useState<ToolId>("pen");
  const [inkColor, setInkColor] = useState("#112D4E");
  const [strokeSize, setStrokeSize] = useState<StrokeSize>("md");
  const [zoom, setZoom] = useState(100);
  const [saveState, setSaveState] = useState<"تم الحفظ" | "جاري الحفظ...">(
    "تم الحفظ"
  );
  const [isScreenShare, setIsScreenShare] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const dragCardRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [laserPos, setLaserPos] = useState<Point | null>(null);
  const [activeStroke, setActiveStroke] = useState<StrokeElement | null>(null);
  const [activeShape, setActiveShape] = useState<ShapeElement | null>(null);
  const [pendingTextPos, setPendingTextPos] = useState<Point | null>(null);
  const [pendingTextValue, setPendingTextValue] = useState("");
  const [hasRestored, setHasRestored] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const textOpenedAtRef = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const isDrawingRef = useRef(false);
  const shapeOriginRef = useRef<Point | null>(null);

  const currentPage = pages[pageIdx] ?? pages[0];

  const showNotice = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  // Restore saved whiteboard state from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOARD_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        title?: string;
        pages?: PageData[];
        pageIdx?: number;
      };
      if (parsed.title) setTitle(parsed.title);
      if (Array.isArray(parsed.pages) && parsed.pages.length > 0) {
        setPages(
          parsed.pages.map((p) => ({
            ...p,
            cards: Array.isArray(p.cards) ? p.cards : [],
          })),
        );
      }
      if (typeof parsed.pageIdx === "number") {
        setPageIdx(parsed.pageIdx);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHasRestored(true);
    }
  }, []);

  // Auto-save whiteboard state to localStorage
  useEffect(() => {
    if (!hasRestored) return;
    try {
      window.localStorage.setItem(
        BOARD_STORAGE_KEY,
        JSON.stringify({ title, pages, pageIdx }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [hasRestored, title, pages, pageIdx]);

  const markSavedSoon = useCallback(() => {
    setSaveState("جاري الحفظ...");
    const t = setTimeout(() => setSaveState("تم الحفظ"), 450);
    return () => clearTimeout(t);
  }, []);

  // Draw all committed + in-progress strokes/shapes/text on Canvas
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const drawElement = (el: BoardElement) => {
      if (el.kind === "pen" || el.kind === "highlighter") {
        if (el.points.length < 2) return;
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = el.color;
        ctx.lineWidth = el.kind === "highlighter" ? el.width * 3.2 : el.width;
        ctx.globalAlpha = el.kind === "highlighter" ? 0.28 : 1;
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        for (let i = 1; i < el.points.length - 1; i++) {
          const midX = (el.points[i].x + el.points[i + 1].x) / 2;
          const midY = (el.points[i].y + el.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(el.points[i].x, el.points[i].y, midX, midY);
        }
        const last = el.points[el.points.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
        ctx.restore();
      } else if (el.kind === "rect") {
        ctx.save();
        ctx.strokeStyle = el.color;
        ctx.lineWidth = el.width;
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.w, el.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (el.kind === "text") {
        ctx.save();
        ctx.font = '700 22px "Cairo", sans-serif';
        ctx.fillStyle = el.color;
        ctx.textAlign = "right";
        ctx.textBaseline = "top";
        ctx.fillText(el.text, el.x, el.y);
        ctx.restore();
      } else if (el.kind === "image") {
        let img = imageCacheRef.current.get(el.src);
        if (!img) {
          img = new Image();
          img.src = el.src;
          img.onload = () => renderCanvas();
          imageCacheRef.current.set(el.src, img);
        }
        if (img.complete) {
          ctx.drawImage(img, el.x, el.y, el.w, el.h);
        }
      }
    };

    currentPage.elements.forEach(drawElement);
    if (activeStroke) drawElement(activeStroke);
    if (activeShape) drawElement(activeShape);

    ctx.restore();
  }, [currentPage.elements, activeStroke, activeShape]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  useEffect(() => {
    const onResize = () => renderCanvas();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [renderCanvas]);

  const commitElement = useCallback(
    (el: BoardElement) => {
      setPages((prev) =>
        prev.map((p, idx) =>
          idx === pageIdx
            ? { ...p, elements: [...p.elements, el], redoStack: [] }
            : p
        )
      );
      markSavedSoon();
    },
    [pageIdx, markSavedSoon]
  );

  const handleUndo = useCallback(() => {
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== pageIdx || p.elements.length === 0) return p;
        const last = p.elements[p.elements.length - 1];
        return {
          ...p,
          elements: p.elements.slice(0, -1),
          redoStack: [...p.redoStack, last],
        };
      })
    );
    markSavedSoon();
  }, [pageIdx, markSavedSoon]);

  const handleRedo = useCallback(() => {
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== pageIdx || p.redoStack.length === 0) return p;
        const next = p.redoStack[p.redoStack.length - 1];
        return {
          ...p,
          elements: [...p.elements, next],
          redoStack: p.redoStack.slice(0, -1),
        };
      })
    );
    markSavedSoon();
  }, [pageIdx, markSavedSoon]);

  const handleClear = useCallback(() => {
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === pageIdx ? { ...p, elements: [], redoStack: [], cards: [] } : p
      )
    );
    setSelectedCardId(null);
    setEditingCardId(null);
    markSavedSoon();
    showNotice("تم مسح محتوى الصفحة الحالية");
  }, [pageIdx, markSavedSoon, showNotice]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Escape" && isScreenShare) {
        setIsScreenShare(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "v") setActiveTool("select");
      else if (key === "p") setActiveTool("pen");
      else if (key === "e") setActiveTool("eraser");
      else if (key === "t") setActiveTool("text");
      else if (key === "l") setActiveTool("laser");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo, isScreenShare]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / (zoom / 100),
      y: (e.clientY - rect.top) / (zoom / 100),
    };
  };

  const eraseAt = (pt: Point) => {
    const radius = 18;
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== pageIdx) return p;
        const filtered = p.elements.filter((el) => {
          if (el.kind === "pen" || el.kind === "highlighter") {
            return !el.points.some(
              (ptItem) => Math.hypot(ptItem.x - pt.x, ptItem.y - pt.y) < radius
            );
          }
          if (el.kind === "rect" || el.kind === "image") {
            const minX = Math.min(el.x, el.x + el.w);
            const maxX = Math.max(el.x, el.x + el.w);
            const minY = Math.min(el.y, el.y + el.h);
            const maxY = Math.max(el.y, el.y + el.h);
            return !(
              pt.x >= minX - 8 &&
              pt.x <= maxX + 8 &&
              pt.y >= minY - 8 &&
              pt.y <= maxY + 8
            );
          }
          if (el.kind === "text") {
            return Math.hypot(el.x - pt.x, el.y - pt.y) > 36;
          }
          return true;
        });
        if (filtered.length === p.elements.length) return p;
        return { ...p, elements: filtered };
      })
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getLocalPoint(e);

    if (activeTool === "laser") {
      setLaserPos(pt);
      isDrawingRef.current = true;
      return;
    }

    if (activeTool === "text") {
      e.preventDefault();
      if (pendingTextPos && pendingTextValue.trim()) {
        commitPendingText();
      }
      textOpenedAtRef.current = Date.now();
      setPendingTextPos(pt);
      setPendingTextValue("");
      requestAnimationFrame(() => textInputRef.current?.focus());
      return;
    }

    if (activeTool === "eraser") {
      isDrawingRef.current = true;
      eraseAt(pt);
      return;
    }

    if (activeTool === "pen" || activeTool === "highlighter") {
      isDrawingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setActiveStroke({
        id: `s-${Date.now()}`,
        kind: activeTool,
        color: inkColor,
        width: STROKE_WIDTH_MAP[strokeSize],
        points: [pt],
      });
      return;
    }

    if (activeTool === "shapes") {
      isDrawingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      shapeOriginRef.current = pt;
      setActiveShape({
        id: `sh-${Date.now()}`,
        kind: "rect",
        color: inkColor,
        width: 2.5,
        x: pt.x,
        y: pt.y,
        w: 0,
        h: 0,
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getLocalPoint(e);

    if (activeTool === "laser") {
      setLaserPos(pt);
      return;
    }

    if (!isDrawingRef.current) return;

    if (activeTool === "eraser") {
      eraseAt(pt);
      return;
    }

    if ((activeTool === "pen" || activeTool === "highlighter") && activeStroke) {
      setActiveStroke((prev) =>
        prev ? { ...prev, points: [...prev.points, pt] } : null
      );
      return;
    }

    if (activeTool === "shapes" && shapeOriginRef.current) {
      const orig = shapeOriginRef.current;
      setActiveShape({
        id: `sh-${Date.now()}`,
        kind: "rect",
        color: inkColor,
        width: 2.5,
        x: Math.min(orig.x, pt.x),
        y: Math.min(orig.y, pt.y),
        w: Math.abs(pt.x - orig.x),
        h: Math.abs(pt.y - orig.y),
      });
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    if (activeStroke && activeStroke.points.length > 1) {
      commitElement(activeStroke);
    }
    setActiveStroke(null);

    if (activeShape && activeShape.w > 12 && activeShape.h > 12) {
      commitElement(activeShape);
    }
    setActiveShape(null);
    shapeOriginRef.current = null;
  };

  const commitPendingText = () => {
    if (pendingTextPos && pendingTextValue.trim()) {
      commitElement({
        id: `txt-${Date.now()}`,
        kind: "text",
        color: inkColor,
        x: pendingTextPos.x,
        y: pendingTextPos.y,
        text: pendingTextValue.trim(),
      });
    }
    setPendingTextPos(null);
    setPendingTextValue("");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        commitElement({
          id: `img-${Date.now()}`,
          kind: "image",
          x: 240,
          y: 140,
          w: 360,
          h: 240,
          src: reader.result,
        });
        showNotice("تم إدراج الصورة على السبورة");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const setPaperMode = (mode: PaperMode) => {
    setPages((prev) =>
      prev.map((p, idx) => (idx === pageIdx ? { ...p, paperMode: mode } : p))
    );
    markSavedSoon();
  };

  const addPage = () => {
    const nextIdx = pages.length;
    setPages((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        paperMode: currentPage.paperMode,
        elements: [],
        redoStack: [],
        cards: [],
      },
    ]);
    setPageIdx(nextIdx);
    showNotice(`تمت إضافة الصفحة ${nextIdx + 1}`);
  };

  const paperStyle =
    currentPage.paperMode === "grid"
      ? {
          backgroundColor: "#FFFFFF",
          backgroundImage:
            "linear-gradient(to right, rgba(63, 114, 175, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(63, 114, 175, 0.08) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          backgroundPosition: "center center",
        }
      : currentPage.paperMode === "ruled"
        ? {
            backgroundColor: "#FFFFFF",
            backgroundImage:
              "linear-gradient(to bottom, rgba(63, 114, 175, 0.09) 1px, transparent 1px)",
            backgroundSize: "100% 34px",
            backgroundPosition: "0 18px",
          }
        : { backgroundColor: "#FFFFFF" };

  return (
    <div
      dir="rtl"
      className="relative w-full h-dvh overflow-hidden overscroll-contain select-none font-sans text-[#112D4E]"
      style={paperStyle}
    >
      {/* Hidden File Input for Image Insertion */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      {/* 1. FLOATING TOP CONTROL BAR (Hidden in screen-share focus if toggled, except Exit pill) */}
      {!isScreenShare ? (
        <header className="fixed top-5 inset-x-5 z-30 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
          {/* TOP-RIGHT CAPSULE: Navigation & Lesson Title */}
          <div className="pointer-events-auto h-12 px-3 rounded-2xl bg-white border border-[#E8EDF4] shadow-[0_10px_30px_rgba(17,45,78,0.08)] flex items-center gap-3">
            <Link
              href="/teacher/tools"
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] transition-colors"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
              <span className="text-[13px] font-semibold leading-none whitespace-nowrap">
                أدوات المدرس
              </span>
            </Link>

            <span className="w-px h-5 bg-[#E8EDF4]" aria-hidden="true" />

            <div className="flex items-center gap-2.5 pl-1">
              <input
                type="text"
                aria-label="عنوان الحصة"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  markSavedSoon();
                }}
                className="text-[14px] font-bold text-[#112D4E] bg-transparent outline-none focus:bg-[#F4F8FD] px-1.5 py-0.5 rounded-md w-[200px] sm:w-[230px]"
              />
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4F8FD]">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#1E8E5A]"
                  aria-hidden="true"
                />
                <span className="text-[11.5px] font-semibold text-[#5A6B82] whitespace-nowrap">
                  {saveState}
                </span>
              </div>
            </div>
          </div>

          {/* TOP-CENTER CAPSULE: Pages & Paper Type */}
          <div className="pointer-events-auto h-12 px-2.5 rounded-2xl bg-white border border-[#E8EDF4] shadow-[0_10px_30px_rgba(17,45,78,0.08)] flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="الصفحة السابقة"
                aria-label="الصفحة السابقة"
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] disabled:opacity-40 cursor-pointer transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>

              <span className="text-[13px] font-semibold text-[#112D4E] px-1.5 tabular-nums whitespace-nowrap">
                صفحة {pageIdx + 1} / {pages.length}
              </span>

              <button
                type="button"
                title="الصفحة التالية"
                aria-label="الصفحة التالية"
                disabled={pageIdx === pages.length - 1}
                onClick={() =>
                  setPageIdx((i) => Math.min(pages.length - 1, i + 1))
                }
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] disabled:opacity-40 cursor-pointer transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <button
                type="button"
                title="إضافة صفحة جديدة"
                aria-label="إضافة صفحة جديدة"
                onClick={addPage}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#3F72AF] bg-[#EBF3FA] hover:bg-[#DBE2EF] cursor-pointer transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </button>
            </div>

            <span className="w-px h-5 bg-[#E8EDF4]" aria-hidden="true" />

            <div className="relative flex items-center gap-1" role="group" aria-label="نمط الورقة">
              {(
                [
                  { id: "blank", label: "أبيض" },
                  { id: "grid", label: "مربعات" },
                  { id: "ruled", label: "مسطّر" },
                ] as const
              ).map((p) => {
                const active = currentPage.paperMode === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaperMode(p.id)}
                    className={
                      active
                        ? "h-8 px-3 rounded-full text-[12.5px] font-bold bg-[#EBF3FA] text-[#112D4E] transition-colors whitespace-nowrap cursor-pointer"
                        : "h-8 px-3 rounded-full text-[12.5px] font-semibold text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] transition-colors whitespace-nowrap cursor-pointer"
                    }
                  >
                    {p.label}
                  </button>
                );
              })}

              <span className="mx-1 h-5 w-px bg-[#E8EDF4]" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setTemplatesOpen((v) => !v)}
                className="h-8 px-3 rounded-full text-[12.5px] font-bold bg-[#F4F8FD] text-[#112D4E] hover:bg-[#EBF3FA] transition-colors whitespace-nowrap cursor-pointer"
              >
                قوالب الدرس ▾
              </button>

              <button
                type="button"
                onClick={() => {
                  const newCard: BoardCard = {
                    id: `card-${Date.now()}`,
                    title: "عنوان البطاقة",
                    subtitle: "انقر مرتين للتعديل",
                    x: 280,
                    y: 180,
                    color: inkColor,
                    variant: "card",
                  };
                  setPages((prev) =>
                    prev.map((pg, idx) =>
                      idx === pageIdx
                        ? { ...pg, cards: [...pg.cards, newCard] }
                        : pg,
                    ),
                  );
                  setSelectedCardId(newCard.id);
                  setEditingCardId(newCard.id);
                  setActiveTool("select");
                  markSavedSoon();
                }}
                className="h-8 px-3 rounded-full text-[12.5px] font-bold bg-[#112D4E] text-white hover:bg-[#193D68] transition-colors whitespace-nowrap cursor-pointer"
              >
                + بطاقة
              </button>

              {templatesOpen && (
                <div className="absolute left-0 top-11 z-40 w-56 rounded-2xl border border-[#E8EDF4] bg-white p-1.5 shadow-[0_14px_34px_rgba(17,45,78,0.14)]">
                  {[
                    {
                      id: "blank",
                      label: "سبورة فارغة تماماً",
                      cards: [] as BoardCard[],
                    },
                    {
                      id: "mindmap",
                      label: "خريطة ذهنية (3 فروع)",
                      cards: MINDMAP_STARTER_CARDS.map((c) => ({
                        ...c,
                        id: `${c.id}-${Date.now()}`,
                      })),
                    },
                    {
                      id: "compare",
                      label: "جدول مقارنة (عمودان)",
                      cards: [
                        {
                          id: `cmp-h-${Date.now()}`,
                          title: "مقارنة بين مفهومين",
                          x: 280,
                          y: 45,
                          color: "#112D4E",
                          variant: "heading",
                        },
                        {
                          id: `cmp-1-${Date.now()}`,
                          title: "المفهوم الأول",
                          subtitle: "أضف الخصائص والأمثلة هنا",
                          x: 470,
                          y: 170,
                          color: "#3F72AF",
                          variant: "card",
                        },
                        {
                          id: `cmp-2-${Date.now()}`,
                          title: "المفهوم الثاني",
                          subtitle: "أضف الخصائص والأمثلة هنا",
                          x: 150,
                          y: 170,
                          color: "#1E8E5A",
                          variant: "card",
                        },
                      ] as BoardCard[],
                    },
                    {
                      id: "irab",
                      label: "تحليل وإعراب جملة",
                      cards: [
                        {
                          id: `irab-h-${Date.now()}`,
                          title: "إعراب الجملة",
                          x: 310,
                          y: 45,
                          color: "#112D4E",
                          variant: "heading",
                        },
                        {
                          id: `irab-1-${Date.now()}`,
                          title: "الكلمة الأولى",
                          subtitle: "مبتدأ مرفوع بالضمة",
                          x: 500,
                          y: 190,
                          color: "#3F72AF",
                          variant: "example",
                          hiddenAnswer: true,
                        },
                        {
                          id: `irab-2-${Date.now()}`,
                          title: "الكلمة الثانية",
                          subtitle: "خبر مرفوع بالضمة",
                          x: 180,
                          y: 190,
                          color: "#E15B78",
                          variant: "example",
                          hiddenAnswer: true,
                        },
                      ] as BoardCard[],
                    },
                  ].map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setPages((prev) =>
                          prev.map((pg, idx) =>
                            idx === pageIdx ? { ...pg, cards: tpl.cards } : pg,
                          ),
                        );
                        setSelectedCardId(null);
                        setEditingCardId(null);
                        setTemplatesOpen(false);
                        markSavedSoon();
                        showNotice(`تم تطبيق قالب: ${tpl.label}`);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-right text-[12.5px] font-semibold text-[#112D4E] hover:bg-[#F4F8FD]"
                    >
                      <span>{tpl.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* TOP-LEFT CAPSULE: Save & Share-Screen Mode */}
          <div className="pointer-events-auto h-12 px-2 rounded-full bg-white border border-[#E8EDF4] shadow-[0_10px_30px_rgba(17,45,78,0.08)] flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                showNotice("تم حفظ السبورة في «مكتبتي والمفضلة» بنجاح")
              }
              className="h-9 px-4 rounded-full bg-white border border-[#E2E8F0] text-[#112D4E] text-[13px] font-semibold flex items-center gap-2 hover:bg-[#F4F8FD] transition-colors whitespace-nowrap cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-[#3F72AF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
              <span>حفظ في مكتبتي</span>
            </button>

            <button
              type="button"
              onClick={() => setIsScreenShare(true)}
              className="h-9 px-4 rounded-full bg-[#112D4E] text-white text-[13px] font-semibold flex items-center gap-2 hover:bg-[#1A3B63] transition-colors whitespace-nowrap cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 3h6v6" />
                <path d="M9 21H3v-6" />
                <path d="M21 3l-7 7" />
                <path d="M3 21l7-7" />
              </svg>
              <span>وضع مشاركة الشاشة</span>
            </button>
          </div>
        </header>
      ) : (
        <button
          type="button"
          onClick={() => setIsScreenShare(false)}
          className="fixed top-5 left-5 z-40 h-10 px-4 rounded-full bg-white/90 border border-[#E2E8F0] shadow-[0_8px_24px_rgba(17,45,78,0.10)] text-[12.5px] font-bold text-[#112D4E] hover:bg-white cursor-pointer transition-colors"
        >
          إنهاء وضع مشاركة الشاشة (Esc)
        </button>
      )}

      {/* 2. LIVE TEACHING SKETCH LAYER + INTERACTIVE DRAWING CANVAS */}
      <main className="relative w-full min-h-screen flex items-center justify-center px-12 pb-16 pt-12">
        <div
          className="relative w-full h-full flex items-center justify-center transition-transform duration-150"
          style={{ transform: `scale(${zoom / 100})` }}
        >
          {/* Interactive Editable, Draggable Cards & Lesson Templates Layer */}
          <div
            onPointerMove={(e) => {
              const drag = dragCardRef.current;
              if (!drag) return;
              const dx = (e.clientX - drag.startX) / (zoom / 100);
              const dy = (e.clientY - drag.startY) / (zoom / 100);
              setPages((prev) =>
                prev.map((pg, idx) =>
                  idx === pageIdx
                    ? {
                        ...pg,
                        cards: pg.cards.map((c) =>
                          c.id === drag.id
                            ? { ...c, x: drag.origX + dx, y: drag.origY + dy }
                            : c,
                        ),
                      }
                    : pg,
                ),
              );
            }}
            onPointerUp={() => {
              if (dragCardRef.current) {
                dragCardRef.current = null;
                markSavedSoon();
              }
            }}
            className={`relative w-full max-w-[920px] min-h-[520px] ${
              activeTool === "select" ? "z-20 pointer-events-auto" : "z-[5] pointer-events-none"
            }`}
          >
            {currentPage.cards.map((card) => {
              const isSelected = selectedCardId === card.id;
              const isEditing = editingCardId === card.id;

              return (
                <div
                  key={card.id}
                  onPointerDown={(e) => {
                    if (activeTool !== "select" || isEditing) return;
                    e.stopPropagation();
                    setSelectedCardId(card.id);
                    dragCardRef.current = {
                      id: card.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: card.x,
                      origY: card.y,
                    };
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setSelectedCardId(card.id);
                    setEditingCardId(card.id);
                  }}
                  style={{
                    left: card.x,
                    top: card.y,
                    borderColor: isSelected ? "#3F72AF" : card.color,
                  }}
                  className={`pointer-events-auto absolute min-w-[200px] max-w-[340px] rounded-2xl bg-white px-5 py-3.5 shadow-[0_6px_18px_rgba(17,45,78,0.08)] transition-shadow ${
                    card.variant === "heading"
                      ? "border-b-4 border-t-0 border-x-0 bg-white/90"
                      : "border-2"
                  } ${
                    isSelected ? "ring-4 ring-[#3F72AF]/20" : ""
                  } ${activeTool === "select" ? "cursor-move" : ""}`}
                >
                  {/* Floating Card Toolbar when selected */}
                  {isSelected && !isScreenShare && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute -top-10 right-0 z-30 flex items-center gap-1.5 rounded-full border border-[#E8EDF4] bg-white px-2.5 py-1 shadow-md"
                    >
                      {INK_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          title={c.label}
                          onClick={() => {
                            setPages((prev) =>
                              prev.map((pg, idx) =>
                                idx === pageIdx
                                  ? {
                                      ...pg,
                                      cards: pg.cards.map((item) =>
                                        item.id === card.id
                                          ? { ...item, color: c.hex }
                                          : item,
                                      ),
                                    }
                                  : pg,
                              ),
                            );
                            markSavedSoon();
                          }}
                          className="h-4 w-4 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                      <span className="h-3.5 w-px bg-[#E2E7F0]" />
                      <button
                        type="button"
                        onClick={() => setEditingCardId(card.id)}
                        className="px-1.5 text-[11px] font-bold text-[#3F72AF] hover:text-[#112D4E]"
                      >
                        تعديل
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPages((prev) =>
                            prev.map((pg, idx) =>
                              idx === pageIdx
                                ? {
                                    ...pg,
                                    cards: pg.cards.map((item) =>
                                      item.id === card.id
                                        ? {
                                            ...item,
                                            hiddenAnswer: !item.hiddenAnswer,
                                          }
                                        : item,
                                    ),
                                  }
                                : pg,
                            ),
                          );
                          markSavedSoon();
                        }}
                        className="px-1.5 text-[11px] font-bold text-[#B45309] hover:text-[#78350F]"
                      >
                        {card.hiddenAnswer ? "إظهار" : "إخفاء"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPages((prev) =>
                            prev.map((pg, idx) =>
                              idx === pageIdx
                                ? {
                                    ...pg,
                                    cards: pg.cards.filter(
                                      (item) => item.id !== card.id,
                                    ),
                                  }
                                : pg,
                            ),
                          );
                          setSelectedCardId(null);
                          setEditingCardId(null);
                          markSavedSoon();
                        }}
                        className="px-1.5 text-[11px] font-bold text-[#E11D48]"
                      >
                        حذف
                      </button>
                    </div>
                  )}

                  {isEditing ? (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="space-y-2"
                    >
                      <input
                        autoFocus
                        type="text"
                        dir="rtl"
                        value={card.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPages((prev) =>
                            prev.map((pg, idx) =>
                              idx === pageIdx
                                ? {
                                    ...pg,
                                    cards: pg.cards.map((item) =>
                                      item.id === card.id
                                        ? { ...item, title: val }
                                        : item,
                                    ),
                                  }
                                : pg,
                            ),
                          );
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            setEditingCardId(null);
                            markSavedSoon();
                          }
                        }}
                        className="w-full rounded-lg border border-[#3F72AF] bg-[#F8FAFC] px-2.5 py-1 text-[16px] font-bold text-[#112D4E] outline-none"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={card.subtitle ?? ""}
                        placeholder="وصف فرعي (اختياري)..."
                        onChange={(e) => {
                          const val = e.target.value;
                          setPages((prev) =>
                            prev.map((pg, idx) =>
                              idx === pageIdx
                                ? {
                                    ...pg,
                                    cards: pg.cards.map((item) =>
                                      item.id === card.id
                                        ? { ...item, subtitle: val }
                                        : item,
                                    ),
                                  }
                                : pg,
                            ),
                          );
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            setEditingCardId(null);
                            markSavedSoon();
                          }
                        }}
                        className="w-full rounded-lg border border-[#E2E7F0] bg-[#F8FAFC] px-2.5 py-1 text-[12.5px] text-[#5A6B82] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCardId(null);
                          markSavedSoon();
                        }}
                        className="rounded-lg bg-[#112D4E] px-3 py-1 text-[11px] font-bold text-white"
                      >
                        حفظ
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => {
                        if (card.hiddenAnswer) {
                          setPages((prev) =>
                            prev.map((pg, idx) =>
                              idx === pageIdx
                                ? {
                                    ...pg,
                                    cards: pg.cards.map((item) =>
                                      item.id === card.id
                                        ? { ...item, hiddenAnswer: false }
                                        : item,
                                    ),
                                  }
                                : pg,
                            ),
                          );
                        }
                      }}
                      className="text-center"
                    >
                      <p
                        className={`font-bold text-[#112D4E] ${
                          card.variant === "heading"
                            ? "text-[24px]"
                            : "text-[18px]"
                        } ${card.hiddenAnswer ? "blur-sm select-none" : ""}`}
                      >
                        {card.title}
                      </p>
                      {card.subtitle && (
                        <p
                          className={`mt-1 text-[12.5px] font-semibold text-[#5A6B82] ${
                            card.hiddenAnswer ? "blur-sm select-none" : ""
                          }`}
                        >
                          {card.subtitle}
                        </p>
                      )}
                      {card.hiddenAnswer && (
                        <span className="mt-1 inline-block rounded-full bg-[#FEF7E6] px-2.5 py-0.5 text-[10.5px] font-bold text-[#B45309]">
                          اضغط لإظهار الإجابة
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {currentPage.cards.length === 0 && currentPage.elements.length === 0 && (
            <div className="pointer-events-none text-center opacity-55">
              <p className="text-[18px] font-bold text-[#5A6B82]">
                صفحة {pageIdx + 1} جاهزة للرسم والشرح
              </p>
              <p className="text-[13px] text-[#7A8CA3] mt-1">
                اختر القلم، أضف بطاقة (+ بطاقة)، أو اختر قالباً من «قوالب الدرس» بالأعلى
              </p>
            </div>
          )}
        </div>

        {/* Full-bleed Interactive Drawing Layer */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            if (activeTool === "laser") setLaserPos(null);
          }}
          className={`fixed inset-0 z-10 w-full h-full touch-none ${
            activeTool === "select"
              ? "cursor-default"
              : activeTool === "text"
                ? "cursor-text"
                : activeTool === "laser"
                  ? "cursor-none"
                  : "cursor-crosshair"
          }`}
        />

        {/* Laser Dot Overlay */}
        {activeTool === "laser" && laserPos && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-20 w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E15B78]"
            style={{
              left: laserPos.x * (zoom / 100),
              top: laserPos.y * (zoom / 100),
              boxShadow:
                "0 0 0 5px rgba(225, 91, 120, 0.25), 0 0 18px 6px rgba(225, 91, 120, 0.55)",
            }}
          />
        )}

        {/* Inline RTL Text Overlay Input */}
        {pendingTextPos && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed z-30"
            style={{
              left: `clamp(16px, ${pendingTextPos.x * (zoom / 100) - 110}px, calc(100vw - 250px))`,
              top: `clamp(72px, ${pendingTextPos.y * (zoom / 100) - 20}px, calc(100vh - 120px))`,
            }}
          >
            <input
              ref={textInputRef}
              autoFocus
              type="text"
              dir="rtl"
              value={pendingTextValue}
              onChange={(e) => setPendingTextValue(e.target.value)}
              onBlur={() => {
                if (Date.now() - textOpenedAtRef.current < 180) {
                  requestAnimationFrame(() => textInputRef.current?.focus());
                  return;
                }
                commitPendingText();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitPendingText();
                if (e.key === "Escape") {
                  setPendingTextPos(null);
                  setPendingTextValue("");
                }
              }}
              placeholder="اكتب النص واضغط Enter..."
              className="min-w-[230px] rounded-xl border-2 border-[#3F72AF] bg-white px-3.5 py-2 text-[18px] font-bold text-[#112D4E] shadow-lg outline-none"
            />
          </div>
        )}
      </main>

      {/* 3. FLOATING BOTTOM TOOL DOCK */}
      {!isScreenShare && (
        <nav
          aria-label="أدوات السبورة"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 h-[60px] px-3 rounded-[22px] bg-white border border-[#E8EDF4] shadow-[0_10px_30px_rgba(17,45,78,0.08)] flex items-center gap-1.5 max-w-[96vw] overflow-x-auto"
        >
          {/* 8 Tool Icon Buttons */}
          <div className="flex items-center gap-1.5" role="group" aria-label="أدوات الرسم">
            {(
              [
                { id: "select", title: "تحديد (V)" },
                { id: "pen", title: "قلم (P)" },
                { id: "highlighter", title: "تظليل" },
                { id: "laser", title: "مؤشر ليزر (L)" },
                { id: "shapes", title: "أشكال" },
                { id: "text", title: "نص (T)" },
                { id: "eraser", title: "ممحاة (E)" },
                { id: "image", title: "إدراج صورة" },
              ] as const
            ).map((tool) => {
              const active = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  title={tool.title}
                  aria-label={tool.title}
                  aria-pressed={active}
                  onClick={() => {
                    if (tool.id === "image") {
                      fileInputRef.current?.click();
                    } else {
                      setActiveTool(tool.id);
                    }
                  }}
                  className={
                    active
                      ? "relative w-[42px] h-[42px] rounded-xl flex items-center justify-center bg-[#EBF3FA] text-[#112D4E] transition-colors cursor-pointer shrink-0"
                      : "relative w-[42px] h-[42px] rounded-xl flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] transition-colors cursor-pointer shrink-0"
                  }
                >
                  {tool.id === "select" && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 3l14 9-7 1.5L9.5 20 5 3z" />
                    </svg>
                  )}
                  {tool.id === "pen" && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  )}
                  {tool.id === "highlighter" && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m9 11-6 6v3h9l3-3" />
                      <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
                    </svg>
                  )}
                  {tool.id === "laser" && (
                    <>
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="7" />
                        <path d="M12 2v3" />
                        <path d="M12 19v3" />
                        <path d="M2 12h3" />
                        <path d="M19 12h3" />
                      </svg>
                      <span className="w-2 h-2 rounded-full bg-[#E15B78] absolute" aria-hidden="true" />
                    </>
                  )}
                  {tool.id === "shapes" && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="9" height="9" rx="2" />
                      <circle cx="16.5" cy="16.5" r="4.5" />
                    </svg>
                  )}
                  {tool.id === "text" && (
                    <span className="text-[19px] font-bold leading-none">أ</span>
                  )}
                  {tool.id === "eraser" && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
                      <path d="M22 21H7" />
                      <path d="m5 11 9 9" />
                    </svg>
                  )}
                  {tool.id === "image" && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7" />
                      <line x1="16" x2="22" y1="5" y2="5" />
                      <line x1="19" x2="19" y1="2" y2="8" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>

          <span className="w-px h-7 bg-[#E8EDF4] mx-1.5 shrink-0" aria-hidden="true" />

          {/* 4 Ink Color Swatch Circles */}
          <div className="flex items-center gap-2.5 px-1 shrink-0" role="group" aria-label="لون القلم">
            {INK_COLORS.map((c) => {
              const active = inkColor === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  aria-label={c.label}
                  aria-pressed={active}
                  onClick={() => setInkColor(c.hex)}
                  className="w-5 h-5 rounded-full transition-transform hover:scale-110 cursor-pointer"
                  style={{
                    backgroundColor: c.hex,
                    boxShadow: active
                      ? "0 0 0 2px #FFFFFF, 0 0 0 4px #3F72AF"
                      : undefined,
                  }}
                />
              );
            })}
          </div>

          {/* 3 Stroke Thickness Dots */}
          <div className="flex items-center gap-1.5 px-1.5 shrink-0" role="group" aria-label="سُمك الخط">
            {(
              [
                { id: "sm", label: "خط رفيع", dot: "w-1.5 h-1.5" },
                { id: "md", label: "خط متوسط", dot: "w-2.5 h-2.5" },
                { id: "lg", label: "خط عريض", dot: "w-3.5 h-3.5" },
              ] as const
            ).map((s) => {
              const active = strokeSize === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  title={s.label}
                  aria-label={s.label}
                  onClick={() => setStrokeSize(s.id)}
                  className={
                    active
                      ? "w-7 h-7 rounded-lg flex items-center justify-center bg-[#EBF3FA] cursor-pointer"
                      : "w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#F4F8FD] cursor-pointer"
                  }
                >
                  <span
                    className={`${s.dot} rounded-full ${
                      active ? "bg-[#112D4E]" : "bg-[#5A6B82]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span className="w-px h-7 bg-[#E8EDF4] mx-1.5 shrink-0" aria-hidden="true" />

          {/* Undo, Redo & Clear */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              title="تراجع (Ctrl+Z)"
              aria-label="تراجع"
              disabled={currentPage.elements.length === 0}
              onClick={handleUndo}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] disabled:opacity-40 cursor-pointer transition-colors"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
              </svg>
            </button>
            <button
              type="button"
              title="إعادة (Ctrl+Shift+Z)"
              aria-label="إعادة"
              disabled={currentPage.redoStack.length === 0}
              onClick={handleRedo}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] disabled:opacity-40 cursor-pointer transition-colors"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 14 5-5-5-5" />
                <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" />
              </svg>
            </button>
            <button
              type="button"
              title="مسح السبورة"
              aria-label="مسح السبورة"
              onClick={handleClear}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#E15B78] hover:bg-[#FFF5F7] cursor-pointer transition-colors"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          </div>
        </nav>
      )}

      {/* 4. BOTTOM CORNERS: Watermark & Zoom Capsule */}
      <div className="fixed bottom-6 right-6 z-20 pointer-events-none opacity-45">
        <img
          src="/images/makan-logo.png"
          alt="مكان"
          className="h-8 w-auto object-contain"
        />
      </div>

      {!isScreenShare && (
        <div className="fixed bottom-6 left-6 z-30 h-10 px-1.5 rounded-[14px] bg-white border border-[#E8EDF4] shadow-[0_10px_30px_rgba(17,45,78,0.08)] flex items-center gap-1">
          <button
            type="button"
            title="تصغير"
            aria-label="تصغير"
            onClick={() => setZoom((z) => Math.max(60, z - 10))}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            title="إعادة ضبط التكبير إلى 100%"
            className="text-[12.5px] font-bold text-[#112D4E] px-2 tabular-nums cursor-pointer"
          >
            {zoom}%
          </button>
          <button
            type="button"
            title="تكبير"
            aria-label="تكبير"
            onClick={() => setZoom((z) => Math.min(160, z + 10))}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F8FD] cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
          </button>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-6 z-50 px-4 py-2.5 rounded-full bg-[#112D4E] text-white text-[13px] font-semibold shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
