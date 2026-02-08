
import React, { useState } from 'react';
import { X, Sparkles, CheckCircle, BarChart2 } from 'lucide-react';
import { DataRow } from '../types';
import { generateComparisonAnalysis } from '../services/geminiService';
import { Language } from '../App';

interface ComparisonModalProps {
  item: DataRow;
  universityMap: Map<string, { unitCol?: string; priceCol?: string }>;
  onClose: () => void;
  lang: Language;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({ item, universityMap, onClose, lang }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Extract comparison data
  const comparisons = Array.from(universityMap.entries()).map(([uniName, cols]) => {
    const price = cols.priceCol ? Number(item[cols.priceCol]) : null;
    const unit = cols.unitCol ? String(item[cols.unitCol] || '') : '';
    
    return {
      uniName,
      price: (price && !isNaN(price)) ? price : null,
      unit
    };
  }).filter(c => c.price !== null);

  // Sort by price for the table
  const sortedData = [...comparisons].sort((a, b) => (a.price || 0) - (b.price || 0));
  
  const prices = comparisons.map(c => c.price as number);
  const minPrice = Math.min(...prices);
  const itemName = String(Object.values(item)[1]); 

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await generateComparisonAnalysis(itemName, comparisons, lang);
    setAnalysis(result);
    setLoading(false);
  };

  const t = {
    title: lang === 'th' ? 'เปรียบเทียบรายการ' : 'Item Comparison',
    uni: lang === 'th' ? 'มหาวิทยาลัย' : 'University',
    price: lang === 'th' ? 'ราคา (บาท)' : 'Price (THB)',
    unit: lang === 'th' ? 'หน่วย' : 'Unit',
    diff: lang === 'th' ? 'เทียบกับราคาต่ำสุด' : 'Vs Lowest',
    cheapest: lang === 'th' ? 'ถูกที่สุด' : 'Best Price',
    aiButton: lang === 'th' ? 'วิเคราะห์ข้อดีข้อเสียด้วย AI' : 'Analyze Pros/Cons with AI',
    analyzing: lang === 'th' ? 'กำลังวิเคราะห์...' : 'Analyzing...',
    insightTitle: lang === 'th' ? 'บทวิเคราะห์เปรียบเทียบ' : 'Comparison Insights',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <div className="p-2 bg-sky-100 text-sky-600 rounded-xl">
                 <BarChart2 size={24} />
              </div>
              {t.title}
            </h2>
            <p className="text-slate-500 mt-2 text-base font-medium line-clamp-2 px-1">{itemName}</p>
          </div>
          <button onClick={onClose} className="p-2.5 bg-white border border-slate-200 rounded-full hover:bg-slate-100 hover:text-slate-800 transition-colors text-slate-400 shadow-sm">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-8 flex-1 bg-white">
          
          {/* Table */}
          <div className="border rounded-2xl overflow-hidden border-slate-200 mb-8 shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-xs border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left">{t.uni}</th>
                  <th className="px-6 py-4 text-right">{t.price}</th>
                  <th className="px-6 py-4 text-right text-slate-400 hidden sm:table-cell">{t.unit}</th>
                  <th className="px-6 py-4 text-right">{t.diff}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedData.map((comp, idx) => {
                  const isMin = comp.price === minPrice;
                  const diff = (comp.price || 0) - minPrice;
                  
                  return (
                    <tr key={idx} className={`group ${isMin ? 'bg-sky-50/40' : 'hover:bg-slate-50'}`}>
                      <td className="px-6 py-4 font-semibold text-slate-800 flex items-center gap-2">
                        {comp.uniName}
                        {isMin && <span className="text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">{t.cheapest}</span>}
                      </td>
                      <td className={`px-6 py-4 text-right font-mono font-bold text-base ${isMin ? 'text-sky-600' : 'text-slate-700'}`}>
                        {comp.price?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-400 hidden sm:table-cell">
                        {comp.unit}
                      </td>
                      <td className="px-6 py-4 text-right text-xs font-medium">
                        {diff === 0 ? <span className="text-sky-500 font-bold">Best</span> : <span className="text-slate-400">+{diff.toLocaleString()}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {/* AI Analysis Button */}
          <div className="bg-gradient-to-br from-blue-50 to-sky-50 rounded-2xl p-6 border border-blue-100 shadow-inner">
              {!analysis ? (
                  <div className="flex flex-col items-center justify-center py-4">
                      <button 
                          onClick={handleAnalyze}
                          disabled={loading || comparisons.length === 0}
                          className="group relative flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
                      >
                          <div className="absolute inset-0 bg-white/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          {loading ? (
                              <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>{t.analyzing}</span></>
                          ) : (
                              <><Sparkles className="w-5 h-5" /><span>{t.aiButton}</span></>
                          )}
                      </button>
                      <p className="text-xs text-blue-400 mt-3 font-medium">Click to get instant insights powered by AI</p>
                  </div>
              ) : (
                  <div className="animate-fade-in">
                      <h4 className="flex items-center gap-2 text-blue-900 font-bold mb-4 text-lg">
                          <div className="p-1.5 bg-blue-100 rounded-lg">
                            <Sparkles className="w-5 h-5 text-blue-600" />
                          </div>
                          {t.insightTitle}
                      </h4>
                      <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-line bg-white p-5 rounded-xl border border-blue-100 shadow-sm font-medium">
                          {analysis}
                      </div>
                  </div>
              )}
          </div>

        </div>
      </div>
    </div>
  );
};
