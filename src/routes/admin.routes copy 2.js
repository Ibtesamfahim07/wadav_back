// src/routes/admin.routes.js
import express from 'express';
import * as adminCtrl from '../controllers/admin.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';
import prisma from '../config/database.js';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// ESM fix for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// === UPLOADS CONFIG ===
const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload only images.'), false);
  }
};

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: fileFilter
});

// === AUTH ROUTES ===
router.post('/login', adminCtrl.login);
router.post('/users', protect, adminOnly, adminCtrl.createUser);

// === SIMPLE DEMO LOGIN (for frontend testing) ===
router.post('/admin-login', (req, res) => {
  const { username, password } = req.body;

  if (username === 'admin' && password === 'admin123') {
    return res.json({
      success: true,
      message: 'Login successful',
      data: { token: 'simple_auth_token' },
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid username or password',
  });
});

// === GET ALL USERS (with stores) ===
router.get('/users', async (req, res) => {
  try {
    console.log('Fetching users...');

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        createdAt: true,
        stores: {
          select: {
            id: true,
            name: true,
            url: true,
            category: true,
            couponsCount: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Optional: Flatten for frontend
    const formatted = users.map(user => ({
      ...user,
      storesCount: user.stores.length,
      primaryStore: user.stores[0] || null,
    }));

    console.log('Found users:', formatted.length);
    return res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('Fetch users error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch users',
    });
  }
});

// === UPDATE USER (name only) ===
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Name is required',
      });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { name },
      select: {
        id: true,
        name: true,
        createdAt: true,
        stores: {
          select: { id: true, name: true },
        },
      },
    });

    return res.json({ success: true, data: user });
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(400).json({
      success: false,
      message: 'Failed to update user',
    });
  }
});

// === DELETE USER ===
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Optional: Delete stores first (cascade if set)
    await prisma.user.delete({ where: { id } });

    return res.json({
      success: true,
      message: 'User and their stores deleted',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(400).json({
      success: false,
      message: 'Failed to delete user',
    });
  }
});

// === CREATE USER (SIMPLE - NO AUTH) ===
router.post('/create-user-simple', async (req, res) => {
  try {
    const { name, password } = req.body;

    if (!name || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    const existing = await prisma.user.findUnique({ where: { name } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Username already taken',
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        password: hashed,
      },
      select: {
        id: true,
        name: true,
        createdAt: true,
      },
    });

    return res.json({
      success: true,
      message: 'User created successfully',
      data: user,
    });
  } catch (error) {
    console.error('Create user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// src/routes/admin.routes.js   (add after the existing simple-user route)

router.get('/blog/authors-simple', adminCtrl.getBlogAuthors);
router.post('/blog/authors-simple', upload.single('profile_pic'), adminCtrl.createBlogAuthor);
router.put('/blog/authors-simple/:authorId', upload.single('profile_pic'), adminCtrl.updateBlogAuthor);
router.delete('/blog/authors-simple/:authorId', adminCtrl.deleteBlogAuthor);

router.get('/blog/categories-simple', adminCtrl.getBlogCategories);
router.post('/blog/categories-simple', adminCtrl.createBlogCategory);
router.put('/blog/categories-simple/:categoryId', adminCtrl.updateBlogCategory);
router.delete('/blog/categories-simple/:categoryId', adminCtrl.deleteBlogCategory);

router.get('/blog/tags-simple', adminCtrl.getBlogTags);
router.post('/blog/tags-simple', adminCtrl.createBlogTag);
router.put('/blog/tags-simple/:tagId', adminCtrl.updateBlogTag);
router.delete('/blog/tags-simple/:tagId', adminCtrl.deleteBlogTag);

router.get('/blog/posts-simple', adminCtrl.getBlogPosts);
router.post('/blog/posts-simple', upload.single('featured_image'), adminCtrl.createBlogPost);
router.put('/blog/posts-simple/:postId', upload.single('featured_image'), adminCtrl.updateBlogPost);
router.delete('/blog/posts-simple/:postId', adminCtrl.deleteBlogPost);

router.get('/blog/comments-simple', adminCtrl.getBlogComments);
router.post('/blog/comments-simple', adminCtrl.createBlogComment);
router.put('/blog/comments-simple/:commentId', adminCtrl.updateBlogComment);
router.delete('/blog/comments-simple/:commentId', adminCtrl.deleteBlogComment);



// === ADMIN STORE ROUTES ===
router.get('/stores', adminCtrl.getAllStores);
router.post('/stores', upload.single('logo'), adminCtrl.createStoreAdmin);
router.put('/stores/:id', upload.single('logo'), adminCtrl.updateStoreAdmin);
router.delete('/stores/:id', adminCtrl.deleteStoreAdmin);

// === ADMIN COUPON ROUTES ===
router.get('/coupons', adminCtrl.getAllCoupons);
router.post('/coupons', adminCtrl.createCouponAdmin);
router.put('/coupons/:id', adminCtrl.updateCouponAdmin);
router.delete('/coupons/:id', adminCtrl.deleteCouponAdmin);

export default router;