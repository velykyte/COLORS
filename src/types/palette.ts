export interface Palette {
  id: string;
  imageDataUrl: string;
  colors: string[]; // Array of hex color codes (5-8 colors)
  likedBy: string[];
  categories: string[];
  createdAt: number;
  createdBy?: string;
  deleted?: boolean;
}
