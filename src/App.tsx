/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { api } from './api';
import { FormConfig } from './types';
import { Navbar } from './components/layout/Navbar';
import { FormList } from './components/dashboard/FormList';
import { FormBuilder } from './components/builder/FormBuilder';
import { Analytics } from './components/dashboard/Analytics';
import { Toaster, toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import { Plus } from 'lucide-react';
import { Logo } from './components/ui/Logo';

type View = 'dashboard' | 'builder' | 'analytics' | 'login';

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [user, setUser] = useState<any>(null);
  const [selectedForm, setSelectedForm] = useState<FormConfig | null>(null);
  const [forms, setForms] = useState<FormConfig[]>([]);

  useEffect(() => {
    // Check for "logged in" state
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const loadForms = async () => {
    try {
      const data = await api.getForms();
      setForms(data);
    } catch (err) {
      toast.error('Failed to load forms');
    }
  };

  useEffect(() => {
    if (user) loadForms();
  }, [user]);

  useEffect(() => {
    let title = 'FormSnap';
    if (!user) {
      title = 'Login - FormSnap';
    } else {
      switch (view) {
        case 'dashboard':
          title = 'Dashboard - FormSnap';
          break;
        case 'builder':
          title = selectedForm ? `Editing ${selectedForm.title} - FormSnap` : 'Create New Form - FormSnap';
          break;
        case 'analytics':
          title = selectedForm ? `${selectedForm.title} Analytics - FormSnap` : 'Analytics - FormSnap';
          break;
      }
    }
    document.title = title;
  }, [view, user, selectedForm]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Toaster position="top-center" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-200"
        >
          <div className="flex flex-col items-center mb-8">
            <Logo size="lg" className="mb-4" />
            <p className="text-slate-500">Log in to manage your widgets</p>
          </div>
          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            try {
              const res = await api.login({
                email: formData.get('email'),
                password: formData.get('password')
              });
              setUser(res.user);
              localStorage.setItem('user', JSON.stringify(res.user));
              toast.success('Welcome back!');
            } catch (err) {
              toast.error('Invalid credentials (try anything!)');
            }
          }}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input name="email" type="email" required className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input name="password" type="password" required className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none transition-all" />
            </div>
            <button type="submit" className="w-full btn-minimal bg-text-main hover:bg-text-main/90 py-3 text-sm uppercase tracking-widest font-black shadow-xl shadow-text-main/10 active:scale-[0.98]">
              Login to workspace
            </button>
          </form>
          <p className="mt-4 text-xs text-center text-slate-400">This is a demo. Any credentials will work.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Toaster position="top-right" />
      <Navbar 
        user={user} 
        onLogout={() => {
          setUser(null);
          localStorage.removeItem('user');
        }}
        onViewChange={(v) => {
          setView(v);
          setSelectedForm(null);
        }}
        currentView={view}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Your Forms</h2>
                  <p className="text-slate-500">Manage and monitor your feedback widgets</p>
                </div>
                <button 
                  onClick={() => setView('builder')}
                  className="btn-minimal px-6 py-2.5 shadow-lg shadow-brand-primary/20 hover:scale-[1.02] active:scale-95 transition-all group"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  <span>Create New Form</span>
                </button>
              </div>
              <FormList 
                forms={forms} 
                onEdit={(form) => {
                  setSelectedForm(form);
                  setView('builder');
                }}
                onViewAnalytics={(form) => {
                  setSelectedForm(form);
                  setView('analytics');
                }}
                onRefresh={loadForms}
              />
            </motion.div>
          )}

          {view === 'builder' && (
            <motion.div
              key="builder"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <FormBuilder 
                initialForm={selectedForm} 
                onSave={() => {
                  setView('dashboard');
                  loadForms();
                }}
                onCancel={() => setView('dashboard')}
              />
            </motion.div>
          )}

          {view === 'analytics' && selectedForm && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <Analytics 
                form={selectedForm} 
                onBack={() => setView('dashboard')} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

