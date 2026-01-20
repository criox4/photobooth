/**
 * Export utilities for rendering photostrips to downloadable images
 *
 * Uses canvas-based rendering with CSS filter support via context-filter-polyfill.
 * Supports all 4 layout types and renders photos, background, and caption text.
 */

// Side-effect import for Safari ctx.filter support
import 'context-filter-polyfill';

import { getLayoutById, type StripLayoutId } from './strip-layouts';
import { getCaptionFontSize, type CaptionStyle } from './caption-styles';

/**
 * Options for exporting a photostrip
 */
export interface ExportOptions {
  /** Array of 4 photo data URLs */
  photos: string[];
  /** CSS filter string to apply to photos */
  cssFilter: string;
  /** Background color in any valid CSS format */
  backgroundColor: string;
  /** Optional caption text */
  caption?: string;
  /** CSS font-family value (may include CSS variable) */
  captionFontFamily: string;
  /** Caption styling configuration */
  captionStyle: CaptionStyle;
  /** Layout type for photo arrangement */
  layout: StripLayoutId;
}

/**
 * Supported export file formats
 */
export type ExportFormat = 'png' | 'jpg';

/**
 * Export width in pixels (high quality for social sharing)
 */
const EXPORT_WIDTH = 1200;

/**
 * JPEG compression quality (0.9 = 90%)
 */
const JPEG_QUALITY = 0.9;

/**
 * localStorage key for daily download counter
 */
const COUNTER_KEY = 'photobooth-download-counter';

/**
 * Reference preview width for scaling calculations
 */
const PREVIEW_REFERENCE_WIDTH = 400;

/**
 * Position data for a photo on the canvas
 */
interface PhotoPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Daily download counter data structure
 */
interface DownloadCounterData {
  date: string;
  count: number;
}

/**
 * Load an image from a source URL
 *
 * @param src - Image source (data URL or regular URL)
 * @returns Promise resolving to loaded HTMLImageElement
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

/**
 * Calculate photo positions for a given layout
 *
 * Each layout arranges 4 photos within the canvas content area
 * (canvas size minus padding on all sides).
 *
 * @param layout - Layout type identifier
 * @param canvasWidth - Total canvas width in pixels
 * @param canvasHeight - Total canvas height in pixels
 * @param padding - Padding around the strip edges
 * @param gap - Gap between photos
 * @returns Array of 4 PhotoPosition objects
 *
 * Layout calculations (all positions relative to padding):
 *
 * **classic** (aspect ratio 1:3)
 * - 4 photos stacked vertically, each full width
 * - Photo height = (contentHeight - 3*gap) / 4
 * - No horizontal gaps, vertical gaps between photos
 * - Photos fill: [0-24.25%], [24.25-49.5%], [49.5-74.75%], [74.75-100%] of height
 *
 * **grid** (aspect ratio 3:4)
 * - 2x2 grid, each photo fills one quadrant
 * - Photo size = ((contentWidth - gap) / 2) x ((contentHeight - gap) / 2)
 * - Positions: [top-left, top-right, bottom-left, bottom-right]
 *
 * **big-small** (aspect ratio 3:4)
 * - First photo: 66.6% width, full height (left side)
 * - Photos 2-4: 33.3% width, stacked vertically on right
 * - Small photo height = (contentHeight - 2*gap) / 3
 *
 * **side-by-side** (aspect ratio 1:2)
 * - 2 columns, 2 photos each
 * - Photo size = ((contentWidth - gap) / 2) x ((contentHeight - gap) / 2)
 * - Left column: photos 1, 2 (top, bottom)
 * - Right column: photos 3, 4 (top, bottom)
 */
