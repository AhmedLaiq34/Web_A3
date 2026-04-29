import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromRequest } from '@/lib/auth';
import { rateLimiter } from '@/lib/rateLimiter';

export function withMiddleware(
  handler: (req: NextRequest, context?: any) => Promise<NextResponse>,
  options?: {
    requireAuth?: boolean;
    allowedRoles?: Array<'admin' | 'agent'>;
    rateLimit?: boolean;
  }
) {
  return async (req: NextRequest, context?: any) => {
    if (options?.rateLimit) {
      const token = getTokenFromRequest(req);
      const userId = token ? JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString()).id : undefined;
      const userRole = token ? JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString()).role : undefined;

      if (!rateLimiter(req, userId, userRole)) {
        return NextResponse.json(
          { success: false, message: 'Too many requests. Please try again later.' },
          { status: 429 }
        );
      }
    }

    if (options?.requireAuth) {
      const token = getTokenFromRequest(req);
      if (!token) {
        return NextResponse.json(
          { success: false, message: 'Authentication required' },
          { status: 401 }
        );
      }
    }

    return handler(req, context);
  };
}