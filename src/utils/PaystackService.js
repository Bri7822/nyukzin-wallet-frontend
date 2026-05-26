import axios from 'axios'

const API = import.meta.env.VITE_API_URL ?? 'https://d8bbm9lfa5l9q.cloudfront.net'

/**
 * paystack.service.js
 *
 * Frontend service for the Paystack payment flow.
 * All calls go to YOUR backend — the Paystack secret key never touches the browser.
 */

/**
 * Initializes a Paystack deposit session.
 *
 * Calls POST /payments/deposit/initiate with the ZAR amount.
 * Returns { authorizationUrl, reference }.
 *
 * The caller should:
 *   1. Store reference in sessionStorage (survives the Paystack redirect)
 *   2. Redirect the browser to authorizationUrl
 *
 * @param  {number} amount  ZAR amount (e.g. 500 for R500.00)
 * @returns {Promise<{ authorizationUrl: string, reference: string }>}
 */
export async function initiateDeposit(amount) {
  const { data } = await axios.post(
    `${API}/payments/deposit/initiate`,
    { amount },
    {
      headers: {
        Authorization:  `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    }
  )
  return data   // { authorizationUrl, reference }
}

/**
 * Verifies a completed Paystack payment and credits the wallet.
 *
 * Called from PaystackCallbackView after Paystack redirects the user back.
 * Returns { status, amount, reference, message }.
 *
 * @param  {string} reference  Paystack transaction reference (from URL query param)
 * @returns {Promise<{ status: string, amount: number, reference: string, message: string }>}
 */
export async function verifyDeposit(reference) {
  const { data } = await axios.get(
    `${API}/payments/verify`,
    {
      params: { reference },
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    }
  )
  return data   // { status, amount, reference, message }
}