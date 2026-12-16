/**
 * Alpha silhouette of avatar-optimized.webp (background removed offline:
 * the bright, low-saturation studio backdrop was flood-filled from the
 * image borders, the subject mask eroded 1px to drop the light fringe
 * and feathered slightly). Used as a CSS luminance mask so the sharp
 * original photo renders as a clean cutout standing directly on the
 * section background — no frame, no blur, no halo. The mask is the
 * same 512x512 frame as the photo; mask-size: cover + mask-position:
 * center top keeps it aligned with the img's object-cover crop.
 */
export const AVATAR_CUTOUT_MASK =
  'data:image/webp;base64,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';
