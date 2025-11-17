// src/utils/response.js
import { HTTP_STATUS } from '../config/constants.js';

export const success = (res, data, status = HTTP_STATUS.OK) => {
  res.status(status).json({ success: true, data });
};

export const error = (res, message, status = HTTP_STATUS.SERVER_ERROR) => {
  res.status(status).json({ success: false, error: message });
};