export interface Category {
  id: number;
  name: string;
  description?: string;
  iconUrl?: string;
  slug?: string;
  parentCategoryId?: number;
  subCategories?: Category[];
  createdAt: Date;
}

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
}
