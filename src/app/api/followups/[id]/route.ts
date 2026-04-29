import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import FollowUp from '@/models/FollowUp';
import { authenticateRequest } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    const { id } = await params;
    await connectDB();

    const body = await req.json();
    const { completed } = body;

    const followUp = await FollowUp.findById(id);
    if (!followUp) {
      return NextResponse.json(
        { success: false, message: 'Follow-up not found' },
        { status: 404 }
      );
    }

    if (auth.user.role === 'agent' && followUp.agent.toString() !== auth.user.id) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: you can only update your own follow-ups' },
        { status: 403 }
      );
    }

    if (completed !== undefined) {
      followUp.completed = completed;
      if (completed) {
        followUp.completedAt = new Date();
      }
    }

    await followUp.save();

    return NextResponse.json(
      { success: true, message: 'Follow-up updated successfully', data: followUp },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Update follow-up error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update follow-up' },
      { status: 500 }
    );
  }
}