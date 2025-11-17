// src/services/admin.service.js
import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { signToken } from '../utils/jwt.js';

export const adminLogin = async ({ username, password }) => {
  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw new Error('Invalid credentials');
  }

  const token = signToken({ id: admin.id, role: 'admin' });
  await prisma.token.create({
    data: { token, type: 'access', adminId: admin.id, expiresAt: new Date(Date.now() + 15 * 60 * 1000) },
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

// Blog Author Services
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

// Blog Category Services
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

// Blog Tag Services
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

// Blog Post Services
export const getBlogPosts = async (search) => {
  return await prisma.blogPost.findMany({
    where: search ? {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ],
    } : {},
    include: {
      author: true,
      primaryCategory: true,
      categories: true,
      tags: true,
      _count: { select: { comments: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getBlogPostById = async (postId) => {
  return await prisma.blogPost.findUnique({
    where: { postId: Number(postId) },
    include: {
      author: true,
      primaryCategory: true,
      categories: true,
      tags: true,
      comments: true,
    },
  });
};

export const createBlogPost = async (data) => {
  const { categories, tags, publishDate, ...postData } = data;
  return await prisma.blogPost.create({
    data: {
      ...postData,
      publishDate: publishDate ? new Date(publishDate) : null,
      categories: categories ? { connect: categories.map(id => ({ categoryId: id })) } : undefined,
      tags: tags ? { connect: tags.map(id => ({ tagId: id })) } : undefined,
    },
  });
};

export const updateBlogPost = async (postId, data) => {
  const { categories, tags, publishDate, ...postData } = data;
  return await prisma.blogPost.update({
    where: { postId: Number(postId) },
    data: {
      ...postData,
      publishDate: publishDate ? new Date(publishDate) : undefined,
      categories: categories ? { set: categories.map(id => ({ categoryId: id })) } : undefined,
      tags: tags ? { set: tags.map(id => ({ tagId: id })) } : undefined,
    },
  });
};

export const deleteBlogPost = async (postId) => {
  return await prisma.blogPost.delete({
    where: { postId: Number(postId) },
  });
};

// Blog Comment Services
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




// src/services/admin.service.js - STORE SERVICES SECTION ONLY

// === STORE SERVICES ===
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
    orderBy: { name: 'asc' }, // ← CHANGED FROM createdAt to name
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

// === COUPON SERVICES ===
// src/services/admin.service.js - COUPON SERVICES SECTION ONLY
// Replace your existing coupon services with these:

// === COUPON SERVICES ===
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