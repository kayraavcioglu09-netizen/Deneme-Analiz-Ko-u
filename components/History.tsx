import React, { useState } from 'react';
import { QuestionRecord, Difficulty } from '../types';

interface HistoryProps {
  questions: QuestionRecord[];
  onDelete: (id: string) => void;
}

export const History: React.FC<HistoryProps> = ({ questions, onDelete }) => {
  const [filterSubject, setFilterSubject] = useState<string>('Tümü');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const subjects = ['Tümü', ...Array.from(new Set(questions.map(q => q.ders)))];

  // Advanced Filtering
  const filteredQuestions = questions.filter(q => {
    const matchesSubject = filterSubject === 'Tümü' || q.ders === filterSubject;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      q.konu.toLowerCase().includes(searchLower) || 
      (q.notlar || '').toLowerCase().includes(searchLower) ||
      q.ders.toLowerCase().includes(searchLower);
    
    return matchesSubject && matchesSearch;
  });

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case Difficulty.Easy: return 'bg-emerald-900/30 text-emerald-400 border-emerald-500/30';
      case Difficulty.Medium: return 'bg-amber-900/30 text-amber-400 border-amber-500/30';
      case Difficulty.Hard: return 'bg-rose-900/30 text-rose-400 border-rose-500/30';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  const handleExport = () => {
    if (filteredQuestions.length === 0) return;
    
    const headers = ["Tarih", "Ders", "Konu", "Zorluk", "Oneri", "Notlar"];
    const csvRows = [headers.join(",")];
    
    for (const q of filteredQuestions) {
      const row = [
        q.date,
        `"${q.ders}"`,
        `"${q.konu}"`,
        q.zorluk,
        `"${q.oneri.replace(/"/g, '""')}"`,
        `"${(q.notlar || '').replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(","));
    }
    
    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "deneme_analiz_gecmisi.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between mb-8 gap-4">
        <h2 className="text-3xl font-black text-slate-100 flex items-center gap-3">
          📝 Arama & Geçmiş
        </h2>
        
        <div className="flex flex-col md:flex-row gap-4">
           {/* Search Input */}
           <div className="relative">
             <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
             <input 
               type="text" 
               placeholder="Konu veya not ara..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="bg-[#0E1117] border border-slate-600 rounded-xl py-2 pl-10 pr-4 text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64"
             />
           </div>

           <div className="flex items-center gap-3 bg-[#262730] p-2 rounded-xl shadow-sm border border-slate-700/50">
            <span className="text-sm font-bold text-slate-400 pl-2">Ders:</span>
            <select 
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="bg-[#0E1117] border-none text-slate-200 font-semibold rounded-lg focus:ring-2 focus:ring-indigo-500 py-1 px-3 outline-none cursor-pointer"
            >
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <button 
            onClick={handleExport}
            disabled={filteredQuestions.length === 0}
            className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>📥</span> Excel/CSV İndir
          </button>
        </div>
      </div>
      
      {questions.length === 0 ? (
        <div className="text-center py-20 bg-[#262730] rounded-3xl border border-dashed border-slate-700">
          <p className="text-slate-500 text-xl font-medium">Henüz kayıt bulunamadı.</p>
        </div>
      ) : (
        <div className="bg-[#262730] rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#0E1117] border-b border-slate-700">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Tarih</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ders</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Konu</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Zorluk</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Kendi Notun</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {filteredQuestions.slice().reverse().map((q) => (
                  <tr key={q.id} className="hover:bg-slate-700/30 transition-colors group">
                    <td className="px-6 py-4 text-sm text-slate-300 font-medium">
                      {new Date(q.date).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900/30 text-blue-300 border border-blue-500/20">
                        {q.ders}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300 font-medium">{q.konu}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getDifficultyColor(q.zorluk)}`}>
                        {q.zorluk}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400 max-w-xs truncate" title={q.notlar}>
                      {q.notlar || <span className="text-slate-600 italic">-</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => onDelete(q.id)}
                        className="text-slate-500 hover:text-red-400 font-medium transition-colors p-2 hover:bg-red-900/20 rounded-lg"
                        title="Sil"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredQuestions.length === 0 && (
            <div className="p-10 text-center text-slate-500">
              Bu kriterlere uygun kayıt bulunamadı.
            </div>
          )}
        </div>
      )}
    </div>
  );
};