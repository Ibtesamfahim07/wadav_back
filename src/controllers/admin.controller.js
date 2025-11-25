// src/controllers/admin.controller.js
// COMPLETE IMPROVED FILE - Replace your entire controller file with this

import { adminLoginSchema, createBlogAuthorSchema, updateBlogAuthorSchema, createBlogCategorySchema, updateBlogCategorySchema, createBlogTagSchema, updateBlogTagSchema, createBlogPostSchema, updateBlogPostSchema, createBlogCommentSchema, updateBlogCommentSchema, updateSiteSettingsSchema, updateHomepageSettingsSchema} from '../validations/admin.validation.js';
import { createUserSchema } from '../validations/user.validation.js';
import * as adminService from '../services/admin.service.js';
import { success, error } from '../utils/response.js';

// ════════════════════════════════════════════════════════════════════════════════
// AUTH CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const login = async (req, res) => {
  try {
    const input = adminLoginSchema.parse(req.body);
    const result = await adminService.adminLogin(input);
    success(res, result, 200);
  } catch (err) {
    console.error('[Admin Login] Error:', err);
    error(res, err.message, 401);
  }
};

export const createUser = async (req, res) => {
  try {
    const input = createUserSchema.parse(req.body);
    const user = await adminService.createUser(input);
    
    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (err) {
    console.error('Create user error:', err);
    return res.status(400).json({
      success: false,
      message: err.message || 'Failed to create user'
    });
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG AUTHOR CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogAuthors = async (req, res) => {
  try {
    const search = req.query.search;
    const authors = await adminService.getBlogAuthors(search);
    success(res, authors, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getBlogAuthor = async (req, res) => {
  try {
    const { authorId } = req.params;
    const author = await adminService.getBlogAuthorById(authorId);
    if (!author) throw new Error('Author not found');
    success(res, author, 200);
  } catch (err) {
    error(res, err.message, 404);
  }
};

export const createBlogAuthor = async (req, res) => {
  try {
    const input = createBlogAuthorSchema.parse(req.body);
    const profilePic = req.file ? `/public/uploads/${req.file.filename}` : undefined;
    const author = await adminService.createBlogAuthor({ ...input, profilePic });
    success(res, author, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const updateBlogAuthor = async (req, res) => {
  try {
    const { authorId } = req.params;
    const input = updateBlogAuthorSchema.parse(req.body);
    const profilePic = req.file ? `/public/uploads/${req.file.filename}` : undefined;
    const author = await adminService.updateBlogAuthor(authorId, { ...input, profilePic });
    success(res, author, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const deleteBlogAuthor = async (req, res) => {
  try {
    const { authorId } = req.params;
    await adminService.deleteBlogAuthor(authorId);
    success(res, { message: 'Author deleted' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG CATEGORY CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogCategories = async (req, res) => {
  try {
    const search = req.query.search;
    const categories = await adminService.getBlogCategories(search);
    success(res, categories, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getBlogCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const category = await adminService.getBlogCategoryById(categoryId);
    if (!category) throw new Error('Category not found');
    success(res, category, 200);
  } catch (err) {
    error(res, err.message, 404);
  }
};

export const createBlogCategory = async (req, res) => {
  try {
    const input = createBlogCategorySchema.parse(req.body);
    const category = await adminService.createBlogCategory(input);
    success(res, category, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const updateBlogCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const input = updateBlogCategorySchema.parse(req.body);
    const category = await adminService.updateBlogCategory(categoryId, input);
    success(res, category, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const deleteBlogCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    await adminService.deleteBlogCategory(categoryId);
    success(res, { message: 'Category deleted' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG TAG CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogTags = async (req, res) => {
  try {
    const search = req.query.search;
    const tags = await adminService.getBlogTags(search);
    success(res, tags, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getBlogTag = async (req, res) => {
  try {
    const { tagId } = req.params;
    const tag = await adminService.getBlogTagById(tagId);
    if (!tag) throw new Error('Tag not found');
    success(res, tag, 200);
  } catch (err) {
    error(res, err.message, 404);
  }
};

export const createBlogTag = async (req, res) => {
  try {
    const input = createBlogTagSchema.parse(req.body);
    const tag = await adminService.createBlogTag(input);
    success(res, tag, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const updateBlogTag = async (req, res) => {
  try {
    const { tagId } = req.params;
    const input = updateBlogTagSchema.parse(req.body);
    const tag = await adminService.updateBlogTag(tagId, input);
    success(res, tag, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const deleteBlogTag = async (req, res) => {
  try {
    const { tagId } = req.params;
    await adminService.deleteBlogTag(tagId);
    success(res, { message: 'Tag deleted' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG POST CONTROLLERS - ADMIN (WITH MARKDOWN SUPPORT)
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogPosts = async (req, res) => {
  try {
    const search = req.query.search?.toString() || '';
    const posts = await adminService.getBlogPosts(search);

    // Normalise the many-to-many arrays for the frontend
    // const normalised = posts.map(p => ({
    //   ...p,
    //   categories: p.categories.map(c => c.category),
    //   tags: p.tags.map(t => t.tag),
    // }));

    success(res,posts, 200);
  } catch (err) {
    console.error('[Blog] Get posts error:', err);
    error(res, err.message || 'Failed to fetch posts', 500);
  }
};

export const getBlogPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await adminService.getBlogPostById(postId);
    if (!post) {
      return error(res, 'Post not found', 404);
    }
    success(res, post, 200);
  } catch (err) {
    console.error('[Blog] Get post error:', err);
    error(res, err.message, 404);
  }
};

/**
 * Create Blog Post with Markdown Content
 * IMPROVED WITH DETAILED LOGGING
 */
export const createBlogPost = async (req, res) => {
  const requestId = `REQ-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  
  try {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log(`║ [${requestId}] CREATE BLOG POST REQUEST STARTED`);
    console.log('╚════════════════════════════════════════════════════════════╝');

    const raw = req.body;

    // Log all received data
    console.log(`[${requestId}] Received data:`);
    console.log(`  - title: "${raw.title}"`);
    console.log(`  - slug: "${raw.slug}"`);
    console.log(`  - authorId: ${raw.authorId} (type: ${typeof raw.authorId})`);
    console.log(`  - status: "${raw.status}"`);
    console.log(`  - content length: ${raw.content?.length || 0} chars`);
    console.log(`  - featured_image: ${req.file?.filename || 'none'}`);
    console.log(`  - isFeatured: ${raw.isFeatured}`);

    // Prepare input for validation
    const input = {
      ...raw,
      authorId: raw.authorId,
      categoryId: raw.categoryId,
      isFeatured: raw.isFeatured,
      categories: raw.categories,
      tags: raw.tags,
      publishDate: raw.publishDate,
    };

    // Validate using Zod
    console.log(`[${requestId}] Running Zod validation...`);
    let validated;
    try {
      validated = createBlogPostSchema.parse(input);
      console.log(`[${requestId}] ✓ Validation PASSED`);
    } catch (validateErr) {
      console.error(`[${requestId}] ✗ Validation FAILED`);
      console.error(`[${requestId}] Errors:`, validateErr.errors);
      const errorMessages = validateErr.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
      return error(res, `Validation failed: ${errorMessages}`, 400);
    }

    // Process content - ensure it's stored as JSON blocks
    let processedContent = validated.content;
    console.log(`[${requestId}] Processing content...`);
    
    try {
      // Check if already JSON blocks
      if (typeof processedContent === 'string' && processedContent.startsWith('[{')) {
        console.log(`[${requestId}] Content starts with JSON, parsing...`);
        try {
          const parsed = JSON.parse(processedContent);
          if (Array.isArray(parsed) && parsed[0]?.type) {
            console.log(`[${requestId}] ✓ Already valid JSON blocks (${parsed.length} blocks)`);
            processedContent = JSON.stringify(parsed);
          } else {
            throw new Error('Not valid blocks');
          }
        } catch (jsonErr) {
          console.log(`[${requestId}] JSON not valid, treating as markdown...`);
          const { parseMarkdownContent } = await import('../utils/markdownParser.js');
          const { blocks } = parseMarkdownContent(processedContent);
          console.log(`[${requestId}] ✓ Parsed markdown to ${blocks.length} blocks`);
          processedContent = JSON.stringify(blocks);
        }
      } else {
        console.log(`[${requestId}] Plain text detected, parsing as markdown...`);
        const { parseMarkdownContent } = await import('../utils/markdownParser.js');
        const { blocks } = parseMarkdownContent(processedContent);
        console.log(`[${requestId}] ✓ Parsed markdown to ${blocks.length} blocks`);
        if (blocks.length === 0) {
          throw new Error('Markdown parsing resulted in 0 blocks');
        }
        processedContent = JSON.stringify(blocks);
      }
    } catch (parseErr) {
      console.error(`[${requestId}] ✗ Content processing failed:`, parseErr.message);
      return error(res, `Invalid content format: ${parseErr.message}`, 400);
    }

    console.log(`[${requestId}] ✓ Content processed (${processedContent.length} bytes)`);

    // Handle featured image
    const featuredImage = req.file 
      ? `/public/uploads/${req.file.filename}` 
      : undefined;
    
    if (featuredImage) {
      console.log(`[${requestId}] Featured image: ${featuredImage}`);
    }

    // Create post
    console.log(`[${requestId}] Creating post in database...`);
    const post = await adminService.createBlogPost({
      ...validated,
      content: processedContent,
      featuredImage,
    });

    console.log(`[${requestId}] ✓ POST CREATED successfully (ID: ${post.postId})`);
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log(`║ [${requestId}] CREATE BLOG POST - SUCCESS ✓`);
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    success(res, post, 201);
  } catch (err) {
    console.error('╔════════════════════════════════════════════════════════════╗');
    console.error(`║ [${requestId}] CREATE BLOG POST - ERROR ✗`);
    console.error('╚════════════════════════════════════════════════════════════╝');
    console.error(`[${requestId}] Error: ${err.message}`);
    console.error(`[${requestId}] Stack:`, err.stack);
    console.error('');
    
    error(res, err.message || 'Invalid data', 400);
  }
};

/**
 * Update Blog Post with Markdown Content
 */
export const updateBlogPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const raw = req.body;

    const input = {
      ...raw,
      authorId: raw.authorId,
      categoryId: raw.categoryId,
      isFeatured: raw.isFeatured,
      categories: raw.categories,
      tags: raw.tags,
      publishDate: raw.publishDate,
    };

    // Validate using Zod
    const validated = updateBlogPostSchema.parse(input);

    // Process content if provided
    let processedContent = validated.content;
    if (processedContent) {
      try {
        if (typeof processedContent === 'string' && processedContent.startsWith('[{')) {
          const parsed = JSON.parse(processedContent);
          if (Array.isArray(parsed) && parsed[0]?.type) {
            processedContent = JSON.stringify(parsed);
          } else {
            const { parseMarkdownContent } = await import('../utils/markdownParser.js');
            const { blocks } = parseMarkdownContent(processedContent);
            processedContent = JSON.stringify(blocks);
          }
        } else {
          const { parseMarkdownContent } = await import('../utils/markdownParser.js');
          const { blocks } = parseMarkdownContent(processedContent);
          processedContent = JSON.stringify(blocks);
        }
      } catch (parseErr) {
        console.error('[Blog] Content parsing error:', parseErr);
        return error(res, 'Invalid content format', 400);
      }
    }

    const featuredImage = req.file 
      ? `/public/uploads/${req.file.filename}` 
      : undefined;

    const post = await adminService.updateBlogPost(postId, {
      ...validated,
      ...(processedContent && { content: processedContent }),
      ...(featuredImage && { featuredImage }),
    });

    success(res, post, 200);
  } catch (err) {
    console.error('[Blog] Update post error:', err);
    error(res, err.message || 'Invalid data', 400);
  }
};

export const deleteBlogPost = async (req, res) => {
  try {
    const { postId } = req.params;
    await adminService.deleteBlogPost(postId);
    success(res, { message: 'Post deleted' }, 200);
  } catch (err) {
    console.error('[Blog] Delete post error:', err);
    error(res, err.message, 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG POST CONTROLLERS - PUBLIC API
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogPostBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const post = await adminService.getBlogPostBySlug(slug);
    
    if (!post) {
      return error(res, 'Blog post not found', 404);
    }

    adminService.incrementPostViews(post.postId).catch(err => {
      console.error('[Blog] Error incrementing views:', err);
    });

    success(res, post, 200);
  } catch (err) {
    console.error('[Blog] Get post by slug error:', err);
    error(res, err.message || 'Failed to fetch post', 500);
  }
};

export const getFeaturedPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const posts = await adminService.getFeaturedPosts(limit);
    success(res, posts, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getRecentPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const posts = await adminService.getRecentPosts(limit);
    success(res, posts, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getPostsByCategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const limit = parseInt(req.query.limit) || 10;
    const posts = await adminService.getPostsByCategory(slug, limit);
    success(res, posts, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getPostsByTag = async (req, res) => {
  try {
    const { slug } = req.params;
    const limit = parseInt(req.query.limit) || 10;
    const posts = await adminService.getPostsByTag(slug, limit);
    success(res, posts, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const searchBlogPosts = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return error(res, 'Search query must be at least 2 characters', 400);
    }
    const limit = parseInt(req.query.limit) || 20;
    const posts = await adminService.searchBlogPosts(q, limit);
    success(res, posts, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getRelatedPosts = async (req, res) => {
  try {
    const { postId } = req.params;
    const limit = parseInt(req.query.limit) || 5;
    const posts = await adminService.getRelatedPosts(parseInt(postId), limit);
    success(res, posts, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG COMMENT CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogComments = async (req, res) => {
  try {
    const { postId } = req.query;
    const comments = await adminService.getBlogComments(postId);
    success(res, comments, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const createBlogComment = async (req, res) => {
  try {
    const input = createBlogCommentSchema.parse(req.body);
    const comment = await adminService.createBlogComment(input);
    success(res, comment, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const updateBlogComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const input = updateBlogCommentSchema.parse(req.body);
    const comment = await adminService.updateBlogComment(commentId, input);
    success(res, comment, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const deleteBlogComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    await adminService.deleteBlogComment(commentId);
    success(res, { message: 'Comment deleted' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// STORE CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getAllStores = async (req, res) => {
  try {
    const search = req.query.search;
    const stores = await adminService.getAllStores(search);
    success(res, stores, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const createStoreAdmin = async (req, res) => {
  try {
    const input = req.body;
    const logo = req.file ? `/public/uploads/${req.file.filename}` : undefined;
    const store = await adminService.createStoreAdmin({ ...input, logo });
    success(res, store, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const updateStoreAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const input = req.body;
    const logo = req.file ? `/public/uploads/${req.file.filename}` : undefined;
    const store = await adminService.updateStoreAdmin(id, { ...input, logo });
    success(res, store, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const deleteStoreAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    await adminService.deleteStoreAdmin(id);
    success(res, { message: 'Store deleted' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// COUPON CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await adminService.getAllCoupons();
    success(res, coupons, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const createCouponAdmin = async (req, res) => {
  try {
    const input = req.body;
    const coupon = await adminService.createCouponAdmin(input);
    success(res, coupon, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const updateCouponAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const input = req.body;
    const coupon = await adminService.updateCouponAdmin(id, input);
    success(res, coupon, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const deleteCouponAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    await adminService.deleteCouponAdmin(id);
    success(res, { message: 'Coupon deleted' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// SITE SETTINGS CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getSiteSettings = async (req, res) => {
  try {
    const settings = await adminService.getSiteSettings();
    success(res, settings, 200);
  } catch (err) {
    console.error('[Settings] Get error:', err);
    error(res, err.message || 'Failed to fetch settings', 500);
  }
};

export const updateSiteSettings = async (req, res) => {
  try {
    console.log('[Settings] Update request:', req.body);
    
    const validated = updateSiteSettingsSchema.parse(req.body);
    const settings = await adminService.updateSiteSettings(validated);
    
    console.log('[Settings] Updated successfully');
    success(res, settings, 200);
  } catch (err) {
    console.error('[Settings] Update error:', err);
    
    if (err.name === 'ZodError') {
      const errorMessages = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
      return error(res, `Validation failed: ${errorMessages}`, 400);
    }
    
    error(res, err.message || 'Failed to update settings', 400);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// HOMEPAGE SETTINGS CONTROLLERS
// ════════════════════════════════════════════════════════════════════════════════

export const getHomepageSettings = async (req, res) => {
  try {
    const settings = await adminService.getHomepageSettings();
    success(res, settings, 200);
  } catch (err) {
    console.error('[Homepage Settings] Get error:', err);
    error(res, err.message || 'Failed to fetch homepage settings', 500);
  }
};

export const updateHomepageSettings = async (req, res) => {
  try {
    console.log('[Homepage Settings] Update request:', req.body);
    
    const validated = updateHomepageSettingsSchema.parse(req.body);
    const settings = await adminService.updateHomepageSettings(validated);
    
    console.log('[Homepage Settings] Updated successfully');
    success(res, settings, 200);
  } catch (err) {
    console.error('[Homepage Settings] Update error:', err);
    
    if (err.name === 'ZodError') {
      const errorMessages = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
      return error(res, `Validation failed: ${errorMessages}`, 400);
    }
    
    error(res, err.message || 'Failed to update homepage settings', 400);
  }
};

/**
 * Public API - Get Homepage Data with populated stores, coupons, articles
 */
export const getHomepageData = async (req, res) => {
  try {
    const data = await adminService.getHomepageData();
    success(res, data, 200);
  } catch (err) {
    console.error('[Homepage Data] Get error:', err);
    error(res, err.message || 'Failed to fetch homepage data', 500);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// CATEGORY CONTROLLERS - Add to end of admin.controller.js
// ════════════════════════════════════════════════════════════════════════════════

export const getCategories = async (req, res) => {
  try {
    const search = req.query.search;
    const categories = await adminService.getAllCategories(search);
    success(res, categories, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await adminService.getCategoryById(id);
    if (!category) throw new Error('Category not found');
    success(res, category, 200);
  } catch (err) {
    error(res, err.message, 404);
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    
    if (!name || !slug) {
      return error(res, 'Name and slug are required', 400);
    }

    const category = await adminService.createCategory({ name, slug, description });
    success(res, category, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description } = req.body;
    
    const category = await adminService.updateCategory(id, { name, slug, description });
    success(res, category, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await adminService.deleteCategory(id);
    success(res, { message: 'Category deleted successfully' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};


export const getNavBarSettings = async (req, res) => {
  try {
    console.log('[NavBar Settings] Get request received');
    
    const navbarData = await adminService.getNavBarSettings();
    
    console.log('[NavBar Settings] Retrieved successfully');
    
    return res.json({
      success: true,
      data: navbarData,
    });
  } catch (err) {
    console.error('[NavBar Settings] Get error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch navbar settings',
    });
  }
};



export const updateNavBarSettings = async (req, res) => {
  try {
    console.log('[NavBar Settings] Update request received');
    console.log('[NavBar Settings] Data:', JSON.stringify(req.body, null, 2));
    
    // The request body should contain the entire navbar structure
    const navbarData = req.body;
    
    // Validate that the structure contains required fields
    if (!navbarData || typeof navbarData !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Invalid navbar data structure',
      });
    }
    
    // Update settings
    const settings = await adminService.updateNavBarSettings(navbarData);
    
    console.log('[NavBar Settings] Updated successfully');
    
    return res.json({
      success: true,
      message: 'Navbar settings updated successfully',
      data: settings,
    });
  } catch (err) {
    console.error('[NavBar Settings] Update error:', err);
    return res.status(400).json({
      success: false,
      message: err.message || 'Failed to update navbar settings',
    });
  }
};
