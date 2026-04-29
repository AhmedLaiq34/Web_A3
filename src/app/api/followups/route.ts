import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import FollowUp from '@/models/FollowUp';
import Lead from '@/models/Lead';
import Activity from '@/models/Activity';
import { authenticateRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    await connectDB();
    const { searchParams } = new URL(req.url);

    let query: any = {};
    if (auth.user.role === 'agent') {
      query.agent = auth.user.id;
    }

    const type = searchParams.get('type');
    const now = new Date();

    if (type === 'overdue') {
      query.completed = false;
      query.followUpDate = { $lt: now };
    } else if (type === 'upcoming') {
      query.completed = false;
      query.followUpDate = { $gte: now };
    }

    const followUps = await FollowUp.find(query)
      .populate({
        path: 'lead',
        select: 'name email phone propertyInterest status score',
      })
      .sort({ followUpDate: 1 });

    return NextResponse.json(
      { success: true, data: followUps },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get follow-ups error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get follow-ups' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    await connectDB();
    const body = await req.json();
    const { leadId, followUpDate, notes } = body;

    if (!leadId || !followUpDate) {
      return NextResponse.json(
        { success: false, message: 'Please provide leadId and followUpDate' },
        { status: 400 }
      );
    }

    const lead = await Lead.findById(leadId);
    if (!lead) {
      return NextResponse.json(
        { success: false, message: 'Lead not found' },
        { status: 404 }
      );
    }

    if (auth.user.role === 'agent' && lead.assignedTo?.toString() !== auth.user.id) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: you can only set follow-ups for your assigned leads' },
        { status: 403 }
      );
    }

    const followUp = await FollowUp.create({
      lead: leadId,
      agent: auth.user.id,
      followUpDate: new Date(followUpDate),
      notes: notes || '',
    });

    await Activity.create({
      lead: leadId,
      user: auth.user.id,
      action: 'follow_up_set',
      description: `Follow-up set for lead "${lead.name}" on ${new Date(followUpDate).toLocaleDateString()}`,
      metadata: { followUpDate, notes },
    });

    lead.followUpDate = new Date(followUpDate);
    await lead.save();

    const populatedFollowUp = await FollowUp.findById(followUp._id).populate({
      path: 'lead',
      select: 'name email phone propertyInterest status score',
    });

    return NextResponse.json(
      { success: true, message: 'Follow-up created successfully', data: populatedFollowUp },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create follow-up error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create follow-up' },
      { status: 500 }
    );
  }
}
