// src/validations/admin.validation.js
import { z } from 'zod';

export const adminLoginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(3),
});

export const createBlogAuthorSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email().optional(),
  bio: z.string().optional(),
  socialTwitter: z.string().optional(),
  socialLinkedin: z.string().optional(),
  socialFacebook: z.string().optional(),
  socialInstagram: z.string().optional(),
});

export const updateBlogAuthorSchema = z.object({
  fullName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  bio: z.string().optional(),
  socialTwitter: z.string().optional(),
  socialLinkedin: z.string().optional(),
  socialFacebook: z.string().optional(),
  socialInstagram: z.string().optional(),
});

export const createBlogCategorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
});

export const updateBlogCategorySchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
});

export const createBlogTagSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const updateBlogTagSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
});

// ──────────────────────────────────────────────────────────────────────
//  BLOG POST SCHEMAS – FULLY FIXED WITH DATETIME SUPPORT
// ──────────────────────────────────────────────────────────────────────
export const createBlogPostSchema = z.object({
  authorId: z.coerce.number().int().positive('Valid author ID required'),
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  excerpt: z.string().optional(),
  slug: z.string().min(1, 'Slug is required'),
  status: z.enum(['draft', 'published', 'scheduled']),
  isFeatured: z.coerce.boolean().default(false),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),

  // FIXED: Accept datetime-local (YYYY-MM-DDTHH:mm) or YYYY-MM-DD
  publishDate: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(val),
      'Invalid date format. Use YYYY-MM-DD or YYYY-MM-DDTHH:mm'
    )
    .transform((val) => {
      if (!val) return undefined;
      const [date, time = '00:00'] = val.split('T');
      return `${date}T${time}:00.000Z`;
    })
    .pipe(z.string().datetime({ message: 'Must be a valid ISO datetime' })),

  categoryId: z.coerce.number().int().positive().optional(),

  categories: z
    .string()
    .transform((val) => (val ? JSON.parse(val) : []))
    .pipe(z.array(z.coerce.number().int().positive()))
    .optional(),

  tags: z
    .string()
    .transform((val) => (val ? JSON.parse(val) : []))
    .pipe(z.array(z.coerce.number().int().positive()))
    .optional(),
});

export const updateBlogPostSchema = createBlogPostSchema.partial();

// ──────────────────────────────────────────────────────────────────────
export const createBlogCommentSchema = z.object({
  postId: z.coerce.number().int().positive(),
  commenterName: z.string().min(1),
  commenterEmail: z.string().email(),
  comment: z.string().min(1),
});

export const updateBlogCommentSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});




export const createStoreSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  url: z.string().url(),
  category: z.string().min(1),
  description: z.string().min(1),
  userId: z.coerce.number().int().positive().optional(),
  aboutStore: z.string().optional(),
  howToApply: z.string().optional(),
  whyChoose: z.string().optional(),
  faqs: z.string().transform(val => val ? JSON.parse(val) : []).optional(),
  similarStores: z.string().transform(val => val ? val.split(',').map(s => s.trim()) : []).optional(),
  priceComparison: z.string().transform(val => val ? JSON.parse(val) : []).optional(),
  // ... other fields
});

export const updateStoreSchema = createStoreSchema.partial();

export const createCouponSchema = z.object({
  title: z.string().min(1),
  code: z.string().min(1),
  discount: z.string().min(1),
  description: z.string().optional(),
  storeId: z.coerce.number().int().positive(),
});

export const updateCouponSchema = createCouponSchema.partial();