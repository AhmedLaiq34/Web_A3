'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Home, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'admin' | 'agent'>('agent');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push(user.role === 'admin' ? '/dashboard' : '/my-leads');
    }
  }, [user, loading, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register(name, email, password, role, phone);
      toast.success('Registration successful!');
    } catch (error: any) {
      toast.error(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#DFE104]"></div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-12">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="h-12 w-12 bg-[#DFE104] flex items-center justify-center">
              <Home className="h-6 w-6 text-black" />
            </div>
          </Link>
          <h2 className="mt-6 text-5xl font-bold uppercase tracking-tighter">Create Account</h2>
          <p className="mt-2 text-[#A1A1AA]">Join the CRM platform</p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-14 px-0 border-b-2 border-[#3F3F46] bg-transparent text-2xl font-bold uppercase tracking-tighter focus:outline-none focus:border-[#DFE104] transition-colors placeholder:text-[#27272A]"
                placeholder="NAME"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-14 px-0 border-b-2 border-[#3F3F46] bg-transparent text-2xl font-bold uppercase tracking-tighter focus:outline-none focus:border-[#DFE104] transition-colors placeholder:text-[#27272A]"
                placeholder="EMAIL"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-14 px-0 border-b-2 border-[#3F3F46] bg-transparent text-2xl font-bold uppercase tracking-tighter focus:outline-none focus:border-[#DFE104] transition-colors placeholder:text-[#27272A]"
                placeholder="PHONE"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'admin' | 'agent')}
                className="w-full h-14 px-0 border-b-2 border-[#3F3F46] bg-transparent text-2xl font-bold uppercase tracking-tighter focus:outline-none focus:border-[#DFE104] transition-colors"
              >
                <option value="agent" className="bg-[#09090B]">Agent</option>
                <option value="admin" className="bg-[#09090B]">Admin</option>
              </select>
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 px-0 border-b-2 border-[#3F3F46] bg-transparent text-2xl font-bold uppercase tracking-tighter focus:outline-none focus:border-[#DFE104] transition-colors placeholder:text-[#27272A]"
                  placeholder="PASSWORD"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff className="h-6 w-6 text-[#A1A1AA]" /> : <Eye className="h-6 w-6 text-[#A1A1AA]" />}
                </button>
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-14 bg-[#DFE104] text-black font-bold uppercase tracking-tighter hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Create Account'}
          </button>
          <div className="text-center">
            <p className="text-[#A1A1AA]">
              Have an account?{' '}
              <Link href="/login" className="font-bold text-[#DFE104] uppercase tracking-tighter hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}