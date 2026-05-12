import { z } from "zod";

export const postCreateSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(500),
  content: z.string().min(50, "Content must be at least 50 characters"),
  categoryId: z.string().cuid("Invalid category"),
  tags: z.array(z.string()).optional().default([]),
  coverImage: z.string().url().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  featured: z.boolean().default(false),
});

export const postUpdateSchema = postCreateSchema.partial();

export const jobCreateSchema = z.object({
  title: z.string().min(3).max(200),
  company: z.string().min(2).max(200),
  location: z.string().min(2).max(200),
  type: z.string().min(2).max(50),
  description: z.string().min(50),
  applyUrl: z.string().url(),
  deadline: z.string().datetime().optional().or(z.literal("")),
  categoryId: z.string().cuid(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export const jobUpdateSchema = jobCreateSchema.partial();

export const programCreateSchema = z.object({
  title: z.string().min(3).max(200),
  institution: z.string().min(2).max(200),
  level: z.string().min(2).max(50),
  duration: z.string().min(1).max(100),
  description: z.string().min(50),
  applyUrl: z.string().url(),
  deadline: z.string().datetime().optional().or(z.literal("")),
  scholarship: z.boolean().default(false),
  categoryId: z.string().cuid(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export const programUpdateSchema = programCreateSchema.partial();

export const opportunityCreateSchema = z.object({
  title: z.string().min(3).max(200),
  organizer: z.string().min(2).max(200),
  type: z.string().min(2).max(50),
  description: z.string().min(50),
  applyUrl: z.string().url(),
  deadline: z.string().datetime().optional().or(z.literal("")),
  categoryId: z.string().cuid(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export const opportunityUpdateSchema = opportunityCreateSchema.partial();

export const categoryCreateSchema = z.object({
  name: z.string().min(2).max(50),
  description: z.string().max(200).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#083D77"),
  icon: z.string().max(50).optional(),
});

export const searchSchema = z.object({
  q: z.string().min(1).max(200),
  type: z.enum(["post", "job", "program", "opportunity"]).optional(),
  category: z.string().optional(),
});

export const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant", "system"]),
      content: z.string(),
    })
  ),
  postId: z.string().optional(),
});

export const favoriteSchema = z.object({
  postId: z.string().cuid(),
});

export const pinSchema = z.object({
  postId: z.string().cuid(),
});

export const viewSchema = z.object({
  postId: z.string().cuid(),
});

export type PostCreateInput = z.infer<typeof postCreateSchema>;
export type PostUpdateInput = z.infer<typeof postUpdateSchema>;
export type JobCreateInput = z.infer<typeof jobCreateSchema>;
export type JobUpdateInput = z.infer<typeof jobUpdateSchema>;
export type ProgramCreateInput = z.infer<typeof programCreateSchema>;
export type ProgramUpdateInput = z.infer<typeof programUpdateSchema>;
export type OpportunityCreateInput = z.infer<typeof opportunityCreateSchema>;
export type OpportunityUpdateInput = z.infer<typeof opportunityUpdateSchema>;
export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type ChatInput = z.infer<typeof chatSchema>;
