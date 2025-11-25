// src/services/open.service.js
import prisma from '../config/database.js';

/**
 * Get all stores with full details
 * Matches admin getAllStores structure
 */
export const getAllStores = async (search) => {
  return await prisma.store.findMany({
    where: search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ],
    } : {},
    include: {
      user: { 
        select: { id: true, name: true } 
      },
      coupons: {
        where: { active: true },
        select: {
          id: true,
          code: true,
          title: true,
          discount: true,
        },
      },
      _count: { 
        select: { coupons: true } 
      },
    },
    orderBy: { name: 'asc' },
  });
};

/**
 * Get all active coupons with store reference
 */
export const getAllCoupons = async () => {
  return await prisma.coupon.findMany({
    where: { active: true },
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

/**
 * Get store by slug with full details
 */
export const getStoreBySlug = async (slug) => {
  const store = await prisma.store.findUnique({
    where: { slug },
    include: {
      user: { 
        select: { id: true, name: true } 
      },
      coupons: {
        where: { active: true },
        include: {
          storeRef: {
            select: { 
              id: true, 
              name: true, 
              slug: true,
              logo: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      _count: { 
        select: { coupons: true } 
      },
    },
  });

  if (!store) throw new Error('Store not found');
  return store;
};

/**
 * Get coupons by store slug
 */
export const getCouponsByStoreSlug = async (slug) => {
  const store = await prisma.store.findUnique({
    where: { slug },
    include: {
      coupons: {
        where: { active: true },
        include: {
          storeRef: {
            select: { 
              id: true, 
              name: true, 
              slug: true,
              logo: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!store) throw new Error('Store not found');
  return { 
    store, 
    coupons: store.coupons 
  };
};

/**
 * Get featured stores (for homepage)
 */
export const getFeaturedStores = async (limit = 8) => {
  return await prisma.store.findMany({
    take: limit,
    include: {
      coupons: {
        where: { active: true },
        select: { id: true },
      },
      _count: { 
        select: { coupons: true } 
      },
    },
    orderBy: { couponsCount: 'desc' },
  });
};

/**
 * Get all stores alphabetically
 */
export const getStoresAlphabetically = async () => {
  return await prisma.store.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      _count: { 
        select: { coupons: true } 
      },
    },
    orderBy: { name: 'asc' },
  });
};

/**
 * Search stores
 */
export const searchStores = async (query, limit = 20) => {
  return await prisma.store.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { category: { contains: query, mode: 'insensitive' } },
      ],
    },
    include: {
      coupons: {
        where: { active: true },
        select: { id: true },
      },
      _count: { 
        select: { coupons: true } 
      },
    },
    orderBy: { name: 'asc' },
    take: limit,
  });
};