/**
 * Application configuration
 * Centralizes environment variables and configuration values
 * 
 * Vite only exposes environment variables prefixed with VITE_ to client-side code
 * Create a .env file with: VITE_API_BASE_URL=http://localhost:8080
 */

// Get API base URL from environment variable with fallback
// IMPORTANT: Vite requires VITE_ prefix for client-side access
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://wmsapi.marticio.rocks';
