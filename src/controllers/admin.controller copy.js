// // src/controllers/admin.controller.js
// import { adminLoginSchema } from '../validations/admin.validation.js';
// import { createUserSchema } from '../validations/user.validation.js';
// import * as adminService from '../services/admin.service.js';
// import { success, error } from '../utils/response.js';

// export const login = async (req, res) => {
//   try {
//     const input = adminLoginSchema.parse(req.body);
//     const result = await adminService.adminLogin(input);
//     success(res, result, 200);
//   } catch (err) {
//     error(res, err.message, 401);
//   }
// };

// export const createUser = async (req, res) => {
//   try {
//     const input = createUserSchema.parse(req.body);
//     const user = await adminService.createUser(input);
//     success(res, user, 201);
//   } catch (err) {
//     error(res, err.message, 400);
//   }
// };



// src/controllers/admin.controller.js
import { adminLoginSchema } from '../validations/admin.validation.js';
import { createUserSchema } from '../validations/user.validation.js';
import * as adminService from '../services/admin.service.js';
import { success, error } from '../utils/response.js';

export const login = async (req, res) => {
  try {
    const input = adminLoginSchema.parse(req.body);
    const result = await adminService.adminLogin(input);
    success(res, result, 200);
  } catch (err) {
    error(res, err.message, 401);
  }
};

export const createUser = async (req, res) => {
  try {
    const input = createUserSchema.parse(req.body);
    const user = await adminService.createUser(input);
    
    // Make sure response has success: true
    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (err) {
    console.error('Create user error:', err);
    return res.status(400).json({
      success: false,
      message: err.message || 'Failed to create user'
    });
  }
};