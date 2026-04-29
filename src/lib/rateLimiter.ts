import { NextRequest, NextResponse } from 'next/server';

const userRequestCounts = new Map<string, { count: number; resetTime: number }>();
const ipRequestCounts = new Map<string, { count: number; resetTime: number }>();

const AGENT_RATE_LIMIT = 50;
const ADMIN_RATE_LIMIT = 200;
const WINDOW_MS = 60 * 1000;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
}

export function rateLimiter(
  req: NextRequest,
  userId?: string,
  userRole?: 'admin' | 'agent'
) {
  const now = Date.now();
  const windowMs = WINDOW_MS;
  const limit = userRole === 'admin' ? ADMIN_RATE_LIMIT : AGENT_RATE_LIMIT;

  if (userId) {
    const userData = userRequestCounts.get(userId);
    if (userData) {
      if (now > userData.resetTime) {
        userRequestCounts.set(userId, { count: 1, resetTime: now + windowMs });
      } else {
        userData.count++;
        if (userData.count > limit) {
          return false;
        }
      }
    } else {
      userRequestCounts.set(userId, { count: 1, resetTime: now + windowMs });
    }
  }

  const ip = getClientIp(req);
  const ipData = ipRequestCounts.get(ip);
  if (ipData) {
    if (now > ipData.resetTime) {
      ipRequestCounts.set(ip, { count: 1, resetTime: now + windowMs });
    } else {
      ipData.count++;
      if (ipData.count > limit * 2) {
        return false;
      }
    }
  } else {
    ipRequestCounts.set(ip, { count: 1, resetTime: now + windowMs });
  }

  return true;
}

export function middlewareResponse(message: string, status: number = 429) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}
