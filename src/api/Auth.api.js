import api, { publicAxios } from './axios.js'

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login(credentials)        { return api.post('/auth/login', credentials) },
  register(userData)        { return api.post('/register', userData) },
  registerAdmin(adminData)  { return api.post('/auth/register-admin', adminData) },
  forgotPassword(email)     { return api.post('/auth/forgot-password', { email }) },
  resetPassword(token, newPassword) {
    return api.post('/auth/reset-password', { token, newPassword })
  },
  verifyEmail(token)        { return api.get(`/auth/verify-email?token=${token}`) },
  resendVerification(email) { return api.post('/auth/resend-verification', { email }) },
}

// ── Paystack Payments ─────────────────────────────────────────────────────────
export const paystackApi = {
  /**
   * Starts a deposit session.
   * Returns { authorizationUrl, reference }.
   * @param {number} amount  ZAR amount (e.g. 500 for R500.00)
   */
  initiateDeposit(amount) {
    return api.post('/payments/deposit/initiate', { amount })
  },

  /**
   * Verifies the payment after Paystack redirects the user back.
   * Returns { status, amount, reference, message }.
   * @param {string} reference  Paystack transaction reference (from URL query param)
   */
  verifyDeposit(reference) {
    return api.get('/payments/verify', { params: { reference } })
  },
}

// ── Public (no token required) ────────────────────────────────────────────────
// Uses publicAxios — no 401 interceptor, so HomeView never gets redirect-looped
export const publicApi = {
  getUsers() { return publicAxios.get('/users') },
}