function calculatePhotoPositions(
  layout: StripLayoutId,
  canvasWidth: number,
  canvasHeight: number,
  padding: number,
  gap: number
): PhotoPosition[] {
  const contentWidth = canvasWidth - padding * 2;
  const contentHeight = canvasHeight - padding * 2;

  switch (layout) {
    case 'classic': {
      // 4 photos stacked vertically, equal height, full width
      const photoHeight = (contentHeight - gap * 3) / 4;
      return [0, 1, 2, 3].map((i) => ({
        x: padding,
        y: padding + i * (photoHeight + gap),
        width: contentWidth,
        height: photoHeight,
      }));
    }

    case 'grid': {
      // 2x2 grid arrangement
      const photoWidth = (contentWidth - gap) / 2;
      const photoHeight = (contentHeight - gap) / 2;
      return [
        { x: padding, y: padding, width: photoWidth, height: photoHeight },
        { x: padding + photoWidth + gap, y: padding, width: photoWidth, height: photoHeight },
        { x: padding, y: padding + photoHeight + gap, width: photoWidth, height: photoHeight },
        { x: padding + photoWidth + gap, y: padding + photoHeight + gap, width: photoWidth, height: photoHeight },
      ];
    }

    case 'big-small': {
      // First photo 2/3 width full height, remaining 3 stacked in 1/3 width
      const bigWidth = (contentWidth - gap) * (2 / 3);
      const smallWidth = contentWidth - bigWidth - gap;
      const smallHeight = (contentHeight - gap * 2) / 3;
      return [
        { x: padding, y: padding, width: bigWidth, height: contentHeight },
        { x: padding + bigWidth + gap, y: padding, width: smallWidth, height: smallHeight },
        { x: padding + bigWidth + gap, y: padding + smallHeight + gap, width: smallWidth, height: smallHeight },
        { x: padding + bigWidth + gap, y: padding + smallHeight * 2 + gap * 2, width: smallWidth, height: smallHeight },
      ];
    }

    case 'side-by-side': {
      // 2 columns with 2 photos each
      const photoWidth = (contentWidth - gap) / 2;
      const photoHeight = (contentHeight - gap) / 2;
      return [
        { x: padding, y: padding, width: photoWidth, height: photoHeight },
        { x: padding, y: padding + photoHeight + gap, width: photoWidth, height: photoHeight },
        { x: padding + photoWidth + gap, y: padding, width: photoWidth, height: photoHeight },
        { x: padding + photoWidth + gap, y: padding + photoHeight + gap, width: photoWidth, height: photoHeight },
      ];
    }

    default: {
      // Fallback to classic layout with warning
      console.warn(`Unknown layout "${layout}", falling back to classic`);
      const photoHeight = (contentHeight - gap * 3) / 4;
      return [0, 1, 2, 3].map((i) => ({
        x: padding,
        y: padding + i * (photoHeight + gap),
        width: contentWidth,
        height: photoHeight,
      }));
    }
  }
}

/**
 * Resolve a CSS variable font-family to its computed value
 *
 * Canvas ctx.font doesn't understand CSS variables, so we need to
 * extract the computed font family from the document.
 *
 * @param cssVar - CSS font-family value (may contain var())
 * @returns Resolved font family string for canvas
 */
function resolveFontFamily(cssVar: string): string {
  // If it's a CSS variable, extract the variable name and get computed value
  const varMatch = cssVar.match(/var\((--[\w-]+)\)/);
  if (varMatch) {
    const variableName = varMatch[1];
    const computed = getComputedStyle(document.documentElement).getPropertyValue(variableName);
    if (computed && computed.trim()) {
      return computed.trim();
    }
  }

  // Not a variable or couldn't resolve - return as-is or fallback
  if (cssVar && !cssVar.includes('var(')) {
    return cssVar;
  }

  return 'system-ui, sans-serif';
}

/**
 * Draw caption text on the canvas
 *
 * @param ctx - Canvas 2D rendering context
 * @param text - Caption text to render
 * @param fontFamily - CSS font-family value
 * @param style - Caption style configuration
 * @param canvas - Canvas element for dimension reference
 */
function drawCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontFamily: string,
  style: CaptionStyle,
  canvas: HTMLCanvasElement
): void {
  const baseFontSize = getCaptionFontSize(style.size);
  const scale = canvas.width / PREVIEW_REFERENCE_WIDTH;
  const scaledFontSize = Math.round(baseFontSize * scale);
  const padding = Math.round(12 * scale);

  // Resolve CSS variable to actual font name
  const resolvedFont = resolveFontFamily(fontFamily);

  ctx.font = `${scaledFontSize}px ${resolvedFont}`;
  ctx.fillStyle = 'oklch(0.98 0.01 280)'; // Light text for dark background
  ctx.textAlign = style.alignment;
  ctx.textBaseline = style.position === 'top' ? 'top' : 'bottom';

  // Calculate x position based on alignment
  let x: number;
  switch (style.alignment) {
    case 'left':
      x = padding;
      break;
    case 'right':
      x = canvas.width - padding;
      break;
    default:
      x = canvas.width / 2;
  }

  // Calculate y position based on position (top/bottom)
  const y = style.position === 'top' ? padding : canvas.height - padding;

  // Apply rotation if needed
  if (style.rotation !== 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((style.rotation * Math.PI) / 180);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  } else {
    ctx.fillText(text, x, y);
  }
}

/**
 * Get and increment the daily download counter
 *
 * Counter resets each day to provide unique filenames within a day.
 *
 * @returns Current download count for today (1-indexed, post-increment)
 */
function getAndIncrementDownloadCounter(): number {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  try {
    const stored = localStorage.getItem(COUNTER_KEY);
    const data: DownloadCounterData = stored
      ? JSON.parse(stored)
      : { date: '', count: 0 };

    if (data.date !== today) {
      // New day, reset counter
      data.date = today;
      data.count = 0;
    }

    data.count++;
    localStorage.setItem(COUNTER_KEY, JSON.stringify(data));

    return data.count;
  } catch {
    // localStorage unavailable or error, return 1
    return 1;
  }
}

/**
 * Generate a filename for the exported photostrip
 *
 * Format: photobooth-YYYY-MM-DD[-N].ext
 * Where N is the daily counter (omitted for first download of the day)
 *
 * @param format - Export format (png or jpg)
 * @returns Generated filename
 */
function generateFilename(format: ExportFormat): string {
  const today = new Date().toISOString().split('T')[0];
  const count = getAndIncrementDownloadCounter();
  const suffix = count > 1 ? `-${count}` : '';

  return `photobooth-${today}${suffix}.${format}`;
}

/**
 * Parse aspect ratio string to numeric value
 *
 * @param aspectRatio - Aspect ratio string (e.g., "1 / 3")
 * @returns Numeric aspect ratio (width / height)
 */
function parseAspectRatio(aspectRatio: string): number {
  const parts = aspectRatio.split('/').map((s) => parseFloat(s.trim()));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1]) && parts[1] !== 0) {
    return parts[0] / parts[1];
  }
  // Default to classic strip ratio
  return 1 / 3;
}

/**
 * Options for exporting a photostrip with stickers
 */
export interface ExportWithStickersOptions extends ExportOptions {
  /** Data URL of the sticker layer (transparent PNG from Konva) */
  stickerLayerDataUrl?: string;
}

/**
 * Render the photostrip (photos, background, caption) to a canvas
 *
 * Shared helper function used by both export functions.
 *
 * @param options - Export configuration
 * @returns Canvas element with rendered photostrip
 */
