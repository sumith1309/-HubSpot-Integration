import React from 'react';

export default function TabNavigation({ tabs, activeTab, setActiveTab }) {
  return (
    <div className="bg-slate-100/50 border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-6">
        <nav className="flex items-center gap-2 py-3 overflow-x-auto">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all duration-300
                  ${isActive 
                    ? 'bg-white text-hubspot-orange shadow-md shadow-slate-200/50' 
                    : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'
                  }
                `}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-hubspot-orange' : ''}`} />
                <span className="whitespace-nowrap">{tab.label}</span>
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-hubspot-orange animate-pulse"></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
