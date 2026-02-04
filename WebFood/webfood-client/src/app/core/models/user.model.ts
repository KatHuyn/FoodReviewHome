export interface User {
  id: number;
  username: string;
  email: string;
  bio?: string;
  avatar?: string;
  isActive?: boolean;
  isBlocked?: boolean;
  followerCount?: number;
  followingCount?: number;
  createdAt?: Date;
  role?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  bio?: string;
  avatar?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  data?: User;
}
