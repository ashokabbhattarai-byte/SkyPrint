"use client";

import { useEffect, useRef, useState } from "react";

interface UseFrameSequenceOptions {
  totalFrames: number;
  basePath: string;
  extension?: string;
  enabled?: boolean;
}

/**
 * Module-level image & in-flight request caches prevent duplicate or
 * aborted frame requests during React StrictMode remounts and route changes.
 */
const decodedFrameCache = new Map<string, HTMLImageElement>();
const inFlightFrameLoads = new Map<string, Promise<HTMLImageElement | null>>();

function loadImageOnce(src: string): Promise<HTMLImageElement | null> {
  const cached = decodedFrameCache.get(src);
  if (cached) return Promise.resolve(cached);

  const existing = inFlightFrameLoads.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      decodedFrameCache.set(src, img);
      inFlightFrameLoads.delete(src);
      resolve(img);
    };
    img.onerror = () => {
      inFlightFrameLoads.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  inFlightFrameLoads.set(src, promise);
  return promise;
}

export function useFrameSequencePreloader({
  totalFrames,
  basePath,
  extension = "webp",
  enabled = true,
}: UseFrameSequenceOptions) {
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const [loadedCount, setLoadedCount] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || totalFrames <= 0) return;

    let cancelled = false;

    const getSrc = (index: number) => {
      const padded = String(index + 1).padStart(5, "0");
      return `${basePath}/frame-${padded}.${extension}`;
    };

    // Hydrate immediately from module cache if frames were already decoded
    const nextImages: (HTMLImageElement | null)[] = new Array(totalFrames).fill(null);
    let initialLoaded = 0;
    for (let i = 0; i < totalFrames; i++) {
      const cached = decodedFrameCache.get(getSrc(i));
      if (cached) {
        nextImages[i] = cached;
        initialLoaded++;
      }
    }
    imagesRef.current = nextImages;

    const loadFrame = async (index: number) => {
      if (cancelled || imagesRef.current[index]) return;
      const img = await loadImageOnce(getSrc(index));
      if (cancelled) return;
      if (img) {
        imagesRef.current[index] = img;
        if (index === 0) setFirstFrameReady(true);
        setLoadedCount((c) => Math.min(totalFrames, c + 1));
      } else if (index === 0) {
        setFailed(true);
      }
    };

    // Prioritize first frame + key keyframes (0, 25%, 50%, 75%, 100%)
    const priorityIndices = Array.from(
      new Set([
        0,
        1,
        2,
        Math.floor(totalFrames * 0.25),
        Math.floor(totalFrames * 0.5),
        Math.floor(totalFrames * 0.75),
        totalFrames - 1,
      ])
    ).filter((i) => i >= 0 && i < totalFrames);

    const remainingIndices = Array.from({ length: totalFrames }, (_, i) => i).filter(
      (i) => !priorityIndices.includes(i)
    );

    (async () => {
      await Promise.resolve();
      if (initialLoaded > 0 && !cancelled) {
        setLoadedCount(initialLoaded);
        if (nextImages[0]) setFirstFrameReady(true);
      }
      await Promise.all(priorityIndices.map(loadFrame));
      const batchSize = 6;
      for (let i = 0; i < remainingIndices.length; i += batchSize) {
        if (cancelled) break;
        const batch = remainingIndices.slice(i, i + batchSize);
        await Promise.all(batch.map(loadFrame));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [totalFrames, basePath, extension, enabled]);

  const getNearestFrame = (index: number): HTMLImageElement | null => {
    const clamped = Math.max(0, Math.min(totalFrames - 1, index));
    if (imagesRef.current[clamped]) return imagesRef.current[clamped];
    for (let offset = 1; offset < totalFrames; offset++) {
      if (clamped - offset >= 0 && imagesRef.current[clamped - offset]) {
        return imagesRef.current[clamped - offset];
      }
      if (clamped + offset < totalFrames && imagesRef.current[clamped + offset]) {
        return imagesRef.current[clamped + offset];
      }
    }
    return null;
  };

  return {
    loadedCount,
    firstFrameReady,
    failed,
    getNearestFrame,
    progressRatio: totalFrames > 0 ? loadedCount / totalFrames : 0,
  };
}
