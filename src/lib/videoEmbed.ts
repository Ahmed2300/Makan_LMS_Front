export function getYoutubeVideoId(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id || null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (url.pathname.startsWith("/embed/")) {
        return url.pathname.replace("/embed/", "").split("/")[0] || null;
      }
      if (url.pathname.startsWith("/shorts/")) {
        return url.pathname.replace("/shorts/", "").split("/")[0] || null;
      }
      return url.searchParams.get("v") || null;
    }
  } catch {
    return null;
  }

  return null;
}

export function getYoutubeThumbnailUrl(
  rawUrl?: string | null,
  quality: "maxresdefault" | "hqdefault" = "hqdefault",
): string | null {
  const id = getYoutubeVideoId(rawUrl);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${quality}.jpg`;
}

export function toEmbedVideoUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const ytId = getYoutubeVideoId(trimmed);
  if (ytId) {
    return `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0`;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const segments = url.pathname.split("/").filter(Boolean);
      const id = segments[segments.length - 1];
      return id && /^\d+$/.test(id)
        ? `https://player.vimeo.com/video/${id}?autoplay=1`
        : null;
    }
  } catch {
    return null;
  }

  return null;
}
