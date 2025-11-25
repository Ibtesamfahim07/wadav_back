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

// In src/services/admin.service.js
// Replace your updateCouponAdmin and createCouponAdmin functions with these:

// In createCouponAdmin function
export const createCouponAdmin = async (data) => {
  const { code, storeId, expiryDate, verified, ...rest } = data;
  
  const existing = await prisma.coupon.findFirst({
    where: { code, storeId },
  });
  if (existing) throw new Error('Coupon code already exists for this store');

  const coupon = await prisma.coupon.create({
    data: {
      ...rest,
      code,
      storeId,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      verified: verified ?? false,  // NEW FIELD
    },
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

  await prisma.store.update({
    where: { id: storeId },
    data: { couponsCount: { increment: 1 } },
  });

  return coupon;
};

// In updateCouponAdmin function
export const updateCouponAdmin = async (id, data) => {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new Error('Coupon not found');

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

  const { expiryDate, verified, ...rest } = data;

  return await prisma.coupon.update({
    where: { id },
    data: {
      ...rest,
      ...(expiryDate !== undefined && {
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      }),
      ...(verified !== undefined && { verified }),  // NEW FIELD
    },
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



// ════════════════════════════════════════════════════════════════════════════════
// SITE SETTINGS SERVICES
// ════════════════════════════════════════════════════════════════════════════════

/**
 * Get Site Settings
 */
export const getSiteSettings = async () => {
  let settings = await prisma.siteSettings.findFirst({
    orderBy: { id: 'desc' },
  });

  // If no settings exist, create default
  if (!settings) {
    settings = await prisma.siteSettings.create({
      data: {
        siteTitle: 'CouponHub',
        siteDescription: 'Find the best coupons and deals',
        affiliateDisclaimer: 'We may earn a commission from purchases made through our links.',
        pageMeta: {
          home: { title: '', description: '', keywords: '' },
          stores: { title: '', description: '', keywords: '' },
          blog: { title: '', description: '', keywords: '' },
          about: { title: '', description: '', keywords: '' },
          contact: { title: '', description: '', keywords: '' },
        },
        categoryContent: {
          fashion: { description: '', featuredStores: [], relatedCategories: [] },
          electronics: { description: '', featuredStores: [], relatedCategories: [] },
          beauty: { description: '', featuredStores: [], relatedCategories: [] },
        },
      },
    });
  }

  // Transform for frontend
  return {
    siteTitle: settings.siteTitle || '',
    siteDescription: settings.siteDescription || '',
    affiliateDisclaimer: settings.affiliateDisclaimer || '',
    socialMedia: {
      facebook: settings.socialFacebook || '',
      instagram: settings.socialInstagram || '',
      twitter: settings.socialTwitter || '',
    },
    pageMeta: settings.pageMeta || {},
    categoryContent: settings.categoryContent || {},
  };
};

/**
 * Update Site Settings
 */
export const updateSiteSettings = async (data) => {
  const { socialMedia, pageMeta, categoryContent, ...mainFields } = data;

  // Get existing settings
  let settings = await prisma.siteSettings.findFirst({
    orderBy: { id: 'desc' },
  });

  const updateData = {
    ...mainFields,
    ...(socialMedia && {
      socialFacebook: socialMedia.facebook || null,
      socialInstagram: socialMedia.instagram || null,
      socialTwitter: socialMedia.twitter || null,
    }),
    ...(pageMeta && { pageMeta }),
    ...(categoryContent && { categoryContent }),
  };

  if (settings) {
    // Update existing
    settings = await prisma.siteSettings.update({
      where: { id: settings.id },
      data: updateData,
    });
  } else {
    // Create new
    settings = await prisma.siteSettings.create({
      data: updateData,
    });
  }

  // Transform for frontend
  return {
    siteTitle: settings.siteTitle || '',
    siteDescription: settings.siteDescription || '',
    affiliateDisclaimer: settings.affiliateDisclaimer || '',
    socialMedia: {
      facebook: settings.socialFacebook || '',
      instagram: settings.socialInstagram || '',
      twitter: settings.socialTwitter || '',
    },
    pageMeta: settings.pageMeta || {},
    categoryContent: settings.categoryContent || {},
  };
};

// ════════════════════════════════════════════════════════════════════════════════
// HOMEPAGE SETTINGS SERVICES
// ════════════════════════════════════════════════════════════════════════════════

/**
 * Get Homepage Settings
 */
export const getHomepageSettings = async () => {
  let settings = await prisma.homepageSettings.findFirst({
    orderBy: { id: 'desc' },
  });

  // If no settings exist, create default
  if (!settings) {
    settings = await prisma.homepageSettings.create({
      data: {
        heroTitle: 'Online Coupons and Promo Codes',
        topCouponsTitle: "Today's Top Coupons and Discount Codes",
        topCouponsDescription: 'Wadav.com is where all the coupons and deals come along, discover the extraordinary things that may include deal in coupons.',
        maxCouponsDisplay: 10,
        featuredArticlesTitle: 'Featured Articles',
        topStoresTitle: 'Our Top Stores',
        popularStoresTitle: 'Popular Stores',
        showAlphabeticalIndex: true,
        alphabeticalIndexTitle: 'Coupon Stores by Letter:',
      },
    });
  }

  // Transform for frontend
  return {
    heroTitle: settings.heroTitle || '',
    heroStoreIds: settings.heroStoreIds || [],
    topCouponsTitle: settings.topCouponsTitle || '',
    topCouponsDescription: settings.topCouponsDescription || '',
    maxCouponsDisplay: settings.maxCouponsDisplay || 10,
    featuredCouponIds: settings.featuredCouponIds || [],
    featuredArticlesTitle: settings.featuredArticlesTitle || '',
    featuredBlogPostIds: settings.featuredBlogPostIds || [],
    featuredStoreIds: settings.featuredStoreIds || [],
    topStoresTitle: settings.topStoresTitle || '',
    topStoreIds: settings.topStoreIds || [],
    popularStoresTitle: settings.popularStoresTitle || '',
    popularStoreIds: settings.popularStoreIds || [],
    showAlphabeticalIndex: settings.showAlphabeticalIndex ?? true,
    alphabeticalIndexTitle: settings.alphabeticalIndexTitle || '',
  };
};

/**
 * Update Homepage Settings
 */
export const updateHomepageSettings = async (data) => {
  // Get existing settings
  let settings = await prisma.homepageSettings.findFirst({
    orderBy: { id: 'desc' },
  });

  if (settings) {
    // Update existing
    settings = await prisma.homepageSettings.update({
      where: { id: settings.id },
      data,
    });
  } else {
    // Create new
    settings = await prisma.homepageSettings.create({
      data,
    });
  }

  // Transform for frontend
  return {
    heroTitle: settings.heroTitle || '',
    heroStoreIds: settings.heroStoreIds || [],
    topCouponsTitle: settings.topCouponsTitle || '',
    topCouponsDescription: settings.topCouponsDescription || '',
    maxCouponsDisplay: settings.maxCouponsDisplay || 10,
    featuredCouponIds: settings.featuredCouponIds || [],
    featuredArticlesTitle: settings.featuredArticlesTitle || '',
    featuredBlogPostIds: settings.featuredBlogPostIds || [],
    featuredStoreIds: settings.featuredStoreIds || [],
    topStoresTitle: settings.topStoresTitle || '',
    topStoreIds: settings.topStoreIds || [],
    popularStoresTitle: settings.popularStoresTitle || '',
    popularStoreIds: settings.popularStoreIds || [],
    showAlphabeticalIndex: settings.showAlphabeticalIndex ?? true,
    alphabeticalIndexTitle: settings.alphabeticalIndexTitle || '',
  };
};

/**
 * Get Homepage Data (Public API - with populated data)
 */
export const getHomepageData = async () => {
  const settings = await getHomepageSettings();
  
  // Get featured stores
  let heroStores = [];
  if (settings.heroStoreIds?.length > 0) {
    heroStores = await prisma.store.findMany({
      where: { id: { in: settings.heroStoreIds } },
      select: { id: true, name: true, slug: true, logo: true, url: true },
    });
  } else {
    heroStores = await prisma.store.findMany({
      take: 8,
      select: { id: true, name: true, slug: true, logo: true, url: true },
      orderBy: { name: 'asc' },
    });
  }

  // Get featured coupons
  let featuredCoupons = [];
  if (settings.featuredCouponIds?.length > 0) {
    featuredCoupons = await prisma.coupon.findMany({
      where: { id: { in: settings.featuredCouponIds }, active: true },
      include: {
        storeRef: { select: { id: true, name: true, slug: true, logo: true } },
      },
      take: settings.maxCouponsDisplay,
    });
  } else {
    featuredCoupons = await prisma.coupon.findMany({
      where: { active: true },
      include: {
        storeRef: { select: { id: true, name: true, slug: true, logo: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: settings.maxCouponsDisplay,
    });
  }

  // Get featured articles
  let featuredArticles = [];
  if (settings.featuredBlogPostIds?.length > 0) {
    const postIds = settings.featuredBlogPostIds.map(id => parseInt(id));
    featuredArticles = await prisma.blogPost.findMany({
      where: { postId: { in: postIds }, status: 'published' },
      include: {
        author: { select: { authorId: true, fullName: true, profilePic: true } },
        primaryCategory: { select: { categoryId: true, name: true, slug: true } },
      },
      take: 3,
    });
  } else {
    featuredArticles = await prisma.blogPost.findMany({
      where: { status: 'published' },
      include: {
        author: { select: { authorId: true, fullName: true, profilePic: true } },
        primaryCategory: { select: { categoryId: true, name: true, slug: true } },
      },
      orderBy: { publishDate: 'desc' },
      take: 3,
    });
  }

  // Get top stores
  let topStores = [];
  if (settings.topStoreIds?.length > 0) {
    topStores = await prisma.store.findMany({
      where: { id: { in: settings.topStoreIds } },
      select: { id: true, name: true, slug: true, couponsCount: true },
    });
  } else {
    topStores = await prisma.store.findMany({
      take: 8,
      select: { id: true, name: true, slug: true, couponsCount: true },
      orderBy: { couponsCount: 'desc' },
    });
  }

  // Get popular stores
  let popularStores = [];
  if (settings.popularStoreIds?.length > 0) {
    popularStores = await prisma.store.findMany({
      where: { id: { in: settings.popularStoreIds } },
      select: { id: true, name: true, slug: true, couponsCount: true },
    });
  } else {
    popularStores = await prisma.store.findMany({
      select: { id: true, name: true, slug: true, couponsCount: true },
      orderBy: { name: 'asc' },
    });
  }

  return {
    settings,
    heroStores,
    featuredCoupons,
    featuredArticles,
    topStores,
    popularStores,
  };
};

// ════════════════════════════════════════════════════════════════════════════════
// CATEGORY SERVICES - Add to end of admin.service.js
// ════════════════════════════════════════════════════════════════════════════════

export const getAllCategories = async (search) => {
  return await prisma.category.findMany({
    where: search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ],
    } : {},
    orderBy: { name: 'asc' },
  });
};

export const getCategoryById = async (id) => {
  return await prisma.category.findUnique({
    where: { id },
  });
};

export const createCategory = async (data) => {
  const { name, slug } = data;

  // Check if name or slug already exists
  const existing = await prisma.category.findFirst({
    where: { OR: [{ name }, { slug }] },
  });
  if (existing) throw new Error('Category name or slug already exists');

  return await prisma.category.create({ data });
};

export const updateCategory = async (id, data) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new Error('Category not found');

  // Check if name or slug conflicts with another category
  if (data.name || data.slug) {
    const conflict = await prisma.category.findFirst({
      where: {
        OR: [{ name: data.name }, { slug: data.slug }],
        id: { not: id },
      },
    });
    if (conflict) throw new Error('Category name or slug already taken');
  }

  return await prisma.category.update({
    where: { id },
    data,
  });
};

export const deleteCategory = async (id) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new Error('Category not found');

  await prisma.category.delete({ where: { id } });
};


// ════════════════════════════════════════════════════════════════════════════════
// NAVBAR SETTINGS SERVICES
// ════════════════════════════════════════════════════════════════════════════════

export const getNavBarSettings = async () => {
  let settings = await prisma.navBarSettings.findFirst({
    orderBy: { id: 'desc' },
  });

  // If no settings exist, create default
  if (!settings) {
    settings = await prisma.navBarSettings.create({
      data: {
        navbarData: {
          company: {
            id: 'company',
            title: 'Company',
            order: 1,
            items: [
              { id: '1', label: 'About Dealhub', order: 1 },
              { id: '2', label: 'Contact Us', order: 2 },
              { id: '3', label: 'Privacy Policy', order: 3 },
              { id: '4', label: 'Term Of Use', order: 4 },
              { id: '5', label: 'Blog', order: 5 },
            ],
          },
          specialEvents: {
            id: 'specialEvents',
            title: 'Special Events',
            order: 2,
            items: [
              { id: '6', label: 'Halloween', order: 1 },
              { id: '7', label: "Mother's Day", order: 2 },
              { id: '8', label: 'Labor Day', order: 3 },
              { id: '9', label: "Father's Day", order: 4 },
              { id: '10', label: 'Black Friday', order: 5 },
              { id: '11', label: 'Cyber Monday', order: 6 },
              { id: '12', label: 'Christmas', order: 7 },
            ],
          },
          resources: {
            id: 'resources',
            title: 'Resources',
            order: 3,
            items: [
              { id: '13', label: 'Careers', order: 1 },
              { id: '14', label: 'Media Kit', order: 2 },
              { id: '15', label: 'Dealhub For Students', order: 3 },
              { id: '16', label: 'Student Discounts', order: 4 },
              { id: '17', label: 'Military Discounts', order: 5 },
            ],
          },
          popularCategories: {
            id: 'popularCategories',
            title: 'Popular Categories',
            order: 4,
            items: [
              { id: '18', label: 'Fashion', order: 1 },
              { id: '19', label: 'Electronics', order: 2 },
              { id: '20', label: 'Travel', order: 3 },
              { id: '21', label: 'Food & Dining', order: 4 },
            ],
          },
        },
      },
    });
  }

  return settings.navbarData;
};

// ADD THIS FUNCTION:
export const updateNavBarSettings = async (navbarData) => {
  let settings = await prisma.navBarSettings.findFirst({
    orderBy: { id: 'desc' },
  });

  if (settings) {
    settings = await prisma.navBarSettings.update({
      where: { id: settings.id },
      data: { navbarData },
    });
  } else {
    settings = await prisma.navBarSettings.create({
      data: { navbarData },
    });
  }

  return settings.navbarData;
};