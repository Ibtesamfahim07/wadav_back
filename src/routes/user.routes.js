// src/routes/user.routes.js
import express from 'express';
import * as userCtrl from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import prisma from '../config/database.js';
import { success, error } from '../utils/response.js';

const router = express.Router();

// === AUTH ===
router.post('/login', userCtrl.login);

// === STORE ROUTES ===
router.post('/create-store', protect, userCtrl.createStore);
router.put('/store/:id', protect, userCtrl.updateStore);
router.delete('/store/:id', protect, userCtrl.deleteStore);
router.get('/:id/store', protect, userCtrl.getUserStore);

// === COUPON ROUTES ===
router.post('/add-coupon', protect, userCtrl.addCoupon);
router.put('/coupon/:id', protect, userCtrl.updateCoupon);
router.delete('/coupon/:id', protect, userCtrl.deleteCoupon);

// === UTILITY ROUTES ===
router.get('/me/store-name', protect, userCtrl.getMyStoreName);
router.get('/me/coupons', protect, userCtrl.getMyCoupons);

// === GET ALL STORES ===
router.get('/stores', protect, async (req, res) => {
  try {
    console.log('[All Stores] Fetching all stores for user:', req.user.id);
    
    const stores = await prisma.store.findMany({
      select: {
        id: true,
        name: true,
        url: true,
        logo: true,
        description: true,
        category: true,
        couponsCount: true,
        user: { 
          select: { 
            id: true,
            name: true 
          } 
        },
      },
    });
    
    console.log('[All Stores] Found', stores.length, 'stores');
    success(res, { stores }, 200);
  } catch (err) {
    console.error('[All Stores] Error:', err);
    error(res, err.message || 'Server error', 500);
  }
});

// === GET ALL CATEGORIES (for dropdown) ===
router.get('/categories', protect, async (req, res) => {
  try {
    console.log('[Categories] Fetching categories for user:', req.user.id);
    
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
      },
      orderBy: { name: 'asc' },
    });
    
    console.log('[Categories] Found', categories.length, 'categories');
    success(res, categories, 200);
  } catch (err) {
    console.error('[Categories] Error:', err);
    error(res, err.message || 'Failed to fetch categories', 500);
  }
});

export default router;