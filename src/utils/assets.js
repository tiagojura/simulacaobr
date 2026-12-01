export const BASE_URL = import.meta.env.BASE_URL || '/';

export function asset(path) {
  const clean = String(path).replace(/^\/+/, '');
  return `${BASE_URL}${clean}`;
}
