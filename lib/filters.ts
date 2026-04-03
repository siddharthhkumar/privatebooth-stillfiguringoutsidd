export type FilterStyle = "classic" | "cinematic" | "minimal";

export function applyFilter(
  sourceCanvas: HTMLCanvasElement,
  style: FilterStyle
): string {
  const canvas = document.createElement("canvas");
  canvas.width = sourceCanvas.width;
  canvas.height = sourceCanvas.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(sourceCanvas, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  if (style === "classic") {
    // Greyscale + contrast boost
    for (let i = 0; i < data.length; i += 4) {
      const avg = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      // contrast: (val - 128) * factor + 128
      const contrasted = (avg - 128) * 1.3 + 128;
      const clamped = Math.max(0, Math.min(255, contrasted));
      data[i] = clamped;
      data[i + 1] = clamped;
      data[i + 2] = clamped;
    }
  } else if (style === "cinematic") {
    // Warm sepia-tint + mild contrast
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      data[i] = Math.min(255, r * 0.85 + g * 0.12 + b * 0.03 + 20);
      data[i + 1] = Math.min(255, r * 0.05 + g * 0.84 + b * 0.11 + 5);
      data[i + 2] = Math.min(255, r * 0.02 + g * 0.08 + b * 0.75);
    }
  } else if (style === "minimal") {
    // Soft desaturate + brightness lift
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const avg = 0.299 * r + 0.587 * g + 0.114 * b;
      // Blend 60% desaturated with original, then lift
      const blendR = r * 0.4 + avg * 0.6 + 15;
      const blendG = g * 0.4 + avg * 0.6 + 15;
      const blendB = b * 0.4 + avg * 0.6 + 15;
      data[i] = Math.min(255, blendR);
      data[i + 1] = Math.min(255, blendG);
      data[i + 2] = Math.min(255, blendB);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}

export function imageToCanvas(src: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      // Cap at 1200px for performance
      const maxDim = 1200;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Draws a rounded rectangle on a canvas context.
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  w: number, h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/**
 * Builds a proper polaroid photo strip.
 *
 * Layout per card (portrait polaroid):
 *   ┌─────────────────────┐
 *   │  14px top/side pad  │
 *   │  ┌───────────────┐  │
 *   │  │  SQUARE PHOTO │  │  ← square crop, fills card width
 *   │  └───────────────┘  │
 *   │  52px bottom area   │  ← brand name + date
 *   └─────────────────────┘
 */
export async function buildStripWithFilter(
  frames: string[],
  style: FilterStyle
): Promise<string> {
  // ── 1. Filter every frame ─────────────────────────────────
  const filtered: string[] = [];
  for (const src of frames) {
    const c = await imageToCanvas(src);
    filtered.push(applyFilter(c, style));
  }

  // ── 2. Polaroid card dimensions ───────────────────────────
  const PAD_SIDE = 14;          // left/right/top padding inside card
  const FOOT_H   = 56;          // bottom polaroid footer height
  const PHOTO_W  = 280;         // photo display width (square crop)
  const PHOTO_H  = 280;         // photo display height (square)
  const CARD_W   = PHOTO_W + PAD_SIDE * 2;                 // 308
  const CARD_H   = PAD_SIDE + PHOTO_H + FOOT_H;            // 350
  const CARD_R   = 3;           // card corner radius

  // ── 3. Strip canvas dimensions ────────────────────────────
  const STRIP_PAD = 28;         // outer padding
  const GAP       = 14;         // gap between cards
  const BRAND_H   = 48;         // bottom strip branding area
  const n = frames.length;

  const stripW = CARD_W + STRIP_PAD * 2;                          // 364
  const stripH = STRIP_PAD + n * CARD_H + (n - 1) * GAP + BRAND_H; // varies

  const strip = document.createElement("canvas");
  strip.width  = stripW;
  strip.height = stripH;
  const ctx = strip.getContext("2d")!;

  // ── 4. Strip background — warm cream ─────────────────────
  ctx.fillStyle = "#f5f0e8";
  ctx.fillRect(0, 0, stripW, stripH);

  // Subtle edge vignette on the strip
  const grad = ctx.createLinearGradient(0, 0, 0, stripH);
  grad.addColorStop(0,   "rgba(180,160,130,0.08)");
  grad.addColorStop(0.5, "rgba(0,0,0,0)");
  grad.addColorStop(1,   "rgba(180,160,130,0.12)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, stripW, stripH);

  // ── 5. Draw each polaroid card ────────────────────────────
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });

  const PHRASES = [
    "you were here \u266a",
    "forever in a frame",
    "real \u0026 remembered",
    "this moment chose you",
    "hold onto this one \u2665",
    "some things last",
  ];
  // Pick a phrase consistently per strip
  const phrase = PHRASES[Math.floor(n * 1.618) % PHRASES.length];

  for (let i = 0; i < n; i++) {
    const cardX = STRIP_PAD;
    const cardY = STRIP_PAD + i * (CARD_H + GAP);

    // Card shadow
    ctx.save();
    ctx.shadowColor  = "rgba(100,80,60,0.25)";
    ctx.shadowBlur   = 18;
    ctx.shadowOffsetY = 4;
    roundRect(ctx, cardX, cardY, CARD_W, CARD_H, CARD_R);
    ctx.fillStyle = "#fefcf8";  // warm white
    ctx.fill();
    ctx.restore();

    // Card border (very subtle)
    ctx.save();
    roundRect(ctx, cardX, cardY, CARD_W, CARD_H, CARD_R);
    ctx.strokeStyle = "rgba(180,160,130,0.3)";
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.restore();

    // Photo — cropped to square, centered
    const photoX = cardX + PAD_SIDE;
    const photoY = cardY + PAD_SIDE;

    await new Promise<void>((res) => {
      const img = new Image();
      img.onload = () => {
        // Square crop: take the center square of the source image
        const srcMin    = Math.min(img.naturalWidth, img.naturalHeight);
        const srcX      = (img.naturalWidth  - srcMin) / 2;
        const srcY      = (img.naturalHeight - srcMin) / 2;

        ctx.save();
        // Clip to photo area
        ctx.beginPath();
        ctx.rect(photoX, photoY, PHOTO_W, PHOTO_H);
        ctx.clip();
        ctx.drawImage(img, srcX, srcY, srcMin, srcMin, photoX, photoY, PHOTO_W, PHOTO_H);
        ctx.restore();

        // Thin photo border
        ctx.strokeStyle = "rgba(180,160,130,0.25)";
        ctx.lineWidth = 0.5;
        ctx.strokeRect(photoX, photoY, PHOTO_W, PHOTO_H);

        // ── Footer: cute uplifting phrase ───────────────
        const footCenterX = cardX + CARD_W / 2;
        const footY       = cardY + PAD_SIDE + PHOTO_H + FOOT_H / 2 - 2;
        ctx.font = "italic 300 11px Georgia, serif";
        ctx.fillStyle = "rgba(160,140,120,0.85)";
        ctx.textAlign = "center";
        ctx.fillText(phrase, footCenterX, footY);

        res();
      };
      img.src = filtered[i];
    });
  }

  // ── 6. Bottom strip rule ─────────────────────────────────
  ctx.strokeStyle = "rgba(180,160,130,0.2)";
  ctx.lineWidth = 0.5;
  ctx.strokeRect(STRIP_PAD, STRIP_PAD, CARD_W, n * (CARD_H + GAP) - GAP);

  return strip.toDataURL("image/png");
}
