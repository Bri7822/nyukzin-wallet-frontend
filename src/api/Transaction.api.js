import api from './axios.js'

export const transactionApi = {
  // POST /transactions/transfer
  transfer(payload) {
    return api.post('/transactions/transfer', payload)
  },

  // POST /transactions/wallet/{walletId}/withdraw
  withdraw(walletId, payload) {
    return api.post(`/transactions/wallet/${walletId}/withdraw`, payload)
  },

  // POST /transactions/wallet/{walletId}/topup
  topUp(walletId, payload) {
    return api.post(`/transactions/wallet/${walletId}/topup`, payload)
  },

  // GET /transactions/wallet/{walletId}/balance
  getBalance(walletId) {
    return api.get(`/transactions/wallet/${walletId}/balance`)
  },

  // GET /transactions/wallet/{walletId}/history
  getHistory(walletId) {
    return api.get(`/transactions/wallet/${walletId}/history`)
  },

  // GET /transactions/wallet/{walletId}/sent
  getSent(walletId) {
    return api.get(`/transactions/wallet/${walletId}/sent`)
  },

  // GET /transactions/wallet/{walletId}/received
  getReceived(walletId) {
    return api.get(`/transactions/wallet/${walletId}/received`)
  },

  // GET /transactions/{id}
  getById(id) {
    return api.get(`/transactions/${id}`)
  },
}