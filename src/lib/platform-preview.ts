export interface PlatformPreviewConfig {
  charLimit: number;
}

export const PLATFORM_PREVIEW = {
  twitter: { charLimit: 280 },
  linkedin: { charLimit: 3000 },
  instagram: { charLimit: 2200 },
  facebook: { charLimit: 63206 },
} satisfies Record<string, PlatformPreviewConfig>;

export type PreviewPlatform = keyof typeof PLATFORM_PREVIEW;

export function getCharCountStatus(
  length: number,
  limit: number
): "ok" | "warning" | "over" {
  const ratio = length / limit;
  if (ratio > 1) return "over";
  if (ratio > 0.9) return "warning";
  return "ok";
}
