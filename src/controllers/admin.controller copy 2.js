// src/controllers/admin.controller.js
import { adminLoginSchema, createBlogAuthorSchema, updateBlogAuthorSchema, createBlogCategorySchema, updateBlogCategorySchema, createBlogTagSchema, updateBlogTagSchema, createBlogPostSchema, updateBlogPostSchema, createBlogCommentSchema, updateBlogCommentSchema } from '../validations/admin.validation.js';
import { createUserSchema } from '../validations/user.validation.js';
import * as adminService from '../services/admin.service.js';
import { success, error } from '../utils/response.js';

export const login = async (req, res) => {
  try {
    const input = adminLoginSchema.parse(req.body);
    const result = await adminService.adminLogin(input);
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 401);
  }
};

export const createUser = async (req, res) => {
  try {
    const input = createUserSchema.parse(req.body);
    const user = await adminService.createUser(input);
    
    // Make sure response has success: true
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

// Blog Author Controllers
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

// Blog Category Controllers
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

// Blog Tag Controllers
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

// Blog Post Controllers
export const getBlogPosts = async (req, res) => {
  try {
    const search = req.query.search;
    const posts = await adminService.getBlogPosts(search);
    success(res, posts, 200);
  } catch (err) {
    error(res, err.message, 500);
  }
};

export const getBlogPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await adminService.getBlogPostById(postId);
    if (!post) throw new Error('Post not found');
    success(res, post, 200);
  } catch (err) {
    error(res, err.message, 404);
  }
};

// src/controllers/admin.controller.js

// ──────────────────────────────────────────────────────────────────────
//  createBlogPost – replace the whole try block with this
// ──────────────────────────────────────────────────────────────────────
export const createBlogPost = async (req, res) => {
  try {
    const raw = req.body;

    // Let Zod handle parsing + coercion
    const input = {
      ...raw,
      // These will be coerced by Zod schema
      authorId: raw.authorId,
      categoryId: raw.categoryId,
      isFeatured: raw.isFeatured,
      categories: raw.categories,
      tags: raw.tags,
      publishDate: raw.publishDate,
    };

    // Zod will:
    // - coerce strings → numbers
    // - coerce "1"/"0"/"true"/"false" → boolean
    // - parse JSON strings → arrays
    const validated = createBlogPostSchema.parse(input);

    const featuredImage = req.file ? `/public/uploads/${req.file.filename}` : undefined;

    const post = await adminService.createBlogPost({ ...validated, featuredImage });
    success(res, post, 201);
  } catch (err) {
    console.error('Create post error:', err);
    error(res, err.message || 'Invalid data', 400);
  }
};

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

    const validated = updateBlogPostSchema.parse(input);

    const featuredImage = req.file ? `/public/uploads/${req.file.filename}` : undefined;

    const post = await adminService.updateBlogPost(postId, { ...validated, featuredImage });
    success(res, post, 200);
  } catch (err) {
    console.error('Update post error:', err);
    error(res, err.message || 'Invalid data', 400);
  }
};

export const deleteBlogPost = async (req, res) => {
  try {
    const { postId } = req.params;
    await adminService.deleteBlogPost(postId);
    success(res, { message: 'Post deleted' }, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// Blog Comment Controllers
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



// === STORE CONTROLLERS ===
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

// === COUPON CONTROLLERS ===
export const getAllCoupons = async (req, res) => {
  try {
    console.log('[Admin] Fetching all coupons...');
    const coupons = await adminService.getAllCoupons();
    console.log('[Admin] Found', coupons.length, 'coupons');
    console.log('[Admin] Sample coupon:', coupons[0]); // Check structure
    success(res, coupons, 200);
  } catch (err) {
    console.error('[Admin] Get coupons error:', err);
    error(res, err.message, 500);
  }
};

export const createCouponAdmin = async (req, res) => {
  try {
    console.log('[Admin] Creating coupon:', req.body);
    const input = req.body;
    const coupon = await adminService.createCouponAdmin(input);
    console.log('[Admin] Coupon created:', coupon);
    success(res, coupon, 201);
  } catch (err) {
    console.error('[Admin] Create coupon error:', err);
    error(res, err.message, 400);
  }
};

export const updateCouponAdmin = async (req, res) => {
  try {
    console.log('[Admin] Updating coupon:', req.params.id, req.body);
    const { id } = req.params;
    const input = req.body;
    const coupon = await adminService.updateCouponAdmin(id, input);
    console.log('[Admin] Coupon updated:', coupon);
    success(res, coupon, 200);
  } catch (err) {
    console.error('[Admin] Update coupon error:', err);
    error(res, err.message, 400);
  }
};

export const deleteCouponAdmin = async (req, res) => {
  try {
    console.log('[Admin] Deleting coupon:', req.params.id);
    const { id } = req.params;
    await adminService.deleteCouponAdmin(id);
    console.log('[Admin] Coupon deleted successfully');
    success(res, { message: 'Coupon deleted' }, 200);
  } catch (err) {
    console.error('[Admin] Delete coupon error:', err);
    error(res, err.message, 400);
  }
};