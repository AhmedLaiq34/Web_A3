'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { LeadData, ActivityData } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Clock } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function LeadTimelinePage() {
  return (
    <ProtectedRoute>
      <LeadTimelineContent />
    </ProtectedRoute>
  );
}

function LeadTimelineContent() {
  const params = useParams();
  const { token } = useAuth();
  const [lead, setLead] = useState<LeadData | null>(null);
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLead();
    fetchActivities();
  }, [params.id, token]);

  async function fetchLead() {
    try {
      const res = await fetch(`/api/leads/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setLead(data.data);
    } catch {
      toast.error('Failed to load lead');
    }
  }

  async function fetchActivities() {
    try {
      const res = await fetch(`/api/activities?leadId=${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setActivities(data.data);
    } catch {
      console.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  }

  function getActionLabel(action: string): string {
    switch (action) {
      case 'created': return 'Lead Created';
      case 'updated': return 'Lead Updated';
      case 'assigned': return 'Lead Assigned';
      case 'status_changed': return 'Status Changed';
      case 'note_added': return 'Note Added';
      case 'follow_up_set': return 'Follow-up Set';
      case 'deleted': return 'Lead Deleted';
      default: return action;
    }
  }

  function getActionColor(action: string): string {
    switch (action) {
      case 'created': return 'bg-green-500';
      case 'assigned': return 'bg-blue-500';
      case 'status_changed': return 'bg-purple-500';
      case 'deleted': return 'bg-red-500';
      default: return 'bg-[#3F3F46]';
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-[#27272A]"></div>
            <div className="h-64 bg-[#27272A]"></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-[95vw] mx-auto px-4 py-8">
        <Link href={lead?.assignedTo ? '/my-leads' : '/leads'} className="flex items-center gap-2 text-[#A1A1AA] hover:text-[#DFE104] mb-6 font-bold uppercase tracking-tight">
          <ArrowLeft className="h-4 w-4" /> Back to Leads
        </Link>

        <div className="bg-[#27272A] border-2 border-[#3F3F46] mb-8 p-6">
          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-tighter mb-4">{lead?.name}</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Email:</span> {lead?.email}</div>
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Phone:</span> {lead?.phone}</div>
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Property:</span> {lead?.propertyInterest}</div>
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Budget:</span> PKR {lead?.budget.toLocaleString()}</div>
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Status:</span> {lead?.status}</div>
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Priority:</span> {lead?.score}</div>
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Source:</span> {lead?.source}</div>
            <div><span className="font-bold uppercase tracking-widest text-[#A1A1AA]">Agent:</span> {(lead?.assignedTo as any)?.name || 'Unassigned'}</div>
          </div>
        </div>

        <div className="bg-[#09090B] border-2 border-[#3F3F46]">
          <div className="px-6 py-4 border-b-2 border-[#3F3F46] flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#DFE104]" />
            <h2 className="text-xl font-bold uppercase tracking-tighter">Activity Timeline</h2>
          </div>
          <div className="p-6">
            {activities.length === 0 ? (
              <p className="text-center text-[#A1A1AA] font-bold uppercase">No activities recorded yet</p>
            ) : (
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-[#3F3F46]"></div>
                <div className="space-y-6">
                  {activities.map((activity, index) => (
                    <div key={activity._id} className="relative flex items-start gap-4">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-none ${getActionColor(activity.action)} flex items-center justify-center text-white font-bold text-xs z-10`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0 bg-[#27272A] p-4 border border-[#3F3F46]">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold uppercase tracking-tight">{getActionLabel(activity.action)}</span>
                          <span className="text-xs text-[#A1A1AA] uppercase tracking-widest">
                            {new Date(activity.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[#A1A1AA]">{activity.description}</p>
                        <p className="text-xs text-[#A1A1AA] mt-1 uppercase tracking-widest">
                          By {(activity.user as any)?.name || 'System'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}