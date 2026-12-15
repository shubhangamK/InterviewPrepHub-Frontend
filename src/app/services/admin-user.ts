/** The site admin's account. The Spring backend enforces the same email on every admin action. */
export const ADMIN_EMAIL = 'shubhangamk1@gmail.com';

/** True when the logged-in user (saved by AuthService in localStorage) is the admin. Only controls what the UI shows. */
export function isAdminUser(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return !!localStorage.getItem('token') && user?.email?.toLowerCase() === ADMIN_EMAIL;
  } catch {
    return false;
  }
}
