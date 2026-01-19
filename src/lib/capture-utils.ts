// Import polyfill for Safari canvas filter support
import 'context-filter-polyfill';

/**
 * Capture a frame from a video element as a base64 data URL
 *
 * Note: This function captures the raw video frame without CSS filters
 * or mirroring. Use captureFrameWithFilter for filtered selfie capture.
 *
 * @param video - The HTMLVideoElement to capture from
 * @param format - Image format (default: 'image/jpeg')
 * @param quality - Compression quality 0-1 (default: 0.92)
 * @returns Base64 data URL string, or null if video not ready
 */
export function captureFrame(
  video: HTMLVideoElement,
  format: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/jpeg',
  quality: number = 0.92
): string | null {
  // Check if video has valid dimensions
  if (!video.videoWidth || !video.videoHeight) {
    return null;
  }

  // Create offscreen canvas matching video dimensions
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  // Draw current video frame
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Return as data URL
  return canvas.toDataURL(format, quality);
}

/**
 * Capture a frame from a video element with CSS filters and mirroring applied
 *
 * This function reads the computed CSS filter from the video element and applies
 * it to the canvas context before drawing. It also applies mirroring to match
 * the selfie preview (CSS scaleX(-1)).
 *
 * @param video - The HTMLVideoElement to capture from
 * @param format - Image format (default: 'image/jpeg')
 * @param quality - Compression quality 0-1 (default: 0.92)
 * @returns Base64 data URL string, or null if video not ready
 */
export function captureFrameWithFilter(
  video: HTMLVideoElement,
  format: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/jpeg',
  quality: number = 0.92
): string | null {
  // Check if video has valid dimensions
  if (!video.videoWidth || !video.videoHeight) {
    return null;
  }

  // Create offscreen canvas matching video dimensions
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  // Get computed filter from video element's style
  const videoStyles = window.getComputedStyle(video);
  const filterValue = videoStyles.getPropertyValue('filter');

  // Apply filter to canvas context (polyfill handles Safari)
  ctx.filter = filterValue !== 'none' ? filterValue : 'none';

  // Apply mirroring to match selfie preview (CSS scaleX(-1))
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);

  // Draw current video frame with filter and mirroring applied
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Return as data URL
  return canvas.toDataURL(format, quality);
}
