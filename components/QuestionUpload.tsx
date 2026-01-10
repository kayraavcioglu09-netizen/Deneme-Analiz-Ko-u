import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { analyzeImage } from '../services/geminiService';
import { QuestionAnalysis, QuestionRecord, Difficulty, ExamType } from '../types';

interface QuestionUploadProps {
  selectedModel: string;
  examType: ExamType;
  onSave: (record: QuestionRecord) => void;
  onComplete: () => void;
}

export const QuestionUpload: React.FC<QuestionUploadProps> = ({ selectedModel, examType, onSave, onComplete }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<QuestionAnalysis | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      
      setAnalysis(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!imagePreview || !imageFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const base64Data = imagePreview.split(',')[1];
      const result = await analyzeImage(base64Data, imageFile.type, selectedModel);
      setAnalysis(result);
    } catch (err) {
      setError("Görüntü analiz edilemedi. Lütfen tekrar deneyin veya görselin net olduğundan emin olun.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!analysis || !imagePreview) return;

    const record: QuestionRecord = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      examType: examType, // Tag with the selected exam type
      ders: analysis.ders,
      konu: analysis.konu,
      zorluk: analysis.zorluk,
      oneri: analysis.oneri,
      notlar: notes,
      imageUrl: imagePreview
    };

    onSave(record);
    
    // Trigger Balloons/Confetti
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#34D399', '#60A5FA', '#FBBF24', '#F87171']
    });

    // Short delay to show confetti before navigating
    setTimeout(() => {
      onComplete();
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="flex items-center gap-3 mb-8">
        <span className="px-3 py-1 bg-[#262730] text-emerald-400 border border-emerald-500/30 rounded-md text-xs font-bold uppercase tracking-wider">
          {examType}
        </span>
        <h2 className="text-3xl font-black text-slate-100 flex items-center gap-3">
          📸 Yanlış Yaptığın Soruyu Yükle
        </h2>
      </div>
      
      <div className="bg-[#262730] rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden mb-8">
        <div className="p-8">
          {!imagePreview ? (
            <div 
              className="border-4 border-dashed border-slate-600 rounded-2xl p-12 text-center hover:border-emerald-500 hover:bg-slate-800 transition-all cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">📤</div>
              <p className="text-lg text-slate-300 font-semibold">Resim yüklemek için tıkla</p>
              <p className="text-sm text-slate-500 mt-2">JPG veya PNG formatında</p>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/png, image/jpeg, image/jpg"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="relative rounded-xl overflow-hidden shadow-lg border border-slate-600 max-h-[500px] mb-6 bg-black/50">
                <img src={imagePreview} alt="Soru Önizleme" className="max-h-[500px] object-contain" />
                <button 
                  onClick={() => { setImagePreview(null); setAnalysis(null); }}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                  title="Resmi Kaldır"
                >
                  ✕
                </button>
              </div>
              
              {!analysis && (
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className={`px-10 py-4 rounded-xl font-bold text-lg text-white shadow-xl transition-all transform hover:-translate-y-1
                    ${isAnalyzing 
                      ? 'bg-slate-600 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-[0_0_20px_rgba(99,102,241,0.4)]'
                    }`}
                >
                  {isAnalyzing ? (
                    <span className="flex items-center space-x-3">
                      <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Analiz Ediliyor...</span>
                    </span>
                  ) : '🔍 Analiz Et'}
                </button>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="mx-8 mb-8 p-4 bg-red-900/20 text-red-300 rounded-xl border border-red-500/30 flex items-center">
            <span className="text-2xl mr-3">⚠️</span> {error}
          </div>
        )}
      </div>

      {analysis && (
        <div className="bg-[#262730] rounded-2xl shadow-xl border border-slate-700/50 p-8 animate-fade-in-up ring-1 ring-emerald-500/30">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-700">
            <h3 className="text-2xl font-bold text-slate-100 flex items-center">
              <span className="bg-emerald-900/30 text-emerald-400 p-2 rounded-lg mr-3 text-xl">✨</span>
              Analiz Sonucu
            </h3>
            <span className="text-sm text-slate-400">Sonuçları düzenleyebilirsin</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ders</label>
              <input 
                type="text" 
                value={analysis.ders} 
                onChange={(e) => setAnalysis({...analysis, ders: e.target.value})}
                className="w-full bg-[#0E1117] border border-slate-600 rounded-lg p-3 font-semibold text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Konu</label>
              <input 
                type="text" 
                value={analysis.konu}
                onChange={(e) => setAnalysis({...analysis, konu: e.target.value})}
                className="w-full bg-[#0E1117] border border-slate-600 rounded-lg p-3 font-semibold text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Zorluk</label>
              <select 
                value={analysis.zorluk}
                onChange={(e) => setAnalysis({...analysis, zorluk: e.target.value as Difficulty})}
                className="w-full bg-[#0E1117] border border-slate-600 rounded-lg p-3 font-semibold text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              >
                {Object.values(Difficulty).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6 space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Yapay Zeka Önerisi</label>
            <div className="bg-[#0E1117] border border-indigo-500/30 rounded-xl p-4 text-indigo-300 leading-relaxed">
              <textarea 
                value={analysis.oneri}
                onChange={(e) => setAnalysis({...analysis, oneri: e.target.value})}
                rows={3}
                className="w-full bg-transparent border-none p-0 focus:ring-0 resize-none text-indigo-200"
              />
            </div>
          </div>

          <div className="mb-8 space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kendi Notun</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Nerede hata yaptım? İşlem hatası mı, bilgi eksikliği mi?"
              rows={3}
              className="w-full bg-[#0E1117] border border-amber-500/30 rounded-xl p-4 text-amber-100 placeholder-slate-600 focus:ring-2 focus:ring-amber-500/50 outline-none transition-all"
            />
          </div>

          <div className="flex justify-end pt-6 border-t border-slate-700">
            <button
              onClick={handleSave}
              className="px-10 py-4 bg-emerald-600 text-white rounded-xl font-bold text-lg shadow-lg hover:bg-emerald-500 hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all flex items-center gap-2"
            >
              <span>💾</span> Kaydet
            </button>
          </div>
        </div>
      )}
    </div>
  );
};