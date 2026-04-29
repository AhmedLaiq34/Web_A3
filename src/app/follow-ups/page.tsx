'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { LeadData } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface FollowUpData {
  _id: string;
  lead: {
    _id: string;
    name: string;
    email: string;
    propertyInterest: string;
  };
  followUpDate: string;
  notes: string;
  completed: boolean;
}

export default function FollowUpsPage() {
  return (
    <ProtectedRoute allowedRoles={['agent']}>
      <FollowUpsContent />
    </ProtectedRoute>
  );
}

function FollowUpsContent() {
  const { token } = useAuth();
  const [followUps, setFollowUps] = useState<FollowUpData[]>([]);
  const [leads, setLeads] = useState<LeadData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'overdue' | 'upcoming'>('all');

  const [formData, setFormData] = useState({
    leadId: '',
    followUpDate: '',
    notes: '',
  });

  useEffect(() => {
    fetchFollowUps();
    fetchLeads();
  }, [token, filterType]);

  async function fetchLeads() {
    try {
      const res = await fetch('/api/leads', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setLeads(data.data);
    } catch {
      console.error('Failed to load leads');
    }
  }

  async function fetchFollowUps() {
    try {
      const params = new URLSearchParams();
      if (filterType !== 'all') params.set('type', filterType);

      const res = await fetch(`/api/followups?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setFollowUps(data.data);
    } catch {
      toast.error('Failed to load follow-ups');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/followups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up created!');
        setShowModal(false);
        setFormData({ leadId: '', followUpDate: '', notes: '' });
        fetchFollowUps();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Failed to create follow-up');
    }
  }

  async function handleMarkComplete(id: string) {
    try {
      const res = await fetch(`/api/followups/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: true }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Marked as complete!');
        fetchFollowUps();
      }
    } catch {
      toast.error('Failed to update');
    }
  }

  return (
    <>
      <Navbar />
      <div className="max-w-[95vw] mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-tighter">Follow-ups</h1>
            <p className="text-[#A1A1AA] mt-2">Manage your schedule</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <Plus className="h-4 w-4" /> Schedule
          </button>
        </div>

        <div className="flex gap-2 mb-8">
          {(['all', 'overdue', 'upcoming'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-6 py-3 font-bold uppercase tracking-tight text-sm transition-all duration-300 ${
                filterType === type
                  ? 'bg-[#DFE104] text-black'
                  : 'bg-[#27272A] text-[#FAFAFA] hover:bg-[#3F3F46]'
              }`}
            >
              {type === 'all' ? 'All' : type === 'overdue' ? 'Overdue' : 'Upcoming'}
            </button>
          ))}
        </div>

        <div className="bg-[#09090B] border-2 border-[#3F3F46]">
          <table className="w-full">
            <thead>
              <tr className="bg-[#27272A]">
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Lead</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Property</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Date</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Notes</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Status</th>
                <th className="px-6 py-4 text-right text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#A1A1AA]">Loading...</td>
                </tr>
              ) : followUps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#A1A1AA] font-bold uppercase">No follow-ups found</td>
                </tr>
              ) : (
                followUps.map((fu) => (
                  <tr key={fu._id} className={`hover:bg-[#27272A] transition-colors ${fu.completed ? 'opacity-50' : ''}`}>
                    <td className="px-6 py-4 font-bold uppercase tracking-tight">{fu.lead?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-[#A1A1AA]">{fu.lead?.propertyInterest || '-'}</td>
                    <td className="px-6 py-4 text-[#A1A1AA]">
                      {new Date(fu.followUpDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-[#A1A1AA] max-w-xs truncate">{fu.notes || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-bold uppercase tracking-widest ${
                        fu.completed ? 'bg-green-900 text-green-400' :
                        new Date(fu.followUpDate) < new Date() ? 'bg-red-900 text-red-400' :
                        'bg-blue-900 text-blue-400'
                      }`}>
                        {fu.completed ? 'Completed' : new Date(fu.followUpDate) < new Date() ? 'Overdue' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {!fu.completed && (
                        <button
                          onClick={() => handleMarkComplete(fu._id)}
                          className="px-4 py-2 bg-green-600 text-white font-bold uppercase text-xs tracking-tight hover:bg-green-500 transition-all"
                        >
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#09090B] border-2 border-[#3F3F46] max-w-md w-full">
            <div className="px-6 py-4 border-b-2 border-[#3F3F46] flex items-center justify-between">
              <h3 className="text-xl font-bold uppercase tracking-tighter">Schedule Follow-up</h3>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Select Lead</label>
                <select
                  required
                  value={formData.leadId}
                  onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
                  className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]"
                >
                  <option value="">Choose a lead...</option>
                  {leads.map((lead) => (
                    <option key={lead._id} value={lead._id}>{lead.name} - {lead.propertyInterest}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Follow-up Date</label>
                <input 
                  type="date" 
                  required 
                  value={formData.followUpDate} 
                  onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })} 
                  className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]" 
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Notes</label>
                <textarea 
                  value={formData.notes} 
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })} 
                  rows={3} 
                  className="w-full px-3 py-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold text-[#FAFAFA]" 
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 h-12 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-[1.02] active:scale-[0.98] transition-all">Schedule</button>
                <button type="button" onClick={() => setShowModal(false)} className="px-6 h-12 bg-[#27272A] font-bold uppercase tracking-tighter hover:bg-[#3F3F46] transition-all text-[#FAFAFA]">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}