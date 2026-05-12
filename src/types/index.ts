import type { Post, Category, Tag, Job, StudyProgram, Opportunity, User, Role } from "@prisma/client";

export type PostWithCategory = Post & {
  category: Pick<Category, "id" | "name" | "slug" | "color">;
};

export type PostWithDetails = Post & {
  category: Pick<Category, "id" | "name" | "slug" | "color">;
  tags: Array<{ tag: Pick<Tag, "id" | "name" | "slug"> }>;
  _count?: {
    favorites: number;
    pins: number;
    views: number;
  };
};

export type PostCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  readingTime: number;
  viewCount: number;
  publishedAt: Date | null;
  featured: boolean;
  category: {
    name: string;
    slug: string;
    color: string;
  };
};

export type JobWithCategory = Job & {
  category: Pick<Category, "id" | "name" | "slug" | "color">;
};

export type ProgramWithCategory = StudyProgram & {
  category: Pick<Category, "id" | "name" | "slug" | "color">;
};

export type OpportunityWithCategory = Opportunity & {
  category: Pick<Category, "id" | "name" | "slug" | "color">;
};

export type UserProfile = Pick<
  User,
  "id" | "name" | "email" | "image" | "bio" | "role" | "createdAt"
> & {
  _count: {
    favorites: number;
    pins: number;
    followers: number;
    following: number;
  };
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type SearchResult = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  type: "post" | "job" | "program" | "opportunity";
  similarity?: number;
  category: {
    name: string;
    slug: string;
    color: string;
  };
};

export type AnalyticsStats = {
  totalPosts: number;
  totalJobs: number;
  totalPrograms: number;
  totalOpportunities: number;
  totalUsers: number;
  viewsThisMonth: number;
  viewsPerDay: Array<{ date: string; views: number }>;
  topPosts: PostCardData[];
  newUsersThisWeek: number;
};

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type NavItem = {
  label: string;
  href: string;
  icon?: string;
};

export type SiteConfig = {
  name: string;
  description: string;
  url: string;
  ogImage: string;
};
