export async function cropFramedWebP(
  src: string,
  ratio: "16/10" | "4/3" | "1/1",
  zoom: number,
  panX: number,
  panY: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    if (src.startsWith("http")) {
      img.crossOrigin = "anonymous";
    }
    img.onerror = () => reject(new Error("Unable to frame image."));
    img.onload = () => {
      const outW = 1440;
      const outH = ratio === "1/1" ? 1440 : ratio === "4/3" ? 1080 : 900;
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable."));

      const coverScale = Math.max(outW / img.width, outH / img.height) * zoom;
      const drawW = img.width * coverScale;
      const drawH = img.height * coverScale;
      const maxOffsetX = Math.max(0, (drawW - outW) / 2);
      const maxOffsetY = Math.max(0, (drawH - outH) / 2);
      const offsetX = ((50 - panX) / 50) * maxOffsetX;
      const offsetY = ((50 - panY) / 50) * maxOffsetY;

      ctx.drawImage(
        img,
        outW / 2 - drawW / 2 + offsetX,
        outH / 2 - drawH / 2 + offsetY,
        drawW,
        drawH
      );

      try {
        resolve(canvas.toDataURL("image/webp", 0.88));
      } catch {
        resolve(src);
      }
    };
    img.src = src;
  });
}
