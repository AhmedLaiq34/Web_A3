'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Home, ArrowRight } from 'lucide-react';
import dynamic from 'next/dynamic';

const Marquee = dynamic(() => import('react-fast-marquee'), { ssr: false });
const HeroScene = dynamic(() => import('@/components/HeroScene'), { ssr: false });

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <section className="relative overflow-hidden min-h-[90vh] flex items-center pt-16">
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
          <span className="text-[12rem] md:text-[20rem] font-bold text-[#27272A] select-none">CRM</span>
        </div>
        <div className="max-w-[95vw] mx-auto px-4 sm:px-8 relative z-10 w-full">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="text-left lg:w-1/2 z-20">
              <div className="mb-6">
                <Image src="/TitanLogo.png" alt="Titan Logo" width={300} height={100} className="h-20 md:h-28 w-auto object-contain" />
              </div>
              <h1 className="text-[clamp(3rem,8vw,10rem)] font-bold uppercase leading-[0.85] tracking-tighter mb-8">
                Property<br />
                <span className="text-[#DFE104]">Dealer</span><br />
                CRM
              </h1>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  Sign In <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-[#3F3F46] text-[#FAFAFA] font-bold uppercase tracking-tighter hover:bg-[#FAFAFA] hover:text-black transition-all duration-300"
                >
                  Create Account
                </Link>
              </div>
            </div>
            
            <div className="w-full lg:w-1/2 h-[50vh] lg:h-[80vh] relative z-10 cursor-grab active:cursor-grabbing">
              <HeroScene />
            </div>
          </div>
        </div>
      </section>

      <div className="border-t-2 border-b-2 border-[#3F3F46] bg-[#DFE104]">
        <Marquee speed={80} gradient={false} autoFill className="py-4">
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">LEAD MANAGEMENT</span>
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">•</span>
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">REAL-TIME UPDATES</span>
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">•</span>
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">ANALYTICS</span>
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">•</span>
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">WHATSAPP INTEGRATION</span>
          <span className="text-4xl md:text-6xl font-bold text-black mx-12">•</span>
        </Marquee>
      </div>

      <section className="py-20 md:py-32 px-4 sm:px-8">
        <div className="max-w-[95vw] mx-auto">
          <h2 className="text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-tighter mb-16 text-center">
            Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#3F3F46]">
            {[
              { title: 'Lead Tracking', desc: 'Store and manage all your leads in one centralized platform with full CRUD operations.' },
              { title: 'Auto Scoring', desc: 'Automatic priority assignment based on budget: High (>20M), Medium (10M-20M), Low (<10M).' },
              { title: 'Real-Time', desc: 'Live updates via Socket.io - instant notifications for new leads, assignments, and status changes.' },
              { title: 'WhatsApp', desc: 'One-click chat integration - connect with leads instantly on WhatsApp.' },
              { title: 'Analytics', desc: 'Dashboard with lead distribution, agent performance, and conversion metrics.' },
              { title: 'Follow-Ups', desc: 'Smart reminder system - track overdue follow-ups and stale leads automatically.' },
            ].map((feature, i) => (
              <div key={i} className="bg-[#09090B] p-8 md:p-12 group hover:bg-[#DFE104] transition-all duration-300">
                <h3 className="text-2xl md:text-3xl font-bold uppercase tracking-tighter mb-4 group-hover:text-black transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-lg text-[#A1A1AA] group-hover:text-black/70 transition-colors duration-300">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-32 px-4 sm:px-8 bg-[#27272A]">
        <div className="max-w-[95vw] mx-auto text-center">
          <h2 className="text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-tighter mb-8">
            Get Started
          </h2>
          <p className="text-xl md:text-2xl text-[#A1A1AA] max-w-2xl mx-auto mb-12">
            Join thousands of property dealers who have transformed their business with our CRM.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 px-12 py-4 bg-[#DFE104] text-black font-bold uppercase text-xl tracking-tighter hover:scale-105 active:scale-95 transition-all duration-300"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      <footer className="py-8 px-4 border-t-2 border-[#3F3F46]">
        <div className="max-w-[95vw] mx-auto text-center text-[#A1A1AA]">
          <p className="uppercase tracking-widest text-sm">Property Dealer CRM &copy; 2026</p>
        </div>
      </footer>
    </div>
  );
}