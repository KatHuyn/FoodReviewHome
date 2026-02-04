export interface Post {
  id: number;
  title: string;
  description?: string;
  coverImage?: string;
  videoUrl?: string;
  difficulty?: string;
  cookingTime?: number;
  servings?: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  userId?: number;
  user?: PostUser;
  categoryId?: number;
  category?: PostCategory;
  sections?: PostSection[];
}

export interface PostUser {
  id: number;
  username: string;
  avatar?: string;
  bio?: string;
}

export interface PostCategory {
  id: number;
  name: string;
}

export interface PostSection {
  id?: number;
  type: string;
  content?: string;
  imageUrl?: string;
  imageCaption?: string;
  videoUrl?: string;
  order: number;
}

export interface CreatePostRequest {
  title: string;
  description?: string;
  coverImage?: string;
  videoUrl?: string;
  difficulty?: string;
  cookingTime?: number;
  servings?: number;
  categoryId?: number;
  sections: PostSection[];
}

export interface PaginatedData<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PostsResponse {
  success: boolean;
  data: PaginatedData<Post>;
  message?: string;
}

export interface PostResponse {
  success: boolean;
  data: Post;
}
