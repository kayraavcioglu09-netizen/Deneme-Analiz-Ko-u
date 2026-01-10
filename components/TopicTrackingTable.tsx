import React from 'react';
import { SUBJECT_TOPICS } from '../constants';
import { ExamType, TopicStat, TrialRecord } from '../types';

interface TopicTrackingTableProps {
  examType: ExamType;
  subject: string;
  trial: TrialRecord;
  stats: TopicStat[];
  onUpdate: (trialId: string, examType: string, subject: string, topic: string, data: { date: string, correct: number, incorrect: number, empty: number }) => void;
  onUpdateTrialDate: (trialId: string, date: string) => void;
}

export const TopicTrackingTable: React.FC<TopicTrackingTableProps> = ({
  examType,
  subject,
  trial,
  stats,
  onUpdate,
  onUpdateTrialDate
}) => {
  // Construct the lookup key for the constant dictionary
  const dictKey = `${examType}-${subject}`;
  const topics = SUBJECT_TOPICS[dictKey] || [];

  if (topics.length === 0) {
    return (
      <div className="bg-yellow-900/20 border border-yellow-700/50 p-4 rounded-xl text-yellow-500 text-center">
        Bu ders için henüz konu listesi tanımlanmamış.
      </div>
    );
  }

  // Calculate Total Net for this trial
  const trialStats = stats.filter(s => s.trialId === trial.id);
  const totalNet = trialStats.reduce((acc, curr) => acc + curr.net, 0);

  return (
    <div className="bg-[#262730] rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden mt-6 animate-fade-in">
      {/* Header with Date Picker and Total Net */}
      <div className="p-4 bg-[#0E1117] border-b border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Date Picker Section */}
        <div className="flex items-center gap-3 w-full md:w-auto">
           <div className="bg-[#1F2937] p-2 rounded-lg border border-slate-600 flex items-center gap-2">
             <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">📅 Deneme Tarihi:</span>
             <input 
                type="date"
                value={trial.date}
                onChange={(e) => onUpdateTrialDate(trial.id, e.target.value)}
                className="bg-transparent text-slate-200 text-sm font-bold outline-none cursor-pointer"
             />
           </div>
           <p className="text-[10px] text-slate-500 hidden md:block">Bu tarih tüm konulara işlenecektir.</p>
        </div>

        {/* Net Display */}
        <div className="bg-[#262730] border border-slate-600 px-4 py-2 rounded-lg shadow-sm flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase">Toplam Net</span>
          <span className="text-2xl font-black text-indigo-400 drop-shadow-[0_0_8px_rgba(129,140,248,0.3)]">{totalNet.toFixed(2)}</span>
        </div>
      </div>

      {/* Scrollable Container with Fixed Height */}
      <div className="overflow-y-auto max-h-[450px]">
        <table className="w-full text-left relative">
          <thead className="sticky top-0 z-10 shadow-sm">
            <tr className="bg-[#1E1E1E] text-slate-400 text-xs uppercase tracking-wider font-bold">
              <th className="px-6 py-4 bg-[#1E1E1E]">Konu Adı</th>
              {/* Date column removed */}
              <th className="px-2 py-4 w-16 text-center text-green-400 bg-[#1E1E1E]">D</th>
              <th className="px-2 py-4 w-16 text-center text-red-400 bg-[#1E1E1E]">Y</th>
              <th className="px-2 py-4 w-16 text-center text-slate-500 bg-[#1E1E1E]">B</th>
              <th className="px-6 py-4 w-24 text-right bg-[#1E1E1E]">NET</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {topics.map((topic, idx) => {
              // Find existing stat using the composite ID
              const statId = `${examType}_${subject}_${trial.id}_${topic}`;
              const stat = stats.find(s => s.id === statId) || {
                correct: 0,
                incorrect: 0,
                empty: 0,
                net: 0
              };

              const handleChange = (field: string, value: string) => {
                const newData = {
                  date: trial.date, // Use the global trial date
                  correct: stat.correct,
                  incorrect: stat.incorrect,
                  empty: stat.empty,
                  [field]: Number(value)
                };
                
                // Prevent negative numbers
                if ((newData as any)[field] < 0) return;

                onUpdate(trial.id, examType, subject, topic, newData);
              };

              return (
                <tr key={topic} className={`hover:bg-slate-700/30 transition-colors ${idx % 2 === 0 ? 'bg-[#262730]' : 'bg-[#1F2029]'}`}>
                  <td className="px-6 py-3 font-medium text-slate-300 text-sm border-r border-slate-800/50">
                    {topic}
                  </td>
                  {/* Date Input removed */}
                  <td className="px-2 py-3">
                    <input 
                      type="number" 
                      min="0"
                      value={stat.correct || ''}
                      placeholder="0"
                      onChange={(e) => handleChange('correct', e.target.value)}
                      className="w-full text-center bg-green-900/20 border border-green-500/30 rounded px-1 py-1 text-sm font-bold text-green-400 focus:ring-1 focus:ring-green-500 outline-none"
                    />
                  </td>
                  <td className="px-2 py-3">
                    <input 
                      type="number" 
                      min="0"
                      value={stat.incorrect || ''}
                      placeholder="0"
                      onChange={(e) => handleChange('incorrect', e.target.value)}
                      className="w-full text-center bg-red-900/20 border border-red-500/30 rounded px-1 py-1 text-sm font-bold text-red-400 focus:ring-1 focus:ring-red-500 outline-none"
                    />
                  </td>
                  <td className="px-2 py-3">
                    <input 
                      type="number" 
                      min="0"
                      value={stat.empty || ''}
                      placeholder="0"
                      onChange={(e) => handleChange('empty', e.target.value)}
                      className="w-full text-center bg-slate-800 border border-slate-600 rounded px-1 py-1 text-sm font-bold text-slate-400 focus:ring-1 focus:ring-slate-500 outline-none"
                    />
                  </td>
                  <td className="px-6 py-3 text-right bg-[#0E1117]/50 font-mono border-l border-slate-800/50">
                    <span className={`text-lg font-black ${stat.net >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                      {stat.net.toFixed(2)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};