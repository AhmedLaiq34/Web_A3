'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { DashboardStats } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { Users, AlertCircle, TrendingUp } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AnalyticsContent />
    </ProtectedRoute>
  );
}

function AnalyticsContent() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch('/api/analytics', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) setStats(data.data);
      } catch {
        console.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, [token]);

  const totalLeads = stats?.totalLeads || 0;
  const statusDist = stats?.statusDistribution || {};
  const priorityDist = stats?.priorityDistribution || {};
  const agentPerf = stats?.agentPerformance || [];

  const statusChartData = [
    { name: 'New', value: statusDist['New'] || 0, color: '#3b82f6' },
    { name: 'Contacted', value: statusDist['Contacted'] || 0, color: '#8b5cf6' },
    { name: 'In Progress', value: statusDist['In Progress'] || 0, color: '#f97316' },
    { name: 'Closed', value: statusDist['Closed'] || 0, color: '#22c55e' },
    { name: 'Lost', value: statusDist['Lost'] || 0, color: '#6b7280' },
  ].filter(item => item.value > 0);

  const priorityChartData = [
    { name: 'High', value: priorityDist['High'] || 0, color: '#ef4444' },
    { name: 'Medium', value: priorityDist['Medium'] || 0, color: '#eab308' },
    { name: 'Low', value: priorityDist['Low'] || 0, color: '#22c55e' },
  ];

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-[95vw] mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-16 w-64 bg-[#27272A]"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => <div key={i} className="h-32 bg-[#27272A]"></div>)}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-[95vw] mx-auto px-4 py-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-tighter">Analytics</h1>
            <p className="text-[#A1A1AA] mt-2">Performance insights</p>
          </div>
          <span className="text-8rem md:text-[12rem] font-bold text-[#27272A] leading-none select-none -mt-20">DATA</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#3F3F46] mb-8">
          <div className="bg-[#09090B] p-6 md:p-8 group hover:bg-[#DFE104] transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#DFE104]">
                <Users className="h-6 w-6 text-black" />
              </div>
              <span className="text-4xl md:text-6xl font-bold text-[#27272A] group-hover:text-black transition-colors duration-300">{totalLeads}</span>
            </div>
            <p className="text-sm font-bold uppercase tracking-widest mt-4 text-[#A1A1AA] group-hover:text-black transition-colors duration-300">Total Leads</p>
          </div>
          <div className="bg-[#09090B] p-6 md:p-8 group hover:bg-[#DFE104] transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-600">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
              <span className="text-4xl md:text-6xl font-bold text-[#27272A] group-hover:text-black transition-colors duration-300">{stats?.overdueFollowUps || 0}</span>
            </div>
            <p className="text-sm font-bold uppercase tracking-widest mt-4 text-[#A1A1AA] group-hover:text-black transition-colors duration-300">Overdue Follow-ups</p>
          </div>
          <div className="bg-[#09090B] p-6 md:p-8 group hover:bg-[#DFE104] transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <span className="text-4xl md:text-6xl font-bold text-[#27272A] group-hover:text-black transition-colors duration-300">{stats?.staleLeads || 0}</span>
            </div>
            <p className="text-sm font-bold uppercase tracking-widest mt-4 text-[#A1A1AA] group-hover:text-black transition-colors duration-300">Stale Leads</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-[#3F3F46] mb-8">
          <div className="bg-[#09090B] p-6 md:p-8">
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-6">Status Distribution</h2>
            <div className="space-y-3">
              {statusChartData.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-24 text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">{item.name}</div>
                  <div className="flex-1 bg-[#27272A] h-6">
                    <div
                      className="h-6 transition-all duration-500"
                      style={{ width: `${totalLeads > 0 ? (item.value / totalLeads) * 100 : 0}%`, backgroundColor: item.color }}
                    ></div>
                  </div>
                  <div className="w-12 text-sm font-bold text-right text-[#A1A1AA]">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#09090B] p-6 md:p-8">
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-6">Priority Distribution</h2>
            <div className="space-y-3">
              {priorityChartData.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-24 text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">{item.name}</div>
                  <div className="flex-1 bg-[#27272A] h-6">
                    <div
                      className="h-6 transition-all duration-500"
                      style={{ width: `${totalLeads > 0 ? (item.value / totalLeads) * 100 : 0}%`, backgroundColor: item.color }}
                    ></div>
                  </div>
                  <div className="w-12 text-sm font-bold text-right text-[#A1A1AA]">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#09090B] border-2 border-[#3F3F46]">
          <div className="px-6 py-4 border-b-2 border-[#3F3F46]">
            <h2 className="text-2xl font-bold uppercase tracking-tighter">Agent Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#27272A]">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Agent</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Total</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">New</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">In Progress</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Closed</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-widest text-[#A1A1AA]">Conversion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {agentPerf.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[#A1A1AA] font-bold uppercase">No agents found</td>
                  </tr>
                ) : (
                  agentPerf.map((agent) => {
                    const convRate = agent.totalAssigned > 0 ? ((agent.closed / agent.totalAssigned) * 100).toFixed(1) : '0';
                    return (
                      <tr key={agent._id} className="hover:bg-[#27272A] transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold uppercase tracking-tight">{agent.name}</div>
                          <div className="text-sm text-[#A1A1AA]">{agent.email}</div>
                        </td>
                        <td className="px-6 py-4 font-bold">{agent.totalAssigned}</td>
                        <td className="px-6 py-4 font-bold">{agent.new}</td>
                        <td className="px-6 py-4 font-bold">{agent.inProgress}</td>
                        <td className="px-6 py-4 font-bold text-green-500">{agent.closed}</td>
                        <td className="px-6 py-4 font-bold text-[#DFE104]">{convRate}%</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}