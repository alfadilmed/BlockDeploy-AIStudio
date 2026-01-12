
import React from 'react';
import { LayoutGrid, Users, Settings, Database, Bell } from '../../components/icons';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-brand-bg">
      {/* Sidebar de navigation réelle */}
      <aside className="w-64 border-r border-white/5 flex flex-col bg-brand-surface">
        <div className="p-6">
          <div className="flex items-center gap-3 bg-brand-bg p-3 rounded-xl border border-white/5">
            <div className="w-8 h-8 bg-brand-secondary rounded-lg flex items-center justify-center font-black text-black text-xs">A</div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest leading-none">Organisation</p>
              <p className="text-sm font-bold text-white truncate">Acme DeFi Lab</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <NavItem icon={LayoutGrid} label="Aperçu" active />
          <NavItem icon={Database} label="Mes dApps" />
          <NavItem icon={Users} label="Équipe" />
          <NavItem icon={Settings} label="Paramètres" />
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 p-2">
             <div className="w-8 h-8 rounded-full bg-brand-primary/20 border border-brand-primary/50"></div>
             <div className="flex-1 text-xs">
                <p className="font-bold text-white">0xAb58...eC9B</p>
                <p className="text-brand-text-muted">Plan Enterprise</p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-brand-bg/50 backdrop-blur-md">
          <h1 className="text-xs font-black uppercase tracking-[0.2em] text-brand-text-muted">Système d'Opérations Sentinel</h1>
          <div className="flex items-center gap-4">
            <button className="p-2 text-brand-text-muted hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-brand-primary rounded-full border-2 border-brand-bg"></span>
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, active = false }: { icon: any, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${active ? 'bg-brand-primary text-black' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}>
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );
}
