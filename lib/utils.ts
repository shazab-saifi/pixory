import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Collection, VideoData } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createDownloadFilename({
  id,
  creatorName,
  isVideo = false,
}: {
  id: number;
  creatorName: string;
  isVideo?: boolean;
}) {
  const safeCreatorName =
    creatorName
      .trim()
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "creator";

  return `pixory-${id}-${safeCreatorName}.${isVideo ? "mp4" : "jpg"}`;
}

function getServerFilename(contentDisposition: string | null) {
  if (!contentDisposition) return undefined;

  const encodedFilenameMatch = contentDisposition.match(
    /filename\*=(?:UTF-8'[^']*')?([^;]+)/i
  );
  const filenameMatch = contentDisposition.match(
    /filename=(?:"([^"]+)"|([^;\s]+))/i
  );
  let filename = filenameMatch?.[1] || filenameMatch?.[2];

  if (encodedFilenameMatch) {
    try {
      filename = decodeURIComponent(encodedFilenameMatch[1]);
    } catch {
      filename = encodedFilenameMatch[1];
    }
  }

  return (
    filename?.replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-").trim() || undefined
  );
}

export async function handleDownload({
  url,
  filename,
  onStart,
}: {
  url: string;
  filename?: string;
  onStart?: () => void;
}) {
  const data = await fetch(url);
  const blob = await data.blob();
  const dataURL = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = dataURL;
  link.download =
    getServerFilename(data.headers.get("content-disposition")) ||
    filename ||
    "pixory-download";
  document.body.appendChild(link);
  link.click();
  onStart?.();
  document.body.removeChild(link);

  URL.revokeObjectURL(dataURL);
}

export async function fetchCollection(): Promise<Collection[]> {
  const res = await fetch("/api/collections");
  if (!res.ok) {
    throw new Error("Failed to fetch collection!");
  }
  return res.json();
}

export function findVideoFile(video: VideoData) {
  const videoFile =
    video.video_files.find(
      (file) => file.quality === "sd" && file.file_type === "video/mp4"
    ) || video.video_files[0];

  const hdVideoFIle =
    video.video_files.find(
      (file) => file.quality === "hd" && file.file_type === "video/mp4"
    ) || video.video_files[0];

  return { videoFile, hdVideoFIle };
}

export const isTouchDevice =
  typeof window !== "undefined"
    ? window.matchMedia("(pointer: coarse)").matches
    : false;
