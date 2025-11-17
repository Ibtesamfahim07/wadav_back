// src/services/admin.service.js
// COMPLETE UPDATED FILE - All Blog Post Services with Markdown Support

import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { signToken } from '../utils/jwt.js';

// ════════════════════════════════════════════════════════════════════════════════
// AUTHENTICATION SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const adminLogin = async ({ username, password }) => {
  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw new Error('Invalid credentials');
  }

  const token = signToken({ id: admin.id, role: 'admin' });
  await prisma.token.create({
    data: { 
      token, 
      type: 'access', 
      adminId: admin.id, 
      expiresAt: new Date(Date.now() + 15 * 60 * 1000) 
    },
  });

  return { token };
};

export const createUser = async ({ name, password, storeId }) => {
  const hashed = await bcrypt.hash(password, 10);
  return await prisma.user.create({
    data: { name, password: hashed, storeId },
    select: { id: true, name: true },
  });
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG AUTHOR SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogAuthors = async (search) => {
  return await prisma.blogAuthor.findMany({
    where: search ? {
      OR: [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ],
    } : {},
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: { fullName: 'asc' },
  });
};

export const getBlogAuthorById = async (authorId) => {
  return await prisma.blogAuthor.findUnique({
    where: { authorId: Number(authorId) },
    include: {
      posts: {
        select: {
          postId: true,
          title: true,
          slug: true,
          createdAt: true,
          featuredImage: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
      _count: {
        select: { posts: true },
      },
    },
  });
};

export const createBlogAuthor = async (data) => {
  return await prisma.blogAuthor.create({ data });
};

export const updateBlogAuthor = async (authorId, data) => {
  return await prisma.blogAuthor.update({
    where: { authorId: Number(authorId) },
    data,
  });
};

export const deleteBlogAuthor = async (authorId) => {
  return await prisma.blogAuthor.delete({
    where: { authorId: Number(authorId) },
  });
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG CATEGORY SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogCategories = async (search) => {
  return await prisma.blogCategory.findMany({
    where: search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ],
    } : {},
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: { name: 'asc' },
  });
};

export const getBlogCategoryById = async (categoryId) => {
  return await prisma.blogCategory.findUnique({
    where: { categoryId: Number(categoryId) },
    include: {
      _count: {
        select: { posts: true },
      },
    },
  });
};

export const createBlogCategory = async (data) => {
  return await prisma.blogCategory.create({ data });
};

export const updateBlogCategory = async (categoryId, data) => {
  return await prisma.blogCategory.update({
    where: { categoryId: Number(categoryId) },
    data,
  });
};

export const deleteBlogCategory = async (categoryId) => {
  return await prisma.blogCategory.delete({
    where: { categoryId: Number(categoryId) },
  });
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG TAG SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogTags = async (search) => {
  return await prisma.blogTag.findMany({
    where: search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ],
    } : {},
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: { name: 'asc' },
  });
};

export const getBlogTagById = async (tagId) => {
  return await prisma.blogTag.findUnique({
    where: { tagId: Number(tagId) },
    include: {
      _count: {
        select: { posts: true },
      },
    },
  });
};

export const createBlogTag = async (data) => {
  return await prisma.blogTag.create({ data });
};

export const updateBlogTag = async (tagId, data) => {
  return await prisma.blogTag.update({
    where: { tagId: Number(tagId) },
    data,
  });
};

export const deleteBlogTag = async (tagId) => {
  return await prisma.blogTag.delete({
    where: { tagId: Number(tagId) },
  });
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG POST SERVICES - ADMIN (WITH MARKDOWN SUPPORT)
// ════════════════════════════════════════════════════════════════════════════════

/**
 * Get All Blog Posts (Admin)
 */
export const getBlogPosts = async (search) => {
  return await prisma.blogPost.findMany({
    where: search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { slug: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {},
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
      categories: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
      tags: {
        select: {
          tagId: true,
          name: true,
          slug: true,
        },
      },
      _count: {
        select: { comments: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

/**
 * Get Single Blog Post by ID (Admin - includes all fields)
 */
export const getBlogPostById = async (postId) => {
  return await prisma.blogPost.findUnique({
    where: { postId: Number(postId) },
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
          email: true,
          bio: true,
          profilePic: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
      categories: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
      tags: {
        select: {
          tagId: true,
          name: true,
          slug: true,
        },
      },
      comments: {
        where: { status: 'approved' },
        select: {
          commentId: true,
          commenterName: true,
          comment: true,
          commentedAt: true,
        },
        orderBy: { commentedAt: 'desc' },
        take: 10,
      },
      _count: {
        select: { comments: true },
      },
    },
  });
};

/**
 * Create Blog Post with Markdown Content (Stored as JSON)
 */
export const createBlogPost = async (data) => {
  const {
    categories,
    tags,
    publishDate,
    content,
    ...postData
  } = data;

  return await prisma.blogPost.create({
    data: {
      ...postData,
      content: content || '',
      publishDate: publishDate ? new Date(publishDate) : null,
      categories: categories && categories.length > 0
        ? { connect: categories.map((id) => ({ categoryId: id })) }
        : undefined,
      tags: tags && tags.length > 0
        ? { connect: tags.map((id) => ({ tagId: id })) }
        : undefined,
    },
    include: {
      author: true,
      primaryCategory: true,
      categories: true,
      tags: true,
    },
  });
};

/**
 * Update Blog Post
 */
export const updateBlogPost = async (postId, data) => {
  const {
    categories,
    tags,
    publishDate,
    content,
    ...postData
  } = data;

  return await prisma.blogPost.update({
    where: { postId: Number(postId) },
    data: {
      ...postData,
      ...(content !== undefined && { content }),
      publishDate:
        publishDate instanceof Date
          ? publishDate
          : publishDate
            ? new Date(publishDate)
            : undefined,
      categories:
        categories && categories.length > 0
          ? { set: categories.map((id) => ({ categoryId: id })) }
          : undefined,
      tags:
        tags && tags.length > 0
          ? { set: tags.map((id) => ({ tagId: id })) }
          : undefined,
    },
    include: {
      author: true,
      primaryCategory: true,
      categories: true,
      tags: true,
    },
  });
};

/**
 * Delete Blog Post
 */
export const deleteBlogPost = async (postId) => {
  // Delete associated comments first
  await prisma.blogComment.deleteMany({
    where: { postId: Number(postId) },
  });

  // Delete the post
  return await prisma.blogPost.delete({
    where: { postId: Number(postId) },
  });
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG POST SERVICES - PUBLIC API
// ════════════════════════════════════════════════════════════════════════════════

/**
 * Get Blog Post by Slug (Public/Frontend)
 */
export const getBlogPostBySlug = async (slug) => {
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
          email: true,
          bio: true,
          profilePic: true,
          socialTwitter: true,
          socialLinkedin: true,
          socialFacebook: true,
          socialInstagram: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
      categories: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
      tags: {
        select: {
          tagId: true,
          name: true,
          slug: true,
        },
      },
      comments: {
        where: { status: 'approved' },
        select: {
          commentId: true,
          commenterName: true,
          comment: true,
          commentedAt: true,
        },
        orderBy: { commentedAt: 'desc' },
        take: 20,
      },
      _count: {
        select: { comments: true },
      },
    },
  });

  return post;
};

/**
 * Increment Post View Count
 */
export const incrementPostViews = async (postId) => {
  return await prisma.blogPost.update({
    where: { postId },
    data: {
      views: { increment: 1 },
    },
  });
};

/**
 * Get Featured Posts (For Homepage)
 */
export const getFeaturedPosts = async (limit = 5) => {
  return await prisma.blogPost.findMany({
    where: {
      status: 'published',
      isFeatured: true,
      publishDate: { lte: new Date() },
    },
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
          profilePic: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: { publishDate: 'desc' },
    take: limit,
  });
};

/**
 * Get Recent Posts (For Homepage/Sidebar)
 */
export const getRecentPosts = async (limit = 10) => {
  return await prisma.blogPost.findMany({
    where: {
      status: 'published',
      publishDate: { lte: new Date() },
    },
    select: {
      postId: true,
      title: true,
      slug: true,
      excerpt: true,
      featuredImage: true,
      publishDate: true,
      views: true,
      author: {
        select: {
          authorId: true,
          fullName: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: { publishDate: 'desc' },
    take: limit,
  });
};

/**
 * Get Posts by Category
 */
export const getPostsByCategory = async (categorySlug, limit = 10) => {
  return await prisma.blogPost.findMany({
    where: {
      status: 'published',
      publishDate: { lte: new Date() },
      primaryCategory: {
        slug: categorySlug,
      },
    },
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
          profilePic: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: { publishDate: 'desc' },
    take: limit,
  });
};

/**
 * Get Posts by Tag
 */
export const getPostsByTag = async (tagSlug, limit = 10) => {
  return await prisma.blogPost.findMany({
    where: {
      status: 'published',
      publishDate: { lte: new Date() },
      tags: {
        some: {
          slug: tagSlug,
        },
      },
    },
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
          profilePic: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: { publishDate: 'desc' },
    take: limit,
  });
};

/**
 * Search Blog Posts
 */
export const searchBlogPosts = async (query, limit = 20) => {
  return await prisma.blogPost.findMany({
    where: {
      status: 'published',
      publishDate: { lte: new Date() },
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { excerpt: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
      ],
    },
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
          profilePic: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: { views: 'desc' },
    take: limit,
  });
};

/**
 * Get Related Posts (By category and tags)
 */
export const getRelatedPosts = async (postId, limit = 5) => {
  const post = await prisma.blogPost.findUnique({
    where: { postId },
    select: {
      categoryId: true,
      tags: { select: { tagId: true } },
    },
  });

  if (!post) return [];

  const tagIds = post.tags.map((t) => t.tagId);

  return await prisma.blogPost.findMany({
    where: {
      postId: { not: postId },
      status: 'published',
      publishDate: { lte: new Date() },
      OR: [
        { categoryId: post.categoryId },
        { tags: { some: { tagId: { in: tagIds } } } },
      ],
    },
    include: {
      author: {
        select: {
          authorId: true,
          fullName: true,
        },
      },
      primaryCategory: {
        select: {
          categoryId: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: { publishDate: 'desc' },
    take: limit,
  });
};

// ════════════════════════════════════════════════════════════════════════════════
// BLOG COMMENT SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const getBlogComments = async (postId) => {
  return await prisma.blogComment.findMany({
    where: postId ? { postId: Number(postId) } : {},
    orderBy: { commentedAt: 'desc' },
  });
};

export const createBlogComment = async (data) => {
  return await prisma.blogComment.create({ data });
};

export const updateBlogComment = async (commentId, data) => {
  return await prisma.blogComment.update({
    where: { commentId: Number(commentId) },
    data,
  });
};

export const deleteBlogComment = async (commentId) => {
  return await prisma.blogComment.delete({
    where: { commentId: Number(commentId) },
  });
};

// ════════════════════════════════════════════════════════════════════════════════
// STORE SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const getAllStores = async (search) => {
  return await prisma.store.findMany({
    where: search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ],
    } : {},
    include: {
      user: { select: { id: true, name: true } },
      coupons: true,
      _count: { select: { coupons: true } },
    },
    orderBy: { name: 'asc' },
  });
};

export const createStoreAdmin = async (data) => {
  const { name, slug } = data;

  const existing = await prisma.store.findFirst({
    where: { OR: [{ name }, { slug }] },
  });
  if (existing) throw new Error('Store name or slug already exists');

  return await prisma.store.create({
    data,
    include: { user: true, coupons: true },
  });
};

export const updateStoreAdmin = async (id, data) => {
  const store = await prisma.store.findUnique({ where: { id } });
  if (!store) throw new Error('Store not found');

  if (data.name || data.slug) {
    const conflict = await prisma.store.findFirst({
      where: {
        OR: [{ name: data.name }, { slug: data.slug }],
        id: { not: id },
      },
    });
    if (conflict) throw new Error('Store name or slug already taken');
  }

  return await prisma.store.update({
    where: { id },
    data,
    include: { user: true, coupons: true },
  });
};

export const deleteStoreAdmin = async (id) => {
  const store = await prisma.store.findUnique({ where: { id } });
  if (!store) throw new Error('Store not found');

  await prisma.coupon.deleteMany({ where: { storeId: id } });
  await prisma.store.delete({ where: { id } });
};

// ════════════════════════════════════════════════════════════════════════════════
// COUPON SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const getAllCoupons = async () => {
  return await prisma.coupon.findMany({
    include: {
      storeRef: {
        select: { 
          id: true, 
          name: true, 
          slug: true,
          logo: true,
          url: true,
          category: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const createCouponAdmin = async (data) => {
  const { code, storeId } = data;
  
  // Check if coupon code already exists for this store
  const existing = await prisma.coupon.findFirst({
    where: { code, storeId },
  });
  if (existing) throw new Error('Coupon code already exists for this store');

  // Create the coupon
  const coupon = await prisma.coupon.create({
    data,
    include: { 
      storeRef: {
        select: {
          id: true,
          name: true,
          slug: true,
          logo: true,
          url: true,
          category: true,
        },
      },
    },
  });

  // Increment store coupon count
  await prisma.store.update({
    where: { id: storeId },
    data: { couponsCount: { increment: 1 } },
  });

  return coupon;
};

export const updateCouponAdmin = async (id, data) => {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new Error('Coupon not found');

  // Check if code conflicts with another coupon in the same store
  if (data.code && data.code !== coupon.code) {
    const conflict = await prisma.coupon.findFirst({
      where: { 
        code: data.code, 
        storeId: coupon.storeId, 
        id: { not: id } 
      },
    });
    if (conflict) throw new Error('Coupon code already exists');
  }

  return await prisma.coupon.update({
    where: { id },
    data,
    include: { 
      storeRef: {
        select: {
          id: true,
          name: true,
          slug: true,
          logo: true,
          url: true,
          category: true,
        },
      },
    },
  });
};

export const deleteCouponAdmin = async (id) => {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new Error('Coupon not found');

  await prisma.coupon.delete({ where: { id } });
  
  // Decrement store coupon count
  await prisma.store.update({
    where: { id: coupon.storeId },
    data: { couponsCount: { decrement: 1 } },
  });
};