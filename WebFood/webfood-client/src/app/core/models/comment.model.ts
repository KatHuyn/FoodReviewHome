export interface Comment {
  id: number;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  postId: number;
  parentId?: number;
  user?: CommentUser;
  replies?: Comment[];
}

export interface CommentUser {
  id: number;
  username: string;
  avatar?: string;
}

export interface CommentsResponse {
  success: boolean;
  data: Comment[];
}

export interface CreateCommentRequest {
  content: string;
  postId: number;
  parentId?: number;
}
