import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { authenticateRequest, requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role');

    let query: any = {};
    if (role) query.role = role;

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    return NextResponse.json(
      { success: true, data: users },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get users' },
      { status: 500 }
    );
  }
}
