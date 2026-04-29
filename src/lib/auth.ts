import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import { UserPayload } from '@/types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

export function signToken(payload: UserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserPayload;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  const tokenCookie = req.cookies.get('token');
  if (tokenCookie) {
    return tokenCookie.value;
  }
  return null;
}

export function authenticateRequest(req: NextRequest): { user: UserPayload } | { error: NextResponse } {
  const token = getTokenFromRequest(req);
  if (!token) {
    return { error: NextResponse.json({ success: false, message: 'Authentication required' }, { status: 401 }) };
  }
  const user = verifyToken(token);
  if (!user) {
    return { error: NextResponse.json({ success: false, message: 'Invalid or expired token' }, { status: 401 }) };
  }
  return { user };
}

export function requireRole(user: UserPayload, role: 'admin' | 'agent'): NextResponse | null {
  if (user.role !== role && user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'Forbidden: insufficient permissions' }, { status: 403 });
  }
  return null;
}
