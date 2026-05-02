'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { LeadData, DashboardStats } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import {
  Users,
  UserCheck,
  AlertCircle,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import dynamic from 'next/dynamic';

const Marquee = dynamic(() => import('react-fast-marquee'), { ssr: false });

export default function DashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLeads, setRecentLeads] = useState<LeadData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, [token]);

  async function fetchDashboard() {
    try {
      const [statsRes, leadsRes] = await Promise.all([
        fetch('/api/analytics', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/leads?limit=5', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const statsData = await statsRes.json();
      const leadsData = await leadsRes.json();
      if (statsData.success) setStats(statsData.data);
      if (leadsData.success) setRecentLeads(leadsData.data.slice(0, 5));
    } catch {
      console.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-[95vw] mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-[#27272A] rounded-none"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-px bg-[#3F3F46]">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-[#09090B]"></div>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  const statCards = [
    {
      title: 'Total Leads',
      value: stats?.totalLeads || 0,
      icon: Users,
      color: 'bg-[#DFE104]',
    },
    {
      title: 'High Priority',
      value: stats?.priorityDistribution?.High || 0,
      icon: AlertCircle,
      color: 'bg-red-600',
    },
    {
      title: 'Closed Deals',
      value: stats?.statusDistribution?.Closed || 0,
      icon: UserCheck,
      color: 'bg-green-600',
    },
    {
      title: 'In Progress',
      value: stats?.statusDistribution?.['In Progress'] || 0,
      icon: TrendingUp,
      color: 'bg-orange-600',
    },
  ];

  return (
    <>
      <Navbar />
      <div className="max-w-[95vw] mx-auto px-4 py-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-tighter">Dashboard</h1>
            <p className="text-[#A1A1AA] mt-2">Admin overview</p>
          </div>
          <span className="text-8rem md:text-[12rem] font-bold text-[#27272A] leading-none select-none -mt-20">2026</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#3F3F46] mb-8">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="bg-[#09090B] p-6 md:p-8 group hover:bg-[#DFE104] transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className={`${card.color} p-3`}>
                    <Icon className="h-6 w-6 text-black" />
                  </div>
                  <span className="text-4xl md:text-6xl font-bold text-[#FAFAFA] group-hover:text-black transition-colors duration-300">
                    {card.value}
                  </span>
                </div>
                <p className="text-sm font-bold uppercase tracking-widest mt-4 text-[#A1A1AA] group-hover:text-black transition-colors duration-300">
                  {card.title}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-[#3F3F46]">
          <div className="bg-[#09090B] group hover:bg-[#DFE104] transition-all duration-300">
            <div className="px-6 py-4 border-b-2 border-[#3F3F46] flex items-center justify-between group-hover:border-black transition-colors duration-300">
              <h2 className="text-xl font-bold uppercase tracking-tighter group-hover:text-black transition-colors duration-300">Recent Leads</h2>
              <Link href="/leads" className="text-sm font-bold uppercase tracking-tight text-[#DFE104] group-hover:text-black flex items-center gap-1 transition-colors duration-300">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="divide-y divide-[#3F3F46] group-hover:divide-black transition-colors duration-300">
              {recentLeads.length === 0 ? (
                <p className="px-6 py-4 text-[#A1A1AA] group-hover:text-black/70 transition-colors duration-300">No leads yet</p>
              ) : (
                recentLeads.map((lead) => (
                  <div key={lead._id} className="px-6 py-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-lg font-bold uppercase tracking-tight group-hover:text-black transition-colors duration-300">{lead.name}</p>
                        <p className="text-[#A1A1AA] group-hover:text-black/70 transition-colors duration-300">{lead.propertyInterest}</p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-bold uppercase tracking-widest ${
                          lead.score === 'High'
                            ? 'bg-red-900 text-red-400 group-hover:bg-red-200 group-hover:text-red-900'
                            : lead.score === 'Medium'
                            ? 'bg-yellow-900 text-yellow-400 group-hover:bg-yellow-200 group-hover:text-yellow-900'
                            : 'bg-green-900 text-green-400 group-hover:bg-green-200 group-hover:text-green-900'
                        } transition-colors duration-300`}
                      >
                        {lead.score}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-[#09090B] group hover:bg-[#DFE104] transition-all duration-300">
            <div className="px-6 py-4 border-b-2 border-[#3F3F46] group-hover:border-black transition-colors duration-300">
              <h2 className="text-xl font-bold uppercase tracking-tighter group-hover:text-black transition-colors duration-300">Recent Activity</h2>
            </div>
            <div className="divide-y divide-[#3F3F46] group-hover:divide-black transition-colors duration-300">
              {stats?.recentActivities?.length === 0 ? (
                <p className="px-6 py-4 text-[#A1A1AA] group-hover:text-black/70 transition-colors duration-300">No activities yet</p>
              ) : (
                stats?.recentActivities?.slice(0, 5).map((activity: any) => (
                  <div key={activity._id} className="px-6 py-4">
                    <p className="font-bold uppercase tracking-tight text-sm group-hover:text-black transition-colors duration-300">{activity.description}</p>
                    <p className="text-xs text-[#A1A1AA] mt-1 uppercase tracking-widest group-hover:text-black/70 transition-colors duration-300">
                      {activity.user?.name || 'System'} • {new Date(activity.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t-2 border-[#3F3F46] bg-[#27272A]">
        <Marquee speed={40} gradient={false} autoFill className="py-3">
          <span className="text-2xl font-bold text-[#A1A1AA] mx-8 uppercase tracking-widest">Admin Dashboard</span>
          <span className="text-2xl font-bold text-[#A1A1AA] mx-8">•</span>
          <span className="text-2xl font-bold text-[#A1A1AA] mx-8 uppercase tracking-widest">Analytics</span>
          <span className="text-2xl font-bold text-[#A1A1AA] mx-8">•</span>
          <span className="text-2xl font-bold text-[#A1A1AA] mx-8 uppercase tracking-widest">Lead Management</span>
          <span className="text-2xl font-bold text-[#A1A1AA] mx-8">•</span>
        </Marquee>
      </div>
    </>
  );
}