export const categories = ["GIS & Cartography", "Biodiversity & Environmental Science", "Climate & Hydrology", "Scientific Computing & Data Visualization"] as const;
export const origins = ["Independent project", "Collaborative project", "Practice demonstration", "Coursework project"] as const;
export interface ProjectFile {
  id: string;
  name: string;
  mime: string;
  size: number;
  hasPreview: boolean;
  publicDownload: boolean;
}
export interface Figure {
  fileId: string;
  label: string;
  caption: string;
  page: [number, number];
  crop: [number, number, number, number];
}
export interface Project {
  id: string;
  title: string;
  category: typeof categories[number];
  origin: typeof origins[number];
  status: "draft" | "in-progress" | "finished";
  approved: boolean;
  coverId: string | null;
  figures?: Figure[];
  summary: string;
  description: string;
  methods: string;
  software: string;
  sources: string;
  limitations: string;
  role: string;
  location: string;
  date: string;
  files: ProjectFile[];
}
export function fileUrl(id: string) {
  return "./media/downloads/" + encodeURIComponent(id) + ".pdf";
}
export function imageUrl(id: string) {
  return "./media/maps/" + encodeURIComponent(id) + ".png";
}
export function formatBytes(size: number) { return size >= 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.max(1,Math.round(size / 1024))} KB`; }
