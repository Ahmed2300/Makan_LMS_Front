"use client";

import { useEffect, useState } from "react";
import { getYoutubeThumbnailUrl } from "@/lib/videoEmbed";

interface VideoThumbnailImgProps {
  videoUrl?: string | null;
  fallbackSrc: string;
  alt: string;
  className?: string;
}

export function VideoThumbnailImg({
  videoUrl,
  fallbackSrc,
  alt,
  className = "block h-full w-full object-cover",
}: VideoThumbnailImgProps) {
  const maxresUrl = getYoutubeThumbnailUrl(videoUrl, "maxresdefault");
  const hqUrl = getYoutubeThumbnailUrl(videoUrl, "hqdefault");

  const [stage, setStage] = useState<"maxres" | "hq" | "fallback">(
    maxresUrl ? "maxres" : "fallback",
  );

  useEffect(() => {
    setStage(maxresUrl ? "maxres" : "fallback");
  }, [maxresUrl, fallbackSrc]);

  const activeSrc =
    stage === "maxres" && maxresUrl
      ? maxresUrl
      : stage === "hq" && hqUrl
        ? hqUrl
        : fallbackSrc;

  return (
    <img
      src={activeSrc}
      alt={alt}
      onLoad={(e) => {
        if (stage === "maxres" && e.currentTarget.naturalWidth <= 120) {
          setStage(hqUrl ? "hq" : "fallback");
        }
      }}
      onError={() => {
        if (stage === "maxres") {
          setStage(hqUrl ? "hq" : "fallback");
        } else if (stage === "hq") {
          setStage("fallback");
        }
      }}
      className={className}
    />
  );
}
