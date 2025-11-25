// src/controllers/open.controller.js
import * as openService from '../services/open.service.js';
import { success, error } from '../utils/response.js';

/**
 * Get all stores
 * GET /api/open/stores
 */
export const getAllStores = async (req, res) => {
  try {
    const search = req.query.search?.toString() || '';
    const stores = await openService.getAllStores(search);
    success(res, { stores }, 200);
  } catch (err) {
    console.error('[Open] Get all stores error:', err);
    error(res, err.message || 'Failed to fetch stores', 500);
  }
};

/**
 * Get all active coupons
 * GET /api/open/coupons
 */
export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await openService.getAllCoupons();
    success(res, { coupons }, 200);
  } catch (err) {
    console.error('[Open] Get all coupons error:', err);
    error(res, err.message || 'Failed to fetch coupons', 500);
  }
};

/**
 * Get store by slug
 * GET /api/open/stores/:slug
 */
export const getStoreBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const store = await openService.getStoreBySlug(slug);
    success(res, { store }, 200);
  } catch (err) {
    console.error('[Open] Get store by slug error:', err);
    error(res, err.message || 'Store not found', 404);
  }
};

/**
 * Get coupons by store slug
 * GET /api/open/stores/:slug/coupons
 */
export const getCouponsByStoreSlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await openService.getCouponsByStoreSlug(slug);
    success(res, result, 200);
  } catch (err) {
    console.error('[Open] Get coupons by store slug error:', err);
    error(res, err.message || 'Store not found', 404);
  }
};

/**
 * Get featured stores (for homepage)
 * GET /api/open/stores/featured
 */
export const getFeaturedStores = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 8;
    const stores = await openService.getFeaturedStores(limit);
    success(res, { stores }, 200);
  } catch (err) {
    console.error('[Open] Get featured stores error:', err);
    error(res, err.message || 'Failed to fetch stores', 500);
  }
};

/**
 * Get all stores alphabetically
 * GET /api/open/stores-alphabetically
 */
export const getStoresAlphabetically = async (req, res) => {
  try {
    const stores = await openService.getStoresAlphabetically();
    success(res, { stores }, 200);
  } catch (err) {
    console.error('[Open] Get stores alphabetically error:', err);
    error(res, err.message || 'Failed to fetch stores', 500);
  }
};

/**
 * Search stores
 * GET /api/open/stores/search?q=query
 */
export const searchStores = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return error(res, 'Search query must be at least 2 characters', 400);
    }
    const limit = parseInt(req.query.limit) || 20;
    const stores = await openService.searchStores(q, limit);
    success(res, { stores }, 200);
  } catch (err) {
    console.error('[Open] Search stores error:', err);
    error(res, err.message || 'Search failed', 500);
  }
};

/**
 * Get all categories
 * GET /api/open/categories
 */
export const getAllCategories = async (req, res) => {
  try {
    const categories = await openService.getAllCategories();
    success(res, { categories }, 200);
  } catch (err) {
    console.error('[Open] Get all categories error:', err);
    error(res, err.message || 'Failed to fetch categories', 500);
  }
};

/**
 * Get navbar settings (public API)
 * GET /api/open/navbar-settings
 */
export const getNavBarSettings = async (req, res) => {
  try {
    console.log('[Open] Get navbar settings request received');
    
    const navbarData = await openService.getNavBarSettings();
    
    console.log('[Open] Navbar settings retrieved successfully');
    
    success(res, { navbarData }, 200);
  } catch (err) {
    console.error('[Open] Get navbar settings error:', err);
    error(res, err.message || 'Failed to fetch navbar settings', 500);
  }
};