async function renderPhotostripToCanvas(
  options: ExportOptions
): Promise<HTMLCanvasElement> {
  // Wait for fonts to be fully loaded
  await document.fonts.ready;

  // Calculate canvas dimensions based on layout aspect ratio
  const layoutConfig = getLayoutById(options.layout);
  const aspectRatio = layoutConfig
    ? parseAspectRatio(layoutConfig.aspectRatio)
    : 1 / 3;
  const canvasWidth = EXPORT_WIDTH;
  const canvasHeight = Math.round(EXPORT_WIDTH / aspectRatio);

  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // Fill background
  ctx.fillStyle = options.backgroundColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Calculate padding and gap based on scale
  const scale = canvasWidth / PREVIEW_REFERENCE_WIDTH;
  const padding = Math.round(8 * scale);
  const gap = Math.round(4 * scale);

  // Calculate photo positions
  const positions = calculatePhotoPositions(
    options.layout,
    canvasWidth,
    canvasHeight,
    padding,
    gap
  );

  // Validate positions don't exceed canvas bounds
  for (const pos of positions) {
    pos.x = Math.max(0, Math.min(pos.x, canvasWidth - 1));
    pos.y = Math.max(0, Math.min(pos.y, canvasHeight - 1));
    pos.width = Math.min(pos.width, canvasWidth - pos.x);
    pos.height = Math.min(pos.height, canvasHeight - pos.y);
  }

  // Load and draw each photo with filter
  for (let i = 0; i < options.photos.length && i < 4; i++) {
    const photoSrc = options.photos[i];
    const position = positions[i];

    try {
      const img = await loadImage(photoSrc);

      // Set filter before drawing
      ctx.filter = options.cssFilter || 'none';
      ctx.drawImage(img, position.x, position.y, position.width, position.height);
      // Reset filter after drawing
      ctx.filter = 'none';
    } catch (imgError) {
      console.warn(`Failed to load photo ${i + 1}:`, imgError);
      // Continue with remaining photos
    }
  }

  // Draw caption if present
  if (options.caption && options.caption.trim()) {
    drawCaption(
      ctx,
      options.caption,
      options.captionFontFamily,
      options.captionStyle,
      canvas
    );
  }

  return canvas;
}

/**
 * Download canvas as an image file
 *
 * @param canvas - Canvas to download
 * @param format - Output format (png or jpg)
 * @returns Filename of downloaded file
 */
async function downloadCanvas(
  canvas: HTMLCanvasElement,
  format: ExportFormat
): Promise<string> {
  const filename = generateFilename(format);

  await new Promise<void>((resolve, reject) => {
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'jpg' ? JPEG_QUALITY : undefined;

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create image blob'));
          return;
        }

        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.download = filename;
        anchor.href = url;
        anchor.click();

        // Clean up after small delay to ensure download starts
        setTimeout(() => {
          URL.revokeObjectURL(url);
          resolve();
        }, 100);
      },
      mimeType,
      quality
    );
  });

  return filename;
}

/**
 * Export the photostrip as a downloadable image
 *
 * Renders photos, background, and caption to a canvas, then triggers
 * a file download in the specified format.
 *
 * @param options - Export configuration
 * @param format - Output format (png or jpg)
 * @returns Result object with success status and filename or error
 */
export async function exportPhotostrip(
  options: ExportOptions,
  format: ExportFormat
): Promise<{ success: true; filename: string } | { success: false; error: string }> {
  try {
    const canvas = await renderPhotostripToCanvas(options);
    const filename = await downloadCanvas(canvas, format);
    return { success: true, filename };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Export failed',
    };
  }
}

/**
 * Export the photostrip with stickers as a downloadable image
 *
 * Renders photos, background, and caption to a canvas, then composites
 * the sticker layer on top before triggering download.
 *
 * @param options - Export configuration including sticker layer
 * @param format - Output format (png or jpg)
 * @returns Result object with success status and filename or error
 */
export async function exportPhotostripWithStickers(
  options: ExportWithStickersOptions,
  format: ExportFormat
): Promise<{ success: true; filename: string } | { success: false; error: string }> {
  try {
    const canvas = await renderPhotostripToCanvas(options);

    // If sticker layer provided, composite it on top
    if (options.stickerLayerDataUrl) {
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return { success: false, error: 'Could not get canvas context for stickers' };
      }

      try {
        const stickerImg = await loadImage(options.stickerLayerDataUrl);
        // Draw sticker layer scaled to fill the canvas
        ctx.drawImage(stickerImg, 0, 0, canvas.width, canvas.height);
      } catch (stickerError) {
        console.warn('Failed to load sticker layer:', stickerError);
        // Continue without stickers
      }
    }

    const filename = await downloadCanvas(canvas, format);
    return { success: true, filename };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Export failed',
    };
  }
}
