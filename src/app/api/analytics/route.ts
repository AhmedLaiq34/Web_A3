import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import User from '@/models/User';
import Activity from '@/models/Activity';
import FollowUp from '@/models/FollowUp';
import { authenticateRequest, requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = authenticateRequest(req);
    if ('error' in auth) return auth.error;

    const roleCheck = requireRole(auth.user, 'admin');
    if (roleCheck) return roleCheck;

    await connectDB();

    const totalLeads = await Lead.countDocuments();

    const statusDistribution = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const statusMap: Record<string, number> = {};
    statusDistribution.forEach((s) => {
      statusMap[s._id] = s.count;
    });

    const priorityDistribution = await Lead.aggregate([
      { $group: { _id: '$score', count: { $sum: 1 } } },
    ]);
    const priorityMap: Record<string, number> = {};
    priorityDistribution.forEach((p) => {
      priorityMap[p._id] = p.count;
    });

    const agents = await User.find({ role: 'agent' }).select('_id name email');
    const agentPerformance = [];
    for (const agent of agents) {
      const totalAssigned = await Lead.countDocuments({ assignedTo: agent._id });
      const closed = await Lead.countDocuments({ assignedTo: agent._id, status: 'Closed' });
      const inProgress = await Lead.countDocuments({ assignedTo: agent._id, status: 'In Progress' });
      const newCount = await Lead.countDocuments({ assignedTo: agent._id, status: 'New' });

      agentPerformance.push({
        _id: agent._id.toString(),
        name: agent.name,
        email: agent.email,
        totalAssigned,
        closed,
        inProgress,
        new: newCount,
      });
    }

    const recentActivities = await Activity.find()
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    const now = new Date();
    const overdueFollowUps = await FollowUp.countDocuments({
      completed: false,
      followUpDate: { $lt: now },
    });

    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const staleLeads = await Lead.countDocuments({
      lastActivityAt: { $lt: sevenDaysAgo },
      status: { $nin: ['Closed', 'Lost'] },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          totalLeads,
          statusDistribution: statusMap,
          priorityDistribution: priorityMap,
          agentPerformance,
          recentActivities,
          overdueFollowUps,
          staleLeads,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get analytics' },
      { status: 500 }
    );
  }
}
