// src/validations/admin.validation.js
// COMPLETE UPDATED FILE - All Validation Schemas with Markdown Support

import { z } from 'zod';

// ════════════════════════════════════════════════════════════════════════════════
// AUTH SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

export const adminLoginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(3),
});

// ════════════════════════════════════════════════════════════════════════════════
// BLOG AUTHOR SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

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

// ════════════════════════════════════════════════════════════════════════════════
// BLOG CATEGORY SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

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

// ════════════════════════════════════════════════════════════════════════════════
// BLOG TAG SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

export const createBlogTagSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const updateBlogTagSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
});

// ════════════════════════════════════════════════════════════════════════════════
// BLOG POST SCHEMAS - WITH MARKDOWN SUPPORT
// ════════════════════════════════════════════════════════════════════════════════

/**
 * Create Blog Post Schema
 * Handles markdown content and converts to JSON blocks
 */
export const createBlogPostSchema = z.object({
  authorId: z.coerce.number().int().positive('Valid author ID required'),
  title: z.string().min(1, 'Title is required').max(200),
  content: z.string().min(1, 'Content is required'), // Can be markdown or JSON
  excerpt: z.string().optional().default(''),
  slug: z.string().min(1, 'Slug is required').max(200),
  status: z.enum(['draft', 'published', 'scheduled']).default('draft'),
  isFeatured: z.coerce.boolean().default(false),
  metaTitle: z.string().optional().default(''),
  metaDescription: z.string().optional().default(''),
  
  // Handle datetime-local format (YYYY-MM-DDTHH:mm)
  publishDate: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(val),
      'Invalid date format. Use YYYY-MM-DD or YYYY-MM-DDTHH:mm'
    )
    .transform((val) => {
      if (!val) return null;
      // Handle both YYYY-MM-DD and YYYY-MM-DDTHH:mm formats
      const dateTime = val.includes('T') ? val : `${val}T00:00`;
      return new Date(`${dateTime}:00.000Z`);
    })
    .refine((val) => !val || !isNaN(val.getTime()), 'Invalid date')
    .nullable()
    .optional(),

  categoryId: z.coerce.number().int().positive().optional().nullable(),

  // Parse JSON string array to number array
  categories: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return [];
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })
    .pipe(z.array(z.coerce.number().int().positive()).default([])),

  // Parse JSON string array to number array
  tags: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return [];
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })
    .pipe(z.array(z.coerce.number().int().positive()).default([])),
});

/**
 * Update Blog Post Schema
 * Allows partial updates
 */
export const updateBlogPostSchema = createBlogPostSchema.partial().extend({
  content: z.string().optional(),
});

// ════════════════════════════════════════════════════════════════════════════════
// BLOG COMMENT SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

export const createBlogCommentSchema = z.object({
  postId: z.coerce.number().int().positive(),
  commenterName: z.string().min(1),
  commenterEmail: z.string().email(),
  comment: z.string().min(1),
});

export const updateBlogCommentSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});

// ════════════════════════════════════════════════════════════════════════════════
// STORE SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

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
});

export const updateStoreSchema = createStoreSchema.partial();

// ════════════════════════════════════════════════════════════════════════════════
// COUPON SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

export const createCouponSchema = z.object({
  title: z.string().min(1),
  code: z.string().min(1),
  discount: z.string().min(1),
  description: z.string().optional(),
  storeId: z.string().min(1),
});

export const updateCouponSchema = createCouponSchema.partial();

// ════════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ════════════════════════════════════════════════════════════════════════════════

/**
 * Validate content format
 * @param {string} content - Content to validate
 * @returns {{valid: boolean, type: string|null}} - Validation result
 */
export const validateContentFormat = (content) => {
  if (!content) return { valid: false, type: null };

  // Try to parse as JSON blocks
  try {
    const parsed = JSON.parse(content);
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed[0]?.type &&
      ['h1', 'h2', 'h3', 'p', 'ul', 'ol', 'blockquote', 'image'].includes(parsed[0].type)
    ) {
      return { valid: true, type: 'json' };
    }
  } catch {
    // Not JSON, check if it's markdown
  }

  // If not JSON, assume it's markdown
  if (typeof content === 'string' && content.length > 0) {
    return { valid: true, type: 'markdown' };
  }

  return { valid: false, type: null };
};