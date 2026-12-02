export interface BrandSettings {
  brandName: string;
  subtitle: string;
  authorAttribution: string;
  watermarkDefault: boolean;
  watermarkText: string;
}

export const defaultSettings: BrandSettings = {
  brandName: "Ying Spatial Studio",
  subtitle: "Geospatial & Environmental Portfolio",
  authorAttribution: "",
  watermarkDefault: true,
  watermarkText: "",
};
export function copyrightText(settings: BrandSettings) {
  return `© 2026 ${settings.brandName}. Original works protected; third-party data subject to applicable licenses.`;
}
export function watermarkLabel(settings: BrandSettings) {
  return settings.watermarkText || `© ${settings.brandName}`;
}
