// src/services/user.service.js
import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { signToken } from '../utils/jwt.js';

// === LOGIN ===
export const userLogin = async ({ name, password }) => {
  const user = await prisma.user.findUnique({ where: { name } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new Error('Invalid credentials');
  }

  const token = signToken({ id: user.id, role: 'user' });

  await prisma.token.create({
    data: {
      token,
      type: 'access',
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { token, userId: user.id };
};

// === CREATE STORE ===
export const createStore = async (data) => {
  const { userId, ...storeData } = data;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const existingStore = await prisma.store.findFirst({
    where: { OR: [{ name: storeData.name }, { slug: storeData.slug }] },
  });
  if (existingStore) throw new Error('Store name or slug already taken');

  const store = await prisma.store.create({
    data: {
      ...storeData,
      userId,
    },
  });

  return { message: 'Store created successfully', store };
};

// === UPDATE STORE ===
export const updateStore = async (data) => {
  const { userId, storeId, ...updateData } = data;

  const store = await prisma.store.findFirst({
    where: { id: storeId, userId },
  });
  if (!store) throw new Error('Store not found or not owned by user');

  if (updateData.name !== store.name || updateData.slug !== store.slug) {
    const conflict = await prisma.store.findFirst({
      where: {
        OR: [{ name: updateData.name }, { slug: updateData.slug }],
        id: { not: storeId },
      },
    });
    if (conflict) throw new Error('Store name or slug already taken');
  }

  const updatedStore = await prisma.store.update({
    where: { id: storeId },
    data: updateData,
  });

  return { message: 'Store updated successfully', store: updatedStore };
};

// === DELETE STORE ===
export const deleteStore = async ({ userId, storeId }) => {
  const store = await prisma.store.findFirst({
    where: { id: storeId, userId: userId },
  });

  if (!store) throw new Error('Store not found or not owned by user');

  await prisma.coupon.deleteMany({
    where: { storeId: storeId },
  });

  await prisma.store.delete({
    where: { id: storeId },
  });

  return { message: 'Store deleted successfully' };
};

// === ADD COUPON - WITH VERIFIED ===
export const addCoupon = async ({ userId, title, code, discount, description, storeId, expiryDate, active, verified }) => {
  const store = await prisma.store.findFirst({
    where: { id: storeId, userId: userId },
  });

  if (!store) throw new Error('Store not found or not owned by user');

  const existingCoupon = await prisma.coupon.findFirst({
    where: { code, storeId: store.id },
  });

  if (existingCoupon) throw new Error('Coupon with this code already exists for your store');

  const coupon = await prisma.coupon.create({
    data: {
      title,
      code,
      discount,
      description,
      storeId: store.id,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      active: active ?? true,
      verified: verified ?? false,  // NEW FIELD
    },
  });

  await prisma.store.update({
    where: { id: store.id },
    data: { couponsCount: { increment: 1 } },
  });

  return { message: 'Coupon added successfully', coupon };
};

// === UPDATE COUPON - WITH VERIFIED ===
export const updateCoupon = async ({ userId, couponId, title, code, discount, description, storeId, expiryDate, active, verified }) => {
  const store = await prisma.store.findFirst({
    where: { id: storeId, userId: userId },
  });

  if (!store) throw new Error('Store not found or not owned by user');

  const coupon = await prisma.coupon.findFirst({
    where: { id: couponId, storeId: store.id },
  });

  if (!coupon) throw new Error('Coupon not found');

  if (code !== coupon.code) {
    const existingCoupon = await prisma.coupon.findFirst({
      where: { code, storeId: store.id, id: { not: couponId } },
    });
    if (existingCoupon) throw new Error('Coupon with this code already exists for this store');
  }

  const updatedCoupon = await prisma.coupon.update({
    where: { id: couponId },
    data: { 
      title, 
      code, 
      discount, 
      description, 
      storeId,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      active: active ?? true,
      verified: verified ?? false,  // NEW FIELD
    },
  });

  return { message: 'Coupon updated successfully', coupon: updatedCoupon };
};

// === DELETE COUPON ===
export const deleteCoupon = async ({ userId, couponId }) => {
  const coupon = await prisma.coupon.findUnique({
    where: { id: couponId },
    include: { storeRef: true },
  });

  if (!coupon) throw new Error('Coupon not found');
  if (coupon.storeRef.userId !== userId) throw new Error('Not authorized to delete this coupon');

  await prisma.coupon.delete({
    where: { id: couponId },  
  });

  await prisma.store.update({
    where: { id: coupon.storeId },
    data: { couponsCount: { decrement: 1 } },
  });

  return { message: 'Coupon deleted successfully' };
};

// === GET USER STORES & COUPONS ===
export const getUserStores = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      stores: {
        include: { coupons: true },
      },
    },
  });

  if (!user) throw new Error('User not found');

  return { stores: user.stores };
};

// === GET MY STORES NAMES ONLY ===
export const getMyStoreNames = async (userId) => {
  const stores = await prisma.store.findMany({
    where: { userId },
    select: { id: true, name: true },
  });

  return { stores };
};

// === GET ALL COUPONS FOR MY STORES ===
export const getMyCoupons = async (userId) => {
  const stores = await prisma.store.findMany({
    where: { userId: userId },
    include: {
      coupons: true,
    },
  });

  if (stores.length === 0) {
    throw new Error('No stores found for this user');
  }

  const allCoupons = stores.flatMap(store => 
    store.coupons.map(c => ({ ...c, storeName: store.name }))
  );

  return { coupons: allCoupons };
};