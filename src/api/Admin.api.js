import api from './axios.js'

export const adminApi = {
  // ── Users ──
  getAllUsers()         { return api.get('/admin/users') },
  getUserById(id)      { return api.get(`/admin/users/${id}`) },
  deleteUser(id)       { return api.delete(`/admin/users/${id}`) },
  promoteUser(id)      { return api.patch(`/admin/users/${id}/promote`) },
  demoteUser(id)       { return api.patch(`/admin/users/${id}/demote`) },

  // ── Wallets ──
  getAllWallets()       { return api.get('/admin/wallets') },
  getWalletById(id)    { return api.get(`/admin/wallets/${id}`) },

  // ── Transactions ──
  getAllTransactions()  { return api.get('/admin/transactions') },
  getTransactionById(id) { return api.get(`/admin/transactions/${id}`) },
}