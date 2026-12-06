const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
const nodeProcess = typeof globalThis !== 'undefined' ? globalThis.process : undefined;
const processEnv = nodeProcess?.env || {};

const explicitBase =
  env.VITE_API_BASE_URL ||
  env.REACT_APP_API_BASE_URL ||
  processEnv.VITE_API_BASE_URL ||
  processEnv.REACT_APP_API_BASE_URL;

const legacyServer =
  env.REACT_APP_SERVER ||
  env.VITE_API_SERVER ||
  processEnv.REACT_APP_SERVER ||
  processEnv.VITE_API_SERVER;

function normalizeBaseUrl(value) {
  if (!value) return '';
  return String(value).replace(/\/+$/, '');
}

export function getApiBaseUrl() {
  if (explicitBase) return normalizeBaseUrl(explicitBase);
  if (legacyServer) {
    const normalized = normalizeBaseUrl(legacyServer);
    if (/^https?:\/\/[^/:]+$/i.test(normalized)) return `${normalized}:8080`;
    return normalized;
  }
  return 'http://localhost:8080';
}

export const API_BASE_URL = getApiBaseUrl();
