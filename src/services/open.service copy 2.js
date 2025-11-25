// src/services/open.service.js
import prisma from '../config/database.js';

/**
 * Get all stores with full details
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
      user: { select: { id: true, name: true } },
      coupons: {
        where: { active: true },
        select: { id: true, code: true, title: true, discount: true },
      },
      _count: { select: { coupons: true } },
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
        select: { id: true, name: true, slug: true, logo: true, url: true, category: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

/**
 * Get store by slug with ALL content fields
 */
export const getStoreBySlug = async (slug) => {
  // Fetch store with ALL fields
  const store = await prisma.store.findUnique({
    where: { slug },
    include: {
      user: { select: { id: true, name: true } },
      coupons: {
        where: { active: true },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { coupons: true } },
    },
  });

  if (!store) throw new Error('Store not found');

  // Fetch expired coupons separately
  const expiredCoupons = await prisma.coupon.findMany({
    where: {
      storeId: store.id,
      active: false,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  // Fetch similar stores
  let similarStoresData = [];
  
  // Try to get from similarStores JSON field first
  if (store.similarStores) {
    try {
      const parsed = typeof store.similarStores === 'string' 
        ? JSON.parse(store.similarStores) 
        : store.similarStores;
      
      if (Array.isArray(parsed) && parsed.length > 0) {
        similarStoresData = await prisma.store.findMany({
          where: { slug: { in: parsed } },
          select: {
            id: true, name: true, slug: true, logo: true, category: true,
            coupons: { where: { active: true }, select: { id: true } },
            _count: { select: { coupons: true } },
          },
          take: 6,
        });
      }
    } catch (e) {
      console.error('Error parsing similarStores:', e);
    }
  }

  // Fallback: get stores from same category
  if (similarStoresData.length === 0 && store.category) {
    similarStoresData = await prisma.store.findMany({
      where: {
        category: store.category,
        id: { not: store.id },
      },
      select: {
        id: true, name: true, slug: true, logo: true, category: true,
        coupons: { where: { active: true }, select: { id: true } },
        _count: { select: { coupons: true } },
      },
      take: 6,
    });
  }

  // Parse JSON fields safely
  let parsedFaqs = [];
  if (store.faqs) {
    try {
      parsedFaqs = typeof store.faqs === 'string' ? JSON.parse(store.faqs) : store.faqs;
    } catch (e) {
      console.error('Error parsing faqs:', e);
    }
  }

  let parsedPriceComparison = null;
  if (store.priceComparison) {
    try {
      parsedPriceComparison = typeof store.priceComparison === 'string' 
        ? JSON.parse(store.priceComparison) 
        : store.priceComparison;
    } catch (e) {
      console.error('Error parsing priceComparison:', e);
    }
  }

  // Return store with all content + additional data
  return {
    ...store,
    expiredCoupons,
    similarStoresData,
    faqs: parsedFaqs,
    priceComparison: parsedPriceComparison,
  };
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
          storeRef: { select: { id: true, name: true, slug: true, logo: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!store) throw new Error('Store not found');
  return { store, coupons: store.coupons };
};

/**
 * Get featured stores (for homepage)
 */
export const getFeaturedStores = async (limit = 8) => {
  return await prisma.store.findMany({
    take: limit,
    include: {
      coupons: { where: { active: true }, select: { id: true } },
      _count: { select: { coupons: true } },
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
      id: true, name: true, slug: true, logo: true,
      _count: { select: { coupons: true } },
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
      coupons: { where: { active: true }, select: { id: true } },
      _count: { select: { coupons: true } },
    },
    orderBy: { name: 'asc' },
    take: limit,
  });
};

/**
 * Get all categories
 */
export const getAllCategories = async () => {
  return await prisma.category.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
    },
    orderBy: { name: 'asc' },
  });
};

/**
 * Get navbar settings (public API)
 */
export const getNavBarSettings = async () => {
  let settings = await prisma.navBarSettings.findFirst({
    orderBy: { id: 'desc' },
  });

  // If no settings exist, return default structure
  if (!settings) {
    return {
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
    };
  }

  return settings.navbarData || {};
};