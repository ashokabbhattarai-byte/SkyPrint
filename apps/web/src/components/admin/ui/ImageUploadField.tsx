"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Check,
  ImagePlus,
  Link2,
  RotateCw,
  SlidersHorizontal,
  Trash2,
  Undo2,
  UploadCloud,
} from "lucide-react";

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  allowAdjust?: boolean;
}

async function compressFileToWebPDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable."));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/webp", 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function renderAdjustedWebPDataUrl(
  src: string,
  opts: {
    zoom: number;
    panX: number;
    panY: number;
    rotate: number;
    brightness: number;
    contrast: number;
  }
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    if (src.startsWith("http")) {
      img.crossOrigin = "anonymous";
    }
    img.onerror = () => reject(new Error("Unable to load image for adjustment."));
    img.onload = () => {
      const outW = 1440;
      const outH = 900;
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable."));

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, outW, outH);
      ctx.filter = `brightness(${opts.brightness}%) contrast(${opts.contrast}%)`;

      const rad = (opts.rotate * Math.PI) / 180;
      const isSwapped = opts.rotate % 180 !== 0;
      const srcW = isSwapped ? img.height : img.width;
      const srcH = isSwapped ? img.width : img.height;

      const coverScale = Math.max(outW / srcW, outH / srcH) * opts.zoom;
      const drawW = img.width * coverScale;
      const drawH = img.height * coverScale;

      const scaledW = srcW * coverScale;
      const scaledH = srcH * coverScale;
      const maxOffsetX = Math.max(0, (scaledW - outW) / 2);
      const maxOffsetY = Math.max(0, (scaledH - outH) / 2);
      const offsetX = ((50 - opts.panX) / 50) * maxOffsetX;
      const offsetY = ((50 - opts.panY) / 50) * maxOffsetY;

      ctx.save();
      ctx.translate(outW / 2 + offsetX, outH / 2 + offsetY);
      ctx.rotate(rad);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      try {
        resolve(canvas.toDataURL("image/webp", 0.88));
      } catch {
        reject(
          new Error(
            "External image host blocks pixel editing. Upload the file directly to adjust it."
          )
        );
      }
    };
    img.src = src;
  });
}

export function ImageUploadField({
  label = "Photo / Image",
  value,
  onChange,
  allowAdjust = true,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustError, setAdjustError] = useState("");

  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(50);
  const [panY, setPanY] = useState(50);
  const [rotate, setRotate] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);

  const resetAdjustments = () => {
    setZoom(1);
    setPanX(50);
    setPanY(50);
    setRotate(0);
    setBrightness(100);
    setContrast(100);
    setAdjustError("");
  };

  const handleFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    setProcessing(true);
    setAdjustError("");
    try {
      const dataUrl = await compressFileToWebPDataUrl(file);
      onChange(dataUrl);
      resetAdjustments();
      toast.success("Photo ready for preview. Click Save / Add to upload.");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to process image."
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleApplyAdjust = async () => {
    if (!value) return;
    setProcessing(true);
    setAdjustError("");
    try {
      const dataUrl = await renderAdjustedWebPDataUrl(value, {
        zoom,
        panX,
        panY,
        rotate,
        brightness,
        contrast,
      });
      onChange(dataUrl);
      resetAdjustments();
      setAdjustOpen(false);
      toast.success("Crop & tone applied to preview.");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not apply adjustments.";
      setAdjustError(msg);
      toast.error(msg);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-heading">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowUrlInput((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>{showUrlInput ? "Hide URL" : "Paste URL"}</span>
          </button>

          {allowAdjust && value && (
            <button
              type="button"
              onClick={() => setAdjustOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{adjustOpen ? "Hide Adjuster" : "Adjust & Crop"}</span>
            </button>
          )}
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`relative flex min-h-[196px] cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border-2 border-dashed text-center transition-colors ${
          dragging
            ? "border-brand bg-brand/8"
            : "border-slate-300 bg-surface-subtle hover:border-brand/60 hover:bg-surface"
        }`}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Selected preview"
              className="h-52 w-full object-cover"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/45 p-4 text-white opacity-0 transition-opacity hover:opacity-100">
              <UploadCloud className="h-6 w-6" />
              <p className="text-xs font-semibold">
                {processing
                  ? "Preparing WebP preview..."
                  : "Drop a new photo or click to replace"}
              </p>
              <span className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-brand-action px-3.5 py-1 text-xs font-semibold text-white shadow-xs">
                <ImagePlus className="h-3.5 w-3.5" />
                <span>Replace Image</span>
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-8">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-brand">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-heading">
                {processing
                  ? "Preparing WebP preview..."
                  : "Drag & drop your photo here, or click to browse"}
              </p>
              <p className="text-xs text-body/65">
                Supports JPG, PNG, WebP, and AVIF. Uploaded to Supabase Storage when you save.
              </p>
            </div>
            <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-brand-action px-4 py-1.5 text-xs font-semibold text-white shadow-xs">
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Select Image</span>
            </span>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>

      {value && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-2 text-xs">
          <span className="truncate font-medium text-heading">
            {value.startsWith("data:")
              ? "Photo staged for upload (uploads to Supabase on Save)"
              : value}
          </span>
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-red-600 hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      )}

      {showUrlInput && (
        <input
          type="text"
          value={value.startsWith("data:") ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste image URL (/images/... or https://...)"
          className="min-h-[42px] w-full rounded-md border border-border-subtle bg-surface px-3 py-2 text-base text-body sm:text-xs"
        />
      )}

      {allowAdjust && adjustOpen && value && (
        <div className="space-y-4 rounded-xl border border-brand/25 bg-surface-subtle p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[240px_1fr]">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-heading uppercase">
                16:10 Frame Preview
              </p>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-subtle bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt="Adjustment preview"
                  style={{
                    objectPosition: `${panX}% ${panY}%`,
                    transform: `scale(${zoom}) rotate(${rotate}deg)`,
                    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                  }}
                  className="h-full w-full object-cover transition-transform duration-150"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-medium text-heading">
                <span>Zoom ({zoom.toFixed(2)}x)</span>
                <input
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-heading">
                <span>Horizontal Focus ({panX}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={panX}
                  onChange={(e) => setPanX(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-heading">
                <span>Vertical Focus ({panY}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={panY}
                  onChange={(e) => setPanY(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-heading">
                <span>Brightness ({brightness}%)</span>
                <input
                  type="range"
                  min={70}
                  max={130}
                  step={2}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-heading">
                <span>Contrast ({contrast}%)</span>
                <input
                  type="range"
                  min={70}
                  max={130}
                  step={2}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </label>

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => setRotate((r) => (r + 90) % 360)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3 text-xs font-semibold text-heading hover:border-brand"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Rotate ({rotate}°)</span>
                </button>
                <button
                  type="button"
                  onClick={resetAdjustments}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3 text-xs font-semibold text-heading hover:bg-surface-muted"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {adjustError && (
            <p className="text-xs font-medium text-red-600">{adjustError}</p>
          )}

          <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
            <button
              type="button"
              disabled={processing}
              onClick={() => void handleApplyAdjust()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-brand-action px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{processing ? "Applying..." : "Apply Crop & Tone"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
