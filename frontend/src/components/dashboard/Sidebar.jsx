import { LayoutDashboard, Shield, Sword, BookOpen, User } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'home', label: 'Resumen', icon: LayoutDashboard },
    { id: 'team', label: 'Comandancia', icon: Shield },
    { id: 'public', label: 'Barracones', icon: Sword },
    { id: 'rules', label: 'El Códex', icon: BookOpen },
    { id: 'profile', label: 'Expediente', icon: User },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 glass-panel lg:h-[calc(100vh-8rem)] rounded-2xl p-4 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-hidden sticky top-24 z-20">
      <div className="hidden lg:block mb-8 mt-4 text-center">
        <h2 className="text-xl font-black italic uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">
          UHC Nexo
        </h2>
        <div className="h-[1px] w-12 bg-red-500/30 mx-auto mt-4" />
      </div>

      <div className="flex flex-row lg:flex-col gap-2 min-w-max lg:min-w-0 flex-1">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-bold tracking-wider text-sm ${
                isActive 
                  ? 'bg-gradient-to-r from-red-600/20 to-orange-500/10 border border-red-500/40 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.15)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-5 h-5 pointer-events-none" />
              <span className="uppercase pointer-events-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
