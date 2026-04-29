import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Activity from '@/models/Activity';
import { authenticateRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    await connectDB();
    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get('leadId');

    let query: any = {};
    if (leadId) {
      query.lead = leadId;
    }

    const activities = await Activity.find(query)
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    return NextResponse.json(
      { success: true, data: activities },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get activities error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get activities' },
      { status: 500 }
    );
  }
}
