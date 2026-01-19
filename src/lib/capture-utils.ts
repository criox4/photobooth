/**
 * Capture a frame from a video element as a base64 data URL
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
