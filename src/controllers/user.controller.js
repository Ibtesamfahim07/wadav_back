// src/controllers/user.controller.js
import { userLoginSchema } from '../validations/user.validation.js';
import * as userService from '../services/user.service.js';
import { success, error } from '../utils/response.js';

// === LOGIN ===
export const login = async (req, res) => {
  try {
    const input = userLoginSchema.parse(req.body);
    const result = await userService.userLogin(input);
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 401);
  }
};

// === CREATE STORE ===
export const createStore = async (req, res) => {
  try {
    const userId = req.user.id;
    const body = req.body;

    const result = await userService.createStore({
      userId,
      ...body,
    });
    success(res, result, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === UPDATE STORE ===
export const updateStore = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const body = req.body;

    const result = await userService.updateStore({
      userId,
      storeId: id,
      ...body,
    });
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === DELETE STORE ===
export const deleteStore = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await userService.deleteStore({ userId, storeId: id });
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === ADD COUPON - WITH VERIFIED ===
export const addCoupon = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, code, discount, description, storeId, expiryDate, active, verified } = req.body;

    const result = await userService.addCoupon({
      userId,
      title,
      code,
      discount,
      description,
      storeId,
      expiryDate,
      active,
      verified,  // NEW FIELD
    });
    success(res, result, 201);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === UPDATE COUPON - WITH VERIFIED ===
export const updateCoupon = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, code, discount, description, storeId, expiryDate, active, verified } = req.body;

    const result = await userService.updateCoupon({
      userId,
      couponId: id,
      title,
      code,
      discount,
      description,
      storeId,
      expiryDate,
      active,
      verified,  // NEW FIELD
    });
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === DELETE COUPON ===
export const deleteCoupon = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await userService.deleteCoupon({ userId, couponId: id });
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === GET USER STORES + COUPONS ===
export const getUserStore = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.id !== id) return error(res, 'Unauthorized', 403);

    const result = await userService.getUserStores(id);
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === GET MY STORES NAMES ===
export const getMyStoreName = async (req, res) => {
  try {
    const result = await userService.getMyStoreNames(req.user.id);
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};

// === GET MY COUPONS (FULL LIST) ===
export const getMyCoupons = async (req, res) => {
  try {
    const result = await userService.getMyCoupons(req.user.id);
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 400);
  }
};