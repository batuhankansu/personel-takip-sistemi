// Runtime configuration for API routes
// 
// Edge Runtime: Fast, lightweight, good for simple operations
// Node.js Runtime: Full Node.js API, required for Prisma, database operations
//
// Since we use Prisma, all routes that interact with the database
// must use Node.js runtime (default).
//
// Edge runtime can be used for:
// - Simple redirects
// - Static responses
// - Non-database operations

export const runtime = 'nodejs' // Default for all routes
// export const runtime = 'edge' // Use only for non-database routes
