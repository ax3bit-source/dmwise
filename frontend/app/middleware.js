// frontend/middleware.js
export { default } from "next-auth/middleware";

export const config = { 
  // List all routes that require an authenticated user session
  matcher: ["/dashboard/:path*", "/builder/:path*"] 
};