import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { QuestionRecord, TopicStat, TrialRecord, ExamType } from '../types';

interface DashboardProps {
  questions: QuestionRecord[];
  topicStats: TopicStat[];
  trials: TrialRecord[];
  targetNet: number;
  onUpdateTarget: (net: number) => void;
  selectedExam: ExamType;
}

const COLORS = ['#34D399', '#60A5FA', '#FBBF24', '#F87171', '#A78BFA', '#F472B6'];

export const Dashboard: React.FC<DashboardProps> = ({ 
  questions, 
  topicStats, 
  trials, 
  targetNet, 
  onUpdateTarget,
  selectedExam
}) => {
  
  // Calculate Average Net for Selected Exam
  // 1. Filter trials for selected exam
  const relevantTrials = trials.filter(t => t.examType === selectedExam);
  
  let averageNet = 0;
  if (relevantTrials.length > 0) {
    // 2. Sum net for each trial
    const trialNets = relevantTrials.map(trial => {
      const statsForTrial = topicStats.filter(s => s.trialId === trial.id);
      return statsForTrial.reduce((sum, stat) => sum + stat.net, 0);
    });
    
    // 3. Average them
    const totalNetSum = trialNets.reduce((a, b) => a + b, 0);
    averageNet = totalNetSum / relevantTrials.length;
  }

  // Calculate Progress Percentage
  const progressPercent = targetNet > 0 ? Math.min((averageNet / targetNet) * 100, 100) : 0;

  // Chart Data Preparation (Existing Logic)
  const totalMistakes = questions.length;
  const subjectCounts = questions.reduce((acc, q) => {
    acc[q.ders] = (acc[q.ders] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const hardestSubject = Object.entries(subjectCounts).sort((a,b) => (b[1] as number) - (a[1] as number))[0]?.[0] || "-";
  const pieData = Object.entries(subjectCounts).map(([name, value]) => ({ name, value }));
  const topicCounts = questions.reduce((acc, q) => {
    acc[q.konu] = (acc[q.konu] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const barData = Object.entries(topicCounts)
    .map(([name, count]) => ({ name, count: count as number }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h2 className="text-3xl font-black text-slate-100 mb-8 flex items-center gap-3">
        📊 İstatistikler & Hedef
      </h2>

      {/* Goal Tracker Section (NEW) */}
      <div className="bg-[#262730] rounded-2xl p-8 shadow-xl border border-slate-700/50 mb-10 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-end mb-4 gap-4">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">🎯 Net Hedefin</h3>
            <p className="text-slate-400 text-sm">Ortalama Net: <strong className="text-emerald-400 text-lg">{averageNet.toFixed(2)}</strong></p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-slate-400 font-bold text-sm uppercase">Hedef:</span>
            <input 
              type="number" 
              value={targetNet || ''}
              onChange={(e) => onUpdateTarget(Number(e.target.value))}
              className="bg-[#0E1117] border border-slate-600 rounded-lg px-3 py-2 text-white font-bold w-24 text-center focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="0"
            />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-6 bg-[#0E1117] rounded-full overflow-hidden border border-slate-700">
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-1000 ease-out"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
        <div className="flex justify-between mt-2 text-xs font-bold text-slate-500">
          <span>0</span>
          <span>%{progressPercent.toFixed(1)} Tamamlandı</span>
          <span>{targetNet} Net</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-[#262730] rounded-2xl p-6 shadow-lg border border-slate-700/50 flex items-center justify-between group hover:border-blue-500/50 transition-all">
          <div>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">Toplam Yanlış Soru</p>
            <p className="text-4xl font-black text-white mt-2">{totalMistakes}</p>
          </div>
          <div className="bg-blue-900/30 text-blue-400 p-4 rounded-xl text-3xl">📝</div>
        </div>
        
        <div className="bg-[#262730] rounded-2xl p-6 shadow-lg border border-slate-700/50 flex items-center justify-between group hover:border-red-500/50 transition-all">
          <div>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">En Zorlandığın Ders</p>
            <p className="text-3xl font-black text-white mt-2 truncate max-w-[200px]" title={hardestSubject}>{hardestSubject}</p>
          </div>
          <div className="bg-red-900/30 text-red-400 p-4 rounded-xl text-3xl">⚠️</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <div className="bg-[#262730] p-8 rounded-2xl shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
            Hataların Ders Dağılımı
          </h3>
          <div className="h-80">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E1E1E', borderRadius: '12px', border: '1px solid #334155', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle"/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">Veri yok</div>
            )}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-[#262730] p-8 rounded-2xl shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-purple-500 rounded-full"></span>
            En Çok Yanlış Yapılan Konular
          </h3>
          <div className="h-80">
             {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <XAxis type="number" allowDecimals={false} hide />
                  <YAxis type="category" dataKey="name" width={120} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#334155'}}
                    contentStyle={{ backgroundColor: '#1E1E1E', borderRadius: '12px', border: '1px solid #334155', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="count" name="Hata Sayısı" radius={[0, 4, 4, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
             ) : (
               <div className="flex items-center justify-center h-full text-slate-500">Veri yok</div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};