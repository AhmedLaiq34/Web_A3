import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import Activity from '@/models/Activity';
import User from '@/models/User';
import { authenticateRequest, requireRole } from '@/lib/auth';
import { sendNewLeadEmail, sendAssignmentEmail } from '@/lib/email';

async function logActivity(leadId: string, userId: string, action: string, description: string, metadata?: Record<string, any>) {
  await Activity.create({
    lead: leadId,
    user: userId,
    action,
    description,
    metadata,
  });
}

function getServerIO() {
  if (process.env.NEXT_PUBLIC_SOCKET_IO_URL) {
    return null;
  }
  return null;
}

export async function GET(req: NextRequest) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const score = searchParams.get('score');
    const search = searchParams.get('search');
    const assignedTo = searchParams.get('assignedTo');

    let query: any = {};

    if (auth.user.role === 'agent') {
      query.assignedTo = auth.user.id;
    }

    if (status) query.status = status;
    if (score) query.score = score;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { propertyInterest: { $regex: search, $options: 'i' } },
      ];
    }

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    return NextResponse.json(
      { success: true, data: leads },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get leads error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get leads' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    const roleCheck = requireRole(auth.user, 'admin');
    if (roleCheck) return roleCheck;

    await connectDB();
    const body = await req.json();
    const { name, email, phone, propertyInterest, budget, notes, source, assignedTo } = body;

    if (!name || !email || !phone || !propertyInterest || budget === undefined) {
      return NextResponse.json(
        { success: false, message: 'Please provide all required fields: name, email, phone, propertyInterest, budget' },
        { status: 400 }
      );
    }

    const budgetNum = Number(budget);
    let initialScore: 'High' | 'Medium' | 'Low' = 'Low';
    if (budgetNum > 20000000) initialScore = 'High';
    else if (budgetNum >= 10000000) initialScore = 'Medium';

    const leadData: any = {
      name,
      email,
      phone,
      propertyInterest,
      budget: budgetNum,
      score: initialScore,
      notes: notes || '',
      source: source || 'Other',
    };

    if (assignedTo) {
      leadData.assignedTo = assignedTo;
      const agent = await User.findById(assignedTo);
      if (agent) {
        leadData.status = 'Assigned' as any;
      }
    }

    const lead = await Lead.create(leadData);
    const populatedLead = await Lead.findById(lead._id).populate('assignedTo', 'name email');

    await logActivity(
      lead._id.toString(),
      auth.user.id,
      'created',
      `Lead "${name}" was created`,
      { leadId: lead._id, source }
    );

    try {
      const adminUser = await User.findOne({ role: 'admin' });
      if (adminUser) {
        await sendNewLeadEmail(adminUser.email, name, email, phone, propertyInterest, budgetNum);
      }

      if (assignedTo) {
        const agent = await User.findById(assignedTo);
        if (agent) {
          await sendAssignmentEmail(agent.email, agent.name, name, email, phone, propertyInterest, leadData.notes);
        }
      }
    } catch (emailErr) {
      console.error('Email sending error:', emailErr);
    }

    return NextResponse.json(
      { success: true, message: 'Lead created successfully', data: populatedLead },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create lead error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create lead' },
      { status: 500 }
    );
  }
}