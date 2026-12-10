import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const getAssetUrl = (assetPath) => {
  if (!assetPath) return '';
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    const origin = API_BASE_URL.replace(/\/api\/?$/, '');
    return `${origin}${assetPath.startsWith('/') ? assetPath : `/${assetPath}`}`;
  }
  return assetPath;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.errors?.length) {
    return error.response.data.errors.map((e) => e.message).join(', ');
  }
  return error?.response?.data?.message || error?.message || fallback;
};

export default api;
