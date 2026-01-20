import { Magazine, MagazinePage, Article, User, ArticleCategory, Role } from "@prisma/client";

// Re-export Prisma types
export type { Magazine, MagazinePage, Article, User };
export { ArticleCategory, Role };

// Extended types with relations
export type MagazineWithPages = Magazine & {
  pages: MagazinePage[];
};

export type ArticleWithAuthor = Article & {
  author: Pick<User, "id" | "name">;
};

// Form types
export interface MagazineFormData {
  title: string;
  description?: string;
  publishDate: Date;
  archiveDate: Date;
}

export interface ArticleFormData {
  title: string;
  content: string;
  excerpt?: string;
  category: ArticleCategory;
  published: boolean;
}

export interface UserFormData {
  email: string;
  password?: string;
  name: string;
  role: Role;
}

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Session types
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}
