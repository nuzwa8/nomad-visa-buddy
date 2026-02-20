/**
 * Sanitizes database/API error messages before displaying to users.
 * Logs full error details to console for debugging while returning
 * generic, user-friendly messages.
 */
export function sanitizeError(error: any): string {
  // Only log full error details in development mode
  if (import.meta.env.DEV) {
    console.error('Database error:', error);
  }

  if (!error) return 'An unexpected error occurred. Please try again.';

  const code = error?.code;

  if (code === '23505') return 'This record already exists.';
  if (code === '23503') return 'Cannot complete: a related record is still in use.';
  if (code === '23502') return 'A required field is missing.';
  if (code === '42501') return 'You do not have permission to perform this action.';
  if (code === '42P01') return 'An internal configuration error occurred.';
  if (code === 'PGRST116') return 'The requested record was not found.';

  return 'An error occurred. Please try again or contact support.';
}
