import axios from 'axios';
import { API_BASE_URL } from '../config';

function getCsrfHeaders() {
  if (typeof document === 'undefined') return {};
  const tokenEl = document.querySelector("meta[name='_csrf']");
  const headerEl = document.querySelector("meta[name='_csrf_header']");
  const token = tokenEl?.getAttribute('content');
  const header = headerEl?.getAttribute('content');
  if (!token || !header) return {};
  return { [header]: token };
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
});

export function withCsrf(config = {}) {
  return {
    ...config,
    headers: { ...(config.headers || {}), ...getCsrfHeaders() },
  };
}
