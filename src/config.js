const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
export const API_SERVER = env.REACT_APP_SERVER || env.VITE_API_SERVER || (typeof process !== 'undefined' && process.env && process.env.REACT_APP_SERVER) || 'http://localhost';
