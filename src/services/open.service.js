// src/services/open.service.js
import prisma from '../config/database.js';

/**
 * Helper: Generate random dollar amount
 */
const generateRandomDollar = () => Math.floor(Math.random() * (150 - 10 + 1)) + 10;

/**
 * Helper: Get current month and year
 */
const getCurrentMonthYear = () => {
  const date = new Date();
  const month = date.toLocaleDateString('en-US', { month: 'long' });
  const year = date.getFullYear();
  return { month, year };
};

/**
 * Helper: Replace template variables in text
 */
const replaceTemplateVariables = (text, variables) => {
  let result = text;
  Object.keys(variables).forEach((key) => {
    const regex = new RegExp(`\\[${key}\\]`, 'g');
    result = result.replace(regex, variables[key]);
  });
  return result;
};

/**
 * Helper: Get random items from array
 */
const getRandomItems = (array, count) => {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * Helper: Generate promo history items (4 random from 5)
 */
const generatePromoHistory = async (storeName, couponCodes) => {
  const templates = await prisma.promoHistoryTemplate.findMany({
    orderBy: { displayOrder: 'asc' }
  });

  const selectedTemplates = getRandomItems(templates, 4);
  const daysAgo = [28, 30, 5, 270];
  
  return selectedTemplates.map((template, idx) => {
    const code = couponCodes[idx] || 'CODE';
    return replaceTemplateVariables(template.templateText, {
      code,
      'company name': storeName,
      'count days': daysAgo[idx]
    });
  });
};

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
 * Get store by slug with ALL content fields and dynamic content
 */
export const getStoreBySlug = async (slug) => {
  // Fetch store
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

  // Fetch expired coupons
  const expiredCoupons = await prisma.coupon.findMany({
    where: {
      storeId: store.id,
      active: false,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  // Fetch similar stores from same category
  let similarStoresData = [];
  if (store.category) {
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

  // Parse JSON fields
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

  // Fetch dynamic content from separate tables
  // Get 5 random content headings
  const allContentHeadings = await prisma.contentHeading.findMany({
    orderBy: { displayOrder: 'asc' }
  });
  const selectedContentHeadings = getRandomItems(allContentHeadings, 5);

  // Get 1 random about coupon description
  const allAboutDescriptions = await prisma.aboutCouponDescription.findMany();
  const selectedAboutDescription = getRandomItems(allAboutDescriptions, 1)[0];

  // Get created by text (same for all)
  const createdByMeta = await prisma.siteMetadata.findUnique({
    where: { metaKey: 'created_by' }
  });

  // Generate dynamic content
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
  const randomDollar = generateRandomDollar();
  const couponCodes = store.coupons.slice(0, 5).map((c) => c.code);
  
  // Generate promo history (4 random from 5 templates)
  const promoHistory = await generatePromoHistory(store.name, couponCodes);

  // Generate about coupon text with variables replaced
  let aboutCouponText = '';
  if (selectedAboutDescription) {
    aboutCouponText = replaceTemplateVariables(selectedAboutDescription.descriptionText, {
      'company name': store.name,
      'coupons count': store.coupons.length,
      'coupon count': store.coupons.length,
      'random dollars': randomDollar,
      'get current month': currentMonth,
      'get current year': currentYear,
      'recent coupon': store.coupons[0]?.discount || '25%',
      'number': store.coupons.length
    });
  }

  // Process content headings with variables
  const processedHeadings = {
    bestCoupons: replaceTemplateVariables(
      selectedContentHeadings[0]?.headingText || '', 
      { 'company name': store.name, 'number': store.coupons.length }
    ),
    expiredCoupons: replaceTemplateVariables(
      selectedContentHeadings[1]?.headingText || '', 
      { 'company name': store.name, 'number': expiredCoupons.length }
    ),
    popularCoupons: replaceTemplateVariables(
      selectedContentHeadings[2]?.headingText || '', 
      { 'company name': store.name }
    ),
    moreAbout: replaceTemplateVariables(
      selectedContentHeadings[3]?.headingText || '', 
      { 'company name': store.name }
    ),
    relatedPosts: replaceTemplateVariables(
      selectedContentHeadings[4]?.headingText || '', 
      { 'company name': store.name }
    ),
    faq: replaceTemplateVariables(
      allContentHeadings.find(h => h.sectionType === 'faq')?.headingText || '', 
      { 'company name': store.name }
    ),
  };

  // Return store with all content + additional data
  return {
    ...store,
    expiredCoupons,
    similarStoresData,
    faqs: parsedFaqs,
    priceComparison: parsedPriceComparison,
    // Dynamic content
    promoHistory,
    aboutCouponText,
    contentHeadingsProcessed: processedHeadings,
    createdBy: createdByMeta?.metaValue || 'DealHub Team',
    currentMonth,
    currentYear,
    randomDollar,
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