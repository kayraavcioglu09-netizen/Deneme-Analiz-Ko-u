import React from 'react';
import { AppView } from '../types';
import { AI_MODELS } from '../constants';

interface SidebarProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  selectedModel: string;
  onModelChange: (model: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  onViewChange, 
  selectedModel, 
  onModelChange 
}) => {
  const navItems = [
    { view: AppView.Upload, label: '📸 Soru Analiz', icon: '📸' },
    { view: AppView.Notes, label: '📚 Dersler & Net Takip', icon: '📚' },
    { view: AppView.Dashboard, label: '📊 İstatistikler & Hedef', icon: '📊' },
    { view: AppView.History, label: '📝 Arama & Geçmiş', icon: '📝' },
  ];

  return (
    <aside className="w-64 bg-[#262730] text-slate-100 min-h-screen flex flex-col p-5 shadow-2xl sticky top-0 h-screen overflow-y-auto border-r border-slate-700/50">
      <div className="mb-10">
        <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 leading-tight">
          🚀 Deneme<br/>Analiz Koçu
        </h1>
        <p className="text-slate-400 text-xs mt-2 font-medium">Hatalarından ders çıkar!</p>
      </div>

      <div className="mb-8 p-4 bg-[#0E1117] rounded-xl border border-slate-700/50">
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
          Yapay Zeka Modeli Seç
        </label>
        <select 
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value)}
          className="w-full bg-[#262730] text-slate-200 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
        >
          {AI_MODELS.map(model => (
            <option key={model.value} value={model.value} className="bg-[#262730]">
              {model.label}
            </option>
          ))}
        </select>
      </div>

      <nav className="flex-1 space-y-3">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => onViewChange(item.view)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 font-bold ${
              currentView === item.view 
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)] transform scale-105' 
                : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-700/50 text-center">
        <div className="text-[10px] text-slate-500 font-mono">
          Powered by Gemini 3 Pro
        </div>
      </div>
    </aside>
  );
};