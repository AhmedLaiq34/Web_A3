'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { LeadData } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { X, Plus, Search, Trash2, Download, Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportLeadsToExcel, exportLeadsToPDF } from '@/lib/exportUtils';
import { getAISuggestions } from '@/lib/aiSuggestions';

export default function LeadsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <LeadsContent />
    </ProtectedRoute>
  );
}

function LeadsContent() {
  const { token, user } = useAuth();
  const [leads, setLeads] = useState<LeadData[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadData | null>(null);
  const [showAISuggestions, setShowAISuggestions] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<any>(null);
  const [filters, setFilters] = useState({ status: '', score: '', search: '' });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    propertyInterest: '',
    budget: '',
    source: 'Other',
    notes: '',
    assignedTo: '',
  });

  useEffect(() => {
    fetchLeads();
    if (user?.role === 'admin') fetchAgents();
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

  async function fetchAgents() {
    try {
      const res = await fetch('/api/users?role=agent', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setAgents(data.data);
    } catch {
      console.error('Failed to load agents');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const method = editingLead ? 'PUT' : 'POST';
      const url = editingLead ? `/api/leads/${editingLead._id}` : '/api/leads';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log('Response:', data);
      if (data.success) {
        toast.success(editingLead ? 'Lead updated!' : 'Lead created!');
        setShowModal(false);
        resetForm();
        fetchLeads();
      } else {
        toast.error(data.message || 'Update failed');
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      toast.error('Operation failed: ' + error.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Lead deleted!');
        fetchLeads();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Delete failed');
    }
  }

  async function handleExportExcel() {
    try {
      await exportLeadsToExcel(leads);
      toast.success('Exported to Excel!');
    } catch {
      toast.error('Export failed');
    }
  }

  async function handleExportPDF() {
    try {
      await exportLeadsToPDF(leads);
      toast.success('Exported to PDF!');
    } catch {
      toast.error('Export failed');
    }
  }

  function openEditModal(lead: LeadData) {
    setEditingLead(lead);
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      propertyInterest: lead.propertyInterest,
      budget: lead.budget.toString(),
      source: lead.source,
      notes: lead.notes,
      assignedTo: (lead.assignedTo as any)?._id || '',
    });
    setShowModal(true);
  }

  function showAISuggestionsModal(lead: LeadData) {
    setShowAISuggestions(lead._id);
    setAiSuggestions(getAISuggestions(lead));
  }

  function resetForm() {
    setFormData({ name: '', email: '', phone: '', propertyInterest: '', budget: '', source: 'Other', notes: '', assignedTo: '' });
    setEditingLead(null);
  }

  function openNewModal() {
    resetForm();
    setShowModal(true);
  }

  return (
    <>
      <Navbar />
      <div className="max-w-[95vw] mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-tighter">All Leads</h1>
            <p className="text-[#A1A1AA] mt-2">Manage your leads</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-[#27272A] hover:bg-[#DFE104] hover:text-black transition-all duration-300 font-bold uppercase text-sm tracking-tight">
              <Download className="h-4 w-4" /> Excel
            </button>
            <button onClick={handleExportPDF} className="flex items-center gap-2 px-4 py-2 bg-[#27272A] hover:bg-[#DFE104] hover:text-black transition-all duration-300 font-bold uppercase text-sm tracking-tight">
              <Download className="h-4 w-4" /> PDF
            </button>
            <button onClick={openNewModal} className="flex items-center gap-2 px-6 py-2 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-105 active:scale-95 transition-all duration-300">
              <Plus className="h-4 w-4" /> Add Lead
            </button>
          </div>
        </div>

        <div className="bg-[#27272A] mb-8 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search leads..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-3 py-3 bg-[#09090B] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors text-lg font-bold uppercase tracking-tight placeholder:text-[#27272A]"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="px-4 py-3 bg-[#09090B] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-sm tracking-tight"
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
                className="px-4 py-3 bg-[#09090B] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-sm tracking-tight"
              >
                <option value="">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 bg-[#27272A]"></div>
            ))}
          </div>
        ) : leads.length === 0 ? (
          <div className="text-center py-12 bg-[#27272A]">
            <p className="text-[#A1A1AA] text-xl font-bold uppercase">No leads found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#27272A]">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Property</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Budget</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Priority</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Agent</th>
                  <th className="px-6 py-4 text-right text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-[#27272A] transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-lg font-bold uppercase tracking-tight">{lead.name}</div>
                      <div className="text-sm text-[#A1A1AA]">{lead.source}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-[#FAFAFA]">{lead.email}</div>
                      <div className="text-sm text-[#A1A1AA]">{lead.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-[#FAFAFA]">{lead.propertyInterest}</td>
                    <td className="px-6 py-4 font-bold">PKR {lead.budget.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-bold uppercase tracking-widest ${
                        lead.status === 'New' ? 'bg-blue-900 text-blue-400' :
                        lead.status === 'Contacted' ? 'bg-purple-900 text-purple-400' :
                        lead.status === 'In Progress' ? 'bg-orange-900 text-orange-400' :
                        lead.status === 'Closed' ? 'bg-green-900 text-green-400' :
                        'bg-gray-900 text-gray-400'
                      }`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-bold uppercase tracking-widest ${
                        lead.score === 'High' ? 'bg-red-900 text-red-400' :
                        lead.score === 'Medium' ? 'bg-yellow-900 text-yellow-400' :
                        'bg-green-900 text-green-400'
                      }`}>
                        {lead.score}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#A1A1AA]">
                      {(lead.assignedTo as any)?.name || 'Unassigned'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => showAISuggestionsModal(lead)} className="text-yellow-500 hover:text-[#DFE104] mr-3" title="AI">
                        <Lightbulb className="h-4 w-4 inline" />
                      </button>
                      <button onClick={() => openEditModal(lead)} className="text-[#DFE104] hover:underline mr-3 font-bold uppercase text-sm">Edit</button>
                      <button onClick={() => handleDelete(lead._id)} className="text-red-500 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#09090B] border-2 border-[#3F3F46] max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b-2 border-[#3F3F46] flex items-center justify-between">
              <h3 className="text-xl font-bold uppercase tracking-tighter">{editingLead ? 'Edit Lead' : 'New Lead'}</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              {['name', 'email', 'phone', 'propertyInterest'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">{field}</label>
                  <input
                    type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                    required
                    value={formData[field as keyof typeof formData] as string}
                    onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase"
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
                  className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Source</label>
                <select
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase"
                >
                  <option value="Facebook Ads">Facebook Ads</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Website">Website</option>
                  <option value="Referral">Referral</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              {user?.role === 'admin' && (
                <div>
                  <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Assign Agent</label>
                  <select
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase"
                  >
                    <option value="">Unassigned</option>
                    {agents.map((agent) => (
                      <option key={agent._id} value={agent._id}>{agent.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 h-12 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-[1.02] active:scale-[0.98] transition-all">
                  {editingLead ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="px-6 h-12 bg-[#27272A] font-bold uppercase tracking-tighter hover:bg-[#3F3F46] transition-all">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAISuggestions && aiSuggestions && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#09090B] border-2 border-[#DFE104] max-w-md w-full">
            <div className="px-6 py-4 border-b-2 border-[#DFE104] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-[#DFE104]" />
                <h3 className="text-xl font-bold uppercase tracking-tighter">AI Suggestions</h3>
              </div>
              <button onClick={() => { setShowAISuggestions(null); setAiSuggestions(null); }}><X className="h-5 w-5" /></button>
            </div>
            <div className="px-6 py-6 space-y-4">
              <div className="bg-blue-900/30 border-2 border-blue-600 p-4">
                <p className="text-sm font-bold uppercase tracking-widest text-blue-400">Suggested Priority</p>
                <p className="text-2xl font-bold text-blue-400">{aiSuggestions.priority}</p>
              </div>
              <div className="bg-purple-900/30 border-2 border-purple-600 p-4">
                <p className="text-sm font-bold uppercase tracking-widest text-purple-400">Urgency</p>
                <p className="text-2xl font-bold text-purple-400 uppercase">{aiSuggestions.urgency}</p>
              </div>
              <div className="bg-green-900/30 border-2 border-green-600 p-4">
                <p className="text-sm font-bold uppercase tracking-widest text-green-400">Action</p>
                <p className="text-green-400">{aiSuggestions.nextAction}</p>
              </div>
              <div className="bg-yellow-900/30 border-2 border-yellow-600 p-4">
                <p className="text-sm font-bold uppercase tracking-widest text-yellow-400">Follow-up</p>
                <p className="text-2xl font-bold text-yellow-400">{aiSuggestions.suggestedFollowUp}</p>
              </div>
              <button onClick={() => { setShowAISuggestions(null); setAiSuggestions(null); }} className="w-full h-12 bg-[#27272A] font-bold uppercase tracking-tighter hover:bg-[#3F3F46] transition-all">Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}