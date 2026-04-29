'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { LeadData } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { MessageSquare, Calendar, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getWhatsAppLink } from '@/lib/utils';

export default function MyLeadsPage() {
  return (
    <ProtectedRoute allowedRoles={['agent']}>
      <MyLeadsContent />
    </ProtectedRoute>
  );
}

function MyLeadsContent() {
  const { token } = useAuth();
  const [leads, setLeads] = useState<LeadData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', score: '', search: '' });
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    propertyInterest: '',
    budget: '',
    source: 'Other',
    notes: '',
  });

  useEffect(() => {
    fetchLeads();
  }, [token, filters]);

  async function fetchLeads() {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.set('status', filters.status);
      if (filters.score) params.set('score', filters.score);
      if (filters.search) params.set('search', filters.search);

      const res = await fetch(`/api/leads?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setLeads(data.data);
    } catch {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(leadId: string, status: string) {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Status updated!');
        fetchLeads();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Update failed');
    }
  }

  async function handleCreateLead(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Lead created!');
        setFormData({ name: '', email: '', phone: '', propertyInterest: '', budget: '', source: 'Other', notes: '' });
        setShowModal(false);
        fetchLeads();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Failed to create lead');
    }
  }

  return (
    <>
      <Navbar />
      <div className="max-w-[95vw] mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-tighter">My Leads</h1>
            <p className="text-[#A1A1AA] mt-2">Your assigned leads</p>
          </div>
          <button 
            onClick={() => setShowModal(true)} 
            className="flex items-center gap-2 px-6 py-3 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <Plus className="h-4 w-4" /> New Lead
          </button>
        </div>

        <div className="bg-[#27272A] mb-8 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search leads..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-3 pr-3 py-3 bg-[#09090B] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors text-lg font-bold uppercase tracking-tight placeholder:text-[#27272A] text-[#FAFAFA]"
              />
            </div>
            <div className="flex gap-2">
              <select 
                value={filters.status} 
                onChange={(e) => setFilters({ ...filters, status: e.target.value })} 
                className="px-4 py-3 bg-[#09090B] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-sm tracking-tight text-[#FAFAFA]"
              >
                <option value="">All Status</option>
                <option value="New">New</option>
                <option value="Assigned">Assigned</option>
                <option value="Contacted">Contacted</option>
                <option value="In Progress">In Progress</option>
                <option value="Closed">Closed</option>
                <option value="Lost">Lost</option>
              </select>
              <select 
                value={filters.score} 
                onChange={(e) => setFilters({ ...filters, score: e.target.value })} 
                className="px-4 py-3 bg-[#09090B] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-sm tracking-tight text-[#FAFAFA]"
              >
                <option value="">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="h-56 bg-[#27272A] animate-pulse"></div>
            ))
          ) : leads.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-[#27272A] border-2 border-[#3F3F46]">
              <p className="text-[#A1A1AA] text-xl font-bold uppercase">No leads assigned yet</p>
            </div>
          ) : (
            leads.map((lead) => (
              <div key={lead._id} className="bg-[#27272A] border-2 border-[#3F3F46] p-6 group hover:bg-[#DFE104] hover:border-[#DFE104] transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold uppercase tracking-tight group-hover:text-black transition-colors duration-300">{lead.name}</h3>
                    <p className="text-[#A1A1AA] group-hover:text-black/70 transition-colors duration-300">{lead.propertyInterest}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-bold uppercase tracking-widest ${
                    lead.score === 'High' ? 'bg-red-900 text-red-400' :
                    lead.score === 'Medium' ? 'bg-yellow-900 text-yellow-400' :
                    'bg-green-900 text-green-400'
                  }`}>
                    {lead.score}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-[#A1A1AA] group-hover:text-black/70"><span className="font-bold">Email:</span> {lead.email}</p>
                  <p className="text-[#A1A1AA] group-hover:text-black/70"><span className="font-bold">Phone:</span> {lead.phone}</p>
                  <p className="text-[#A1A1AA] group-hover:text-black/70"><span className="font-bold">Budget:</span> PKR {lead.budget.toLocaleString()}</p>
                  <p className="text-[#A1A1AA] group-hover:text-black/70">
                    <span className="font-bold">Status:</span>
                    <select
                      value={lead.status}
                      onChange={(e) => handleUpdateStatus(lead._id, e.target.value)}
                      className="ml-2 px-2 py-1 bg-[#09090B] border border-[#3F3F46] text-xs font-bold uppercase"
                    >
                      <option value="New">New</option>
                      <option value="Assigned">Assigned</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Closed">Closed</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </p>
                </div>
                <div className="flex gap-2 mt-4">
                  <a
                    href={getWhatsAppLink(lead.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-600 text-white font-bold uppercase text-xs tracking-tight hover:bg-green-500 transition-all"
                  >
                    <MessageSquare className="h-4 w-4" /> WhatsApp
                  </a>
                  <a
                    href={`/leads/${lead._id}/timeline`}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#09090B] text-[#FAFAFA] font-bold uppercase text-xs tracking-tight hover:bg-black transition-all group-hover:text-black group-hover:bg-black/10"
                  >
                    <Calendar className="h-4 w-4" /> Timeline
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#09090B] border-2 border-[#3F3F46] max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b-2 border-[#3F3F46] flex items-center justify-between">
              <h3 className="text-xl font-bold uppercase tracking-tighter">New Lead</h3>
              <button onClick={() => setShowModal(false)} className="text-[#A1A1AA] hover:text-[#DFE104]">✕</button>
            </div>
            <form onSubmit={handleCreateLead} className="px-6 py-6 space-y-4">
              {['name', 'email', 'phone', 'propertyInterest'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">{field}</label>
                  <input
                    type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                    required
                    value={formData[field as keyof typeof formData] as string}
                    onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Budget</label>
                <input
                  type="number"
                  required
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Source</label>
                <select
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]"
                >
                  <option value="Facebook Ads">Facebook Ads</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Website">Website</option>
                  <option value="Referral">Referral</option>
                  <option value="Other">Other</option>
                </select>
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
                <button type="submit" className="flex-1 h-12 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-[1.02] active:scale-[0.98] transition-all">
                  Create Lead
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="px-6 h-12 bg-[#27272A] font-bold uppercase tracking-tighter hover:bg-[#3F3F46] transition-all text-[#FAFAFA]">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}