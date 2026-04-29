'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AgentsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AgentsContent />
    </ProtectedRoute>
  );
}

function AgentsContent() {
  const { token } = useAuth();
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'agent',
  });

  useEffect(() => {
    fetchAgents();
  }, [token]);

  async function fetchAgents() {
    try {
      const res = await fetch('/api/users?role=agent', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setAgents(data.data);
    } catch {
      toast.error('Failed to load agents');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Agent created!');
        setShowModal(false);
        setFormData({ name: '', email: '', password: '', phone: '', role: 'agent' });
        fetchAgents();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Failed to create agent');
    }
  }

  return (
    <>
      <Navbar />
      <div className="max-w-[95vw] mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-tighter">Agents</h1>
            <p className="text-[#A1A1AA] mt-2">Manage your team</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <Plus className="h-4 w-4" /> Add Agent
          </button>
        </div>

        <div className="bg-[#09090B] border-2 border-[#3F3F46]">
          <table className="w-full">
            <thead>
              <tr className="bg-[#27272A]">
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Name</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Email</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Phone</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Role</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#A1A1AA]">Loading...</td>
                </tr>
              ) : agents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#A1A1AA] font-bold uppercase">No agents found</td>
                </tr>
              ) : (
                agents.map((agent) => (
                  <tr key={agent._id} className="hover:bg-[#27272A] transition-colors">
                    <td className="px-6 py-4 font-bold uppercase tracking-tight">{agent.name}</td>
                    <td className="px-6 py-4 text-[#A1A1AA]">{agent.email}</td>
                    <td className="px-6 py-4 text-[#A1A1AA]">{agent.phone || '-'}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs font-bold uppercase tracking-widest bg-[#DFE104] text-black">
                        {agent.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#A1A1AA]">
                      {new Date(agent.createdAt).toLocaleDateString()}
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
              <h3 className="text-xl font-bold uppercase tracking-tighter">Add Agent</h3>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Name</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]" />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Email</label>
                <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]" />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Phone</label>
                <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]" />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">Password</label>
                <input type="password" required minLength={6} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full h-12 px-3 bg-[#27272A] border-2 border-[#3F3F46] focus:border-[#DFE104] transition-colors font-bold uppercase text-[#FAFAFA]" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 h-12 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-[1.02] active:scale-[0.98] transition-all">Create Agent</button>
                <button type="button" onClick={() => setShowModal(false)} className="px-6 h-12 bg-[#27272A] font-bold uppercase tracking-tighter hover:bg-[#3F3F46] transition-all text-[#FAFAFA]">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}