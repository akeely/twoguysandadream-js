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

function readEnvValue(...keys) {
  for (const key of keys) {
    if (env && Object.prototype.hasOwnProperty.call(env, key)) return env[key];
    if (processEnv && Object.prototype.hasOwnProperty.call(processEnv, key)) return processEnv[key];
  }
  return undefined;
}

function normalizeBaseUrl(value) {
  if (!value) return '';
  return String(value).replace(/\/+$/, '');
}

function resolveLegacyPort() {
  const raw = readEnvValue('VITE_API_PORT', 'REACT_APP_API_PORT');
  if (raw === undefined) return '8080'; // Backward-compatible default for legacy host-only config.
  const value = String(raw).trim();
  if (!value) return '';
  if (['none', 'off', 'false', 'disable', 'disabled'].includes(value.toLowerCase())) return '';
  return value.replace(/^:/, '');
}

export function getApiBaseUrl() {
  if (explicitBase) return normalizeBaseUrl(explicitBase);
  if (legacyServer) {
    const normalized = normalizeBaseUrl(legacyServer);
    if (/^https?:\/\/[^/:]+$/i.test(normalized)) {
      const port = resolveLegacyPort();
      return port ? `${normalized}:${port}` : normalized;
    }
    return normalized;
  }
  return 'http://localhost:8080';
}

export const API_BASE_URL = getApiBaseUrl();
