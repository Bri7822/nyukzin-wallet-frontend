// Centralised error handling — extracts a clean message from any error
// Used in composables so every component gets the same error format

export function getErrorMessage(error) {
  // Validation errors — { errors: { field: message } }
  if (error.response?.data?.errors) {
    const errors = error.response.data.errors
    return Object.values(errors).join('. ')
  }

  // Single error message — { error: "message" }
  if (error.response?.data?.error) {
    return error.response.data.error
  }

  // Network error (backend is down)
  if (!error.response) {
    return 'Cannot connect to server. Please check your connection.'
  }

  // Fallback
  return error.message || 'An unexpected error occurred.'
}