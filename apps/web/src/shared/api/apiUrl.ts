/** Always same origin. The absolute form also works in the test environment. */
export const API_URL = new URL('/api', window.location.origin).href;
