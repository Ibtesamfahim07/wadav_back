// src/routes/open.routes.js
import express from 'express';
import * as openController from '../controllers/open.controller.js';

const router = express.Router();

// ════════════════════════════════════════════════════════════════════════════════
// STORE ROUTES
// ════════════════════════════════════════════════════════════════════════════════

/**
 * IMPORTANT: Route order matters in Express!
 * More specific routes must come BEFORE less specific ones
 */

// Get featured stores - specific route BEFORE :slug
router.get('/stores/featured', openController.getFeaturedStores);

// Get stores alphabetically - specific route BEFORE :slug
router.get('/stores-alphabetically', openController.getStoresAlphabetically);

// Search stores - specific route BEFORE :slug
router.get('/stores/search', openController.searchStores);

// Get all stores (this is a catch-all)
router.get('/stores', openController.getAllStores);

// Get store by slug - less specific, comes last
router.get('/stores/:slug', openController.getStoreBySlug);

// Get coupons by store slug
router.get('/stores/:slug/coupons', openController.getCouponsByStoreSlug);

// ════════════════════════════════════════════════════════════════════════════════
// COUPON ROUTES
// ════════════════════════════════════════════════════════════════════════════════

// Get all active coupons
router.get('/coupons', openController.getAllCoupons);

// ════════════════════════════════════════════════════════════════════════════════
// CATEGORY ROUTES
// ════════════════════════════════════════════════════════════════════════════════

// Get all categories (no auth required)
router.get('/categories', openController.getAllCategories);

// ════════════════════════════════════════════════════════════════════════════════
// NAVBAR SETTINGS ROUTES
// ════════════════════════════════════════════════════════════════════════════════

// Get navbar settings (public API)
router.get('/navbar-settings', openController.getNavBarSettings);

export default router;