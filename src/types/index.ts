export interface UserPayload {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'agent';
}

export interface LeadData {
  _id: string;
  name: string;
  email: string;
  phone: string;
  propertyInterest: string;
  budget: number;
  status: 'New' | 'Assigned' | 'Contacted' | 'In Progress' | 'Closed' | 'Lost';
  notes: string;
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  } | null;
  score: 'High' | 'Medium' | 'Low';
  source: string;
  followUpDate?: string;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityData {
  _id: string;
  lead: string;
  user: {
    _id: string;
    name: string;
  };
  action: string;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface FollowUpData {
  _id: string;
  lead: LeadData;
  agent: string;
  followUpDate: string;
  notes: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalLeads: number;
  statusDistribution: Record<string, number>;
  priorityDistribution: Record<string, number>;
  agentPerformance: Array<{
    _id: string;
    name: string;
    email: string;
    totalAssigned: number;
    closed: number;
    inProgress: number;
    new: number;
  }>;
  recentActivities: ActivityData[];
  overdueFollowUps: number;
  staleLeads: number;
}
