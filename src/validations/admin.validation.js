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


// ════════════════════════════════════════════════════════════════════════════════
// SITE SETTINGS SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

export const updateSiteSettingsSchema = z.object({
  siteTitle: z.string().min(1, 'Site title is required').optional(),
  siteDescription: z.string().min(1, 'Site description is required').optional(),
  affiliateDisclaimer: z.string().optional(),
  socialMedia: z.object({
    facebook: z.string().url().optional().or(z.literal('')),
    instagram: z.string().url().optional().or(z.literal('')),
    twitter: z.string().url().optional().or(z.literal('')),
  }).optional(),
  pageMeta: z.object({
    home: z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      keywords: z.string().optional(),
    }).optional(),
    stores: z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      keywords: z.string().optional(),
    }).optional(),
    blog: z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      keywords: z.string().optional(),
    }).optional(),
    about: z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      keywords: z.string().optional(),
    }).optional(),
    contact: z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      keywords: z.string().optional(),
    }).optional(),
  }).optional(),
  categoryContent: z.object({
    fashion: z.object({
      description: z.string().optional(),
      featuredStores: z.array(z.string()).optional(),
      relatedCategories: z.array(z.string()).optional(),
    }).optional(),
    electronics: z.object({
      description: z.string().optional(),
      featuredStores: z.array(z.string()).optional(),
      relatedCategories: z.array(z.string()).optional(),
    }).optional(),
    beauty: z.object({
      description: z.string().optional(),
      featuredStores: z.array(z.string()).optional(),
      relatedCategories: z.array(z.string()).optional(),
    }).optional(),
  }).optional(),
});


// ════════════════════════════════════════════════════════════════════════════════
// HOMEPAGE SETTINGS SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

export const updateHomepageSettingsSchema = z.object({
  // Hero Section
  heroTitle: z.string().max(255).optional(),
  heroStoreIds: z.array(z.string()).optional(),
  
  // Today's Top Coupons Section
  topCouponsTitle: z.string().max(255).optional(),
  topCouponsDescription: z.string().optional(),
  maxCouponsDisplay: z.coerce.number().int().min(1).max(100).optional(),
  featuredCouponIds: z.array(z.string()).optional(),
  
  // Featured Articles Section
  featuredArticlesTitle: z.string().max(255).optional(),
  featuredBlogPostIds: z.array(z.string()).optional(),
  
  // Store Sections
  featuredStoreIds: z.array(z.string()).optional(),
  topStoresTitle: z.string().max(255).optional(),
  topStoreIds: z.array(z.string()).optional(),
  popularStoresTitle: z.string().max(255).optional(),
  popularStoreIds: z.array(z.string()).optional(),
  
  // Alphabetical Index
  showAlphabeticalIndex: z.boolean().optional(),
  alphabeticalIndexTitle: z.string().max(255).optional(),
});


// ════════════════════════════════════════════════════════════════════════════════
// NAVBAR SETTINGS SCHEMAS
// ════════════════════════════════════════════════════════════════════════════════

// Schema for a single navigation item
const navItemSchema = z.object({
  id: z.string(),
  label: z.string().min(1, 'Label is required'),
  order: z.number().int().positive(),
});

// Schema for a navigation section
const navSectionSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  order: z.number().int().positive(),
  items: z.array(navItemSchema),
});

// Schema for the entire navbar structure
// Uses z.record() to allow dynamic keys (future-proof)
export const updateNavBarSettingsSchema = z.record(
  z.string(), // section key (company, specialEvents, etc.)
  navSectionSchema // section data
).refine(
  (data) => Object.keys(data).length > 0,
  'At least one section is required'
);

// Alternative: If you want to validate specific sections exist
export const updateNavBarSettingsSchemaStrict = z.object({
  company: navSectionSchema.optional(),
  specialEvents: navSectionSchema.optional(),
  resources: navSectionSchema.optional(),
  popularCategories: navSectionSchema.optional(),
}).passthrough();