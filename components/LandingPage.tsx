import React from 'react';
import { ExamType } from '../types';

interface LandingPageProps {
  onSelect: (type: ExamType) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSelect }) => {
  return (
    <div className="min-h-screen bg-[#0E1117] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-600/20 rounded-full blur-[128px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-[128px]"></div>
      </div>

      <div className="z-10 text-center mb-16 animate-fade-in-up">
        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-4 drop-shadow-2xl">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]">
            Deneme
          </span>{' '}
          Analiz Koçu
        </h1>
        <p className="text-slate-400 text-lg md:text-xl font-light">
          Hangi sınav türü üzerinde çalışmak istiyorsun?
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 z-10 w-full max-w-4xl px-4">
        {/* TYT Card - Neon Cyan */}
        <button
          onClick={() => onSelect('TYT')}
          className="flex-1 group relative bg-[#1E1E1E] border border-slate-700/50 rounded-3xl p-8 hover:bg-[#262730] transition-all duration-300 hover:-translate-y-2 hover:border-cyan-500/50 shadow-lg hover:shadow-[0_0_30px_rgba(34,211,238,0.3)] text-left"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative z-10">
            <span className="text-6xl mb-4 block drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">📘</span>
            <h2 className="text-4xl font-black text-white mb-2">TYT</h2>
            <p className="text-slate-400 font-medium group-hover:text-slate-200 transition-colors">Temel Yeterlilik Testi</p>
            <div className="mt-6 flex items-center text-cyan-400 font-bold group-hover:translate-x-2 transition-transform shadow-cyan-500/20">
              Analize Başla <span className="ml-2">→</span>
            </div>
          </div>
        </button>

        {/* AYT Card - Neon Purple */}
        <button
          onClick={() => onSelect('AYT')}
          className="flex-1 group relative bg-[#1E1E1E] border border-slate-700/50 rounded-3xl p-8 hover:bg-[#262730] transition-all duration-300 hover:-translate-y-2 hover:border-purple-500/50 shadow-lg hover:shadow-[0_0_30px_rgba(192,132,252,0.3)] text-left"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative z-10">
            <span className="text-6xl mb-4 block drop-shadow-[0_0_10px_rgba(192,132,252,0.5)]">📚</span>
            <h2 className="text-4xl font-black text-white mb-2">AYT</h2>
            <p className="text-slate-400 font-medium group-hover:text-slate-200 transition-colors">Alan Yeterlilik Testleri</p>
            <div className="mt-6 flex items-center text-purple-400 font-bold group-hover:translate-x-2 transition-transform">
              Analize Başla <span className="ml-2">→</span>
            </div>
          </div>
        </button>
      </div>

      <footer className="absolute bottom-8 text-slate-600 text-sm">
        Powered by Gemini 3 Pro
      </footer>
    </div>
  );
};