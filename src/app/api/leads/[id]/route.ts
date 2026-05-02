import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import Activity from '@/models/Activity';
import User from '@/models/User';
import { authenticateRequest, requireRole } from '@/lib/auth';
import { sendAssignmentEmail } from '@/lib/email';

async function logActivity(leadId: string, userId: string, action: string, description: string, metadata?: Record<string, any>) {
  await Activity.create({
    lead: leadId,
    user: userId,
    action,
    description,
    metadata,
  });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    await connectDB();
    const { id } = await params;

    const lead = await Lead.findById(id).populate('assignedTo', 'name email phone');
    if (!lead) {
      return NextResponse.json(
        { success: false, message: 'Lead not found' },
        { status: 404 }
      );
    }

    if (auth.user.role === 'agent' && lead.assignedTo?._id?.toString() !== auth.user.id) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: you can only view your assigned leads' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { success: true, data: lead },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get lead error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get lead' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    const { id } = await params;
    await connectDB();

    const body = await req.json();
    const existingLead = await Lead.findById(id);
    if (!existingLead) {
      return NextResponse.json(
        { success: false, message: 'Lead not found' },
        { status: 404 }
      );
    }

    if (auth.user.role === 'agent' && existingLead.assignedTo?.toString() !== auth.user.id) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: you can only update your assigned leads' },
        { status: 403 }
      );
    }

    const allowedFields = ['name', 'email', 'phone', 'propertyInterest', 'budget', 'status', 'notes', 'followUpDate'];
    if (auth.user.role === 'admin') {
      allowedFields.push('assignedTo');
    }

    const updates: any = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updates[key] = body[key];
      }
    }

    if (updates.budget !== undefined) {
      updates.budget = Number(updates.budget);
    }

    if (updates.assignedTo !== undefined && updates.assignedTo !== (existingLead.assignedTo?.toString() || '')) {
      const agent = updates.assignedTo ? await User.findById(updates.assignedTo) : null;
      if (agent) {
        try {
          await sendAssignmentEmail(agent.email, agent.name, existingLead.name, existingLead.email, existingLead.phone, existingLead.propertyInterest, existingLead.notes);
        } catch (emailErr) {
          console.error('Assignment email error:', emailErr);
        }
      }
      updates.status = updates.assignedTo ? 'Assigned' : 'New';
      await logActivity(
        id,
        auth.user.id,
        updates.assignedTo ? 'assigned' : 'unassigned',
        updates.assignedTo 
          ? `Lead "${existingLead.name}" assigned to ${agent?.name || 'agent'}`
          : `Lead "${existingLead.name}" unassigned`,
        { previousAssignee: existingLead.assignedTo, newAssignee: updates.assignedTo }
      );
    }

    if (updates.status && updates.status !== existingLead.status) {
      await logActivity(
        id,
        auth.user.id,
        'status_changed',
        `Lead "${existingLead.name}" status changed from ${existingLead.status} to ${updates.status}`,
        { previousStatus: existingLead.status, newStatus: updates.status }
      );
    }

    if (updates.notes && updates.notes !== existingLead.notes) {
      await logActivity(
        id,
        auth.user.id,
        'note_added',
        `Notes updated for lead "${existingLead.name}"`,
        { notes: updates.notes }
      );
    }

    updates.lastActivityAt = new Date();
    const lead = await Lead.findByIdAndUpdate(id, updates, { new: true }).populate('assignedTo', 'name email');

    const shouldLogUpdate = Object.keys(body).some(k => 
      !['assignedTo', 'status', 'notes'].includes(k) && body[k] !== undefined
    );

    if (shouldLogUpdate && !updates.assignedTo) {
      await logActivity(
        id,
        auth.user.id,
        'updated',
        `Lead "${existingLead.name}" was updated`,
        { updates: Object.keys(body) }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Lead updated successfully', data: lead },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Update lead error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update lead' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    const roleCheck = requireRole(auth.user, 'admin');
    if (roleCheck) return roleCheck;

    const { id } = await params;
    await connectDB();

    const lead = await Lead.findById(id);
    if (!lead) {
      return NextResponse.json(
        { success: false, message: 'Lead not found' },
        { status: 404 }
      );
    }

    await logActivity(
      id,
      auth.user.id,
      'deleted',
      `Lead "${lead.name}" was deleted`,
      { leadId: id }
    );

    await Lead.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true, message: 'Lead deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Delete lead error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete lead' },
      { status: 500 }
    );
  }
}