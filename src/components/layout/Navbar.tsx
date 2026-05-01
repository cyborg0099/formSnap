import { Layout, LogOut, Plus, BarChart3, Settings } from 'lucide-react';
import { Logo } from '../ui/Logo';

interface NavbarProps {
  user: any;
  onLogout: () => void;
  onViewChange: (view: any) => void;
  currentView: string;
}

export function Navbar({ user, onLogout, onViewChange, currentView }: NavbarProps) {
  return (
    <nav className="bg-surface border-b border-border-subtle h-16 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-full">
        <div className="flex justify-between items-center h-full">
          <div className="flex items-center space-x-12">
            <div 
              className="cursor-pointer group"
              onClick={() => onViewChange('dashboard')}
            >
              <Logo className="group-hover:scale-105 transition-transform" />
            </div>
            
            <div className="hidden md:flex space-x-1">
              <button 
                onClick={() => onViewChange('dashboard')}
                className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all ${
                  currentView === 'dashboard' ? 'text-brand-primary bg-accent-soft' : 'text-text-muted hover:text-text-main hover:bg-bg'
                }`}
              >
                Dashboard
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-text-main">{user.email.split('@')[0]}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-text-muted opacity-60">Personal account</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-bg border border-border-subtle flex items-center justify-center text-text-main font-bold text-sm shadow-sm">
                {user.email[0].toUpperCase()}
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 text-text-muted hover:text-red-500 transition-colors bg-bg border border-border-subtle rounded-xl"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
