import "server-only";

export const BCRYPT_ROUNDS = 12;

export const DUMMY_PASSWORD_HASH =
  "$2b$12$ywrGbqcaamXR8HDBwl4iI.bfD3178WC8NqHMGg.QEfLEI5BlU06UC";

export const AUTH_RATE_LIMITS = {
  login: { max: 15, windowMs: 15 * 60 * 1000, subjectMax: 30 },
  register: { max: 10, windowMs: 60 * 60 * 1000 },
};
