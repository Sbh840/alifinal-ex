
import { Icons } from "@/components/icons";

export const products: any[] = [
  // no sample products; data comes from the database/API
];
export const categories: Array<{ id: number; name: string; image_url?: string }> = [
  // no demo categories; populate from database or admin interface as needed
];

export const users: any[] = [
  // no placeholder users; accounts are created via signup
];

export type Product = typeof products[0];
