
import React, { useMemo, useState, useEffect } from 'react';
import { Dataset, Insight, DataRow } from '../types';
import { StatCard } from './StatCard';
import { ComparisonModal } from './ComparisonModal';
import { QuotationModal } from './QuotationModal';
import { ChatBot } from './ChatBot';
import { expandSearchQuery } from '../services/geminiService';
import { Sparkles, TrendingUp, AlertTriangle, Table as TableIcon, Filter, X, Search, GraduationCap, Briefcase, ArrowUpDown, Eye, Calculator, CheckSquare, Square, ShoppingBag, Trash2, Trophy, BarChart3, Info, Plus, Minus, Printer, FileText, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Language } from '../App';

interface DashboardViewProps {
  dataset: Dataset;
  insights: Insight[];
  loadingInsights: boolean;
  onRefreshInsights: () => void;
  lang: Language;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ dataset, insights, loadingInsights, onRefreshInsights, lang }) => {
  const [selectedMainCategory, setSelectedMainCategory] = useState<string>('All');
  const [selectedUniversity, setSelectedUniversity] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // AI Search
  const [useAiSearch, setUseAiSearch] = useState(false);
  const [expandedKeywords, setExpandedKeywords] = useState<string[]>([]);
  const [isExpandingSearch, setIsExpandingSearch] = useState(false);

  // Sorting state
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  // Comparison State
  const [comparisonItem, setComparisonItem] = useState<DataRow | null>(null);

  // Cart/Selection State: Map<RowIndex, Quantity>
  const [selectedItems, setSelectedItems] = useState<Map<number, number>>(new Map());

  // Budget Optimizer
  const [budgetLimit, setBudgetLimit] = useState<number | ''>('');
  
  // Quotation Modal
  const [quotationData, setQuotationData] = useState<{ uni: string, items: any[], total: number } | null>(null);

  // Clear selection when dataset changes
  useEffect(() => {
    setSelectedItems(new Map());
    setExpandedKeywords([]);
  }, [dataset]);

  // Handle AI Search Expansion
  useEffect(() => {
    const expand = async () => {
        if (useAiSearch && searchTerm.length > 2) {
            setIsExpandingSearch(true);
            const keywords = await expandSearchQuery(searchTerm);
            setExpandedKeywords(keywords);
            setIsExpandingSearch(false);
        } else {
            setExpandedKeywords([]);
        }
    };
    
    // Debounce
    const timer = setTimeout(expand, 800);
    return () => clearTimeout(timer);
  }, [searchTerm, useAiSearch]);


  const t = {
    itemsShown: lang === 'th' ? "รายการที่แสดง" : "Items Shown",
    items: lang === 'th' ? "รายการ" : "items",
    avgPrice: lang === 'th' ? "ราคาเฉลี่ย" : "Avg Price",
    totalCategories: lang === 'th' ? "หมวดหมู่ทั้งหมด" : "Categories",
    filters: lang === 'th' ? "ตัวกรองข้อมูล" : "Filters",
    mainCategory: lang === 'th' ? "หมวดงานหลัก" : "Main Category",
    university: lang === 'th' ? "เลือกมหาลัย" : "University",
    search: lang === 'th' ? "ค้นหา" : "Search",
    searchPlaceholder: lang === 'th' ? "ค้นหารายการ..." : "Search items...",
    clearFilters: lang === 'th' ? "ล้างตัวกรองทั้งหมด" : "Clear All Filters",
    tableHeader: lang === 'th' ? "ตารางข้อมูล" : "Data Table",
    overview: lang === 'th' ? "ภาพรวม" : "Overview",
    aiInsights: lang === 'th' ? "บทวิเคราะห์ AI" : "AI Insights",
    refresh: lang === 'th' ? "วิเคราะห์ใหม่" : "Refresh Analysis",
    analyzing: lang === 'th' ? "กำลังวิเคราะห์..." : "Analyzing...",
    noData: lang === 'th' ? "ไม่พบข้อมูลตามเงื่อนไขที่กำหนด" : "No data matching your filters",
    noUniColumns: lang === 'th' ? "ไม่พบข้อมูลรูปแบบมหาลัย" : "No university column format found",
    all: lang === 'th' ? "ทั้งหมด" : "All",
    compareAll: lang === 'th' ? "เปรียบเทียบทั้งหมด" : "Compare All",
    clickAnalyze: lang === 'th' ? 'กด "วิเคราะห์ใหม่" เพื่อให้ AI ช่วยสรุปข้อมูล' : 'Click "Refresh Analysis" to generate insights.',
    compareAction: lang === 'th' ? 'เปรียบเทียบ' : 'Compare',
    projectEstimator: lang === 'th' ? 'คำนวณราคาโครงการ' : 'Project Cost Estimator',
    selected: lang === 'th' ? 'เลือกแล้ว' : 'Selected',
    bestOption: lang === 'th' ? 'ทางเลือกที่คุ้มที่สุด' : 'Best Option',
    totalCost: lang === 'th' ? 'ราคารวม' : 'Total Cost',
    clearSelection: lang === 'th' ? 'ล้างรายการที่เลือก' : 'Clear Selection',
    availableItems: lang === 'th' ? 'ทำได้' : 'Covered',
    heatmapLegend: lang === 'th' ? 'สีฟ้า + 🏆 = ราคาถูกที่สุด' : 'Cyan + 🏆 = Best Price',
    chartTitle: lang === 'th' ? 'สรุปศักยภาพการให้บริการ' : 'Market Position Summary',
    chartCoverage: lang === 'th' ? 'จำนวนรายการที่ให้บริการ' : 'Services Offered',
    chartCheapest: lang === 'th' ? 'จำนวนที่เป็นราคาถูกที่สุด' : 'Best Price Count',
    selectInstruction: lang === 'th' ? 'เลือกรายการในตารางเพื่อคำนวณราคาเหมาโครงการ' : 'Select items in the table to estimate project cost.',
    clickEye: lang === 'th' ? 'กด 👁️ เพื่อดูราคาเปรียบเทียบ' : 'Click 👁️ to compare prices',
    aiSearch: lang === 'th' ? 'ค้นหาแบบอัจฉริยะ (AI)' : 'AI Semantic Search',
    budget: lang === 'th' ? 'งบประมาณ (บาท)' : 'Budget (THB)',
    budgetStatus: lang === 'th' ? 'สถานะงบ' : 'Budget Status',
    withinBudget: lang === 'th' ? 'อยู่ในงบ' : 'Within Budget',
    overBudget: lang === 'th' ? 'เกินงบ' : 'Over Budget',
    export: lang === 'th' ? 'ใบเสนอราคา' : 'Quotation',
    qty: lang === 'th' ? 'จำนวน' : 'Qty',
  };

  // Helper to find columns by keywords (case-insensitive)
  const findCol = (cols: string[], keywords: string[]) => {
    return cols.find(c => keywords.some(k => c.toLowerCase().includes(k.toLowerCase())));
  };

  // 1. Identify specific columns
  const mainCategoryCol = useMemo(() => 
    findCol(dataset.columns, ['หมวดงานหลัก', 'หมวดหมู่หลัก', 'main category', 'job category', 'category']) || dataset.columns.find(c => c.includes('หมวด')) || dataset.columns[0],
  [dataset.columns]);

  // 2. Identify University Columns
  const universityMap = useMemo(() => {
    const map = new Map<string, { unitCol?: string, priceCol?: string }>();
    dataset.columns.forEach(col => {
      const match = col.match(/^(.+?)\s*[\(\（](.+?)[\)\）]$/);
      if (match) {
        const uniName = match[1].trim();
        const content = match[2].toLowerCase();
        let type: 'unit' | 'price' | null = null;
        if (content.includes('บาท') || content.includes('baht') || content.includes('price')) type = 'price';
        else if (content.includes('หน่วย') || content.includes('unit')) type = 'unit';

        if (type) {
            if (!map.has(uniName)) map.set(uniName, {});
            const entry = map.get(uniName)!;
            if (type === 'unit') entry.unitCol = col;
            else entry.priceCol = col;
        }
      }
    });
    return map;
  }, [dataset.columns]);

  const universityOptions = useMemo(() => Array.from(universityMap.keys()).sort(), [universityMap]);
  const hasUniversityColumns = universityOptions.length > 0;

  // 3. Extract unique options for Category
  const mainCategoryOptions = useMemo(() => {
    if (!mainCategoryCol) return [];
    const values = dataset.data.map(row => String(row[mainCategoryCol] || '')).filter(Boolean);
    return Array.from(new Set(values)).sort();
  }, [dataset.data, mainCategoryCol]);

  // 4. Determine Columns to Display (Hide Prices/Units from Main Table)
  const displayColumns = useMemo(() => {
    if (!hasUniversityColumns) return dataset.columns;
    const uniColsSet = new Set<string>();
    universityMap.forEach(v => {
        if (v.unitCol) uniColsSet.add(v.unitCol);
        if (v.priceCol) uniColsSet.add(v.priceCol);
    });
    return dataset.columns.filter(c => !uniColsSet.has(c));
  }, [dataset.columns, hasUniversityColumns, universityMap]);

  // 5. Filter Data
  const filteredData = useMemo(() => {
    let data = dataset.data.filter(row => {
      if (selectedMainCategory !== 'All' && String(row[mainCategoryCol]) !== selectedMainCategory) return false;

      // University Availability Filter
      if (selectedUniversity !== 'All') {
          const cols = universityMap.get(selectedUniversity);
          if (cols) {
              const priceVal = cols.priceCol ? row[cols.priceCol] : null;
              const unitVal = cols.unitCol ? row[cols.unitCol] : null;
              const isValid = (val: any) => val !== null && val !== undefined && String(val).trim() !== '' && String(val).trim() !== '-';
              if (!isValid(priceVal) && !isValid(unitVal)) return false;
          }
      }

      // Search (Standard + AI)
      if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        const searchKeywords = useAiSearch && expandedKeywords.length > 0 ? [lowerSearch, ...expandedKeywords] : [lowerSearch];
        
        const match = displayColumns.some(col => {
            const cellValue = String(row[col] || '').toLowerCase();
            return searchKeywords.some(kw => cellValue.includes(kw.toLowerCase()));
        });
        if (!match) return false;
      }
      return true;
    });

    if (sortConfig) {
        data = [...data].sort((a, b) => {
            const valA = a[sortConfig.key];
            const valB = b[sortConfig.key];
            if (valA === valB) return 0;
            if (valA === undefined || valA === null || valA === '') return 1;
            if (valB === undefined || valB === null || valB === '') return -1;
            if (typeof valA === 'number' && typeof valB === 'number') {
                return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
            }
            return sortConfig.direction === 'asc' 
                ? String(valA).localeCompare(String(valB))
                : String(valB).localeCompare(String(valA));
        });
    }
    return data;
  }, [dataset.data, selectedMainCategory, selectedUniversity, searchTerm, mainCategoryCol, displayColumns, sortConfig, universityMap, useAiSearch, expandedKeywords]);

  const handleSort = (key: string) => {
    setSortConfig(current => {
        if (current?.key === key) return current.direction === 'asc' ? { key, direction: 'desc' } : null;
        return { key, direction: 'asc' };
    });
  };

  // 6. Stats & Heatmap Pre-calculation
  const { stats, rowHeatmaps, chartData } = useMemo(() => {
     const totalCount = filteredData.length;
     let avgPrice = 0;
     let priceLabel = '';

     if (selectedUniversity !== 'All' && hasUniversityColumns) {
        const cols = universityMap.get(selectedUniversity);
        if (cols?.priceCol) {
            const prices = filteredData.map(r => Number(r[cols.priceCol])).filter(n => !isNaN(n) && n > 0);
            if (prices.length > 0) {
                avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
                priceLabel = `${t.avgPrice} (${selectedUniversity})`;
            }
        }
     }

     const heatmaps = new Map<number, { min: number, max: number }>();
     const uniStats: Record<string, { name: string, covered: number, cheapest: number }> = {};
     universityOptions.forEach(u => uniStats[u] = { name: u, covered: 0, cheapest: 0 });

     if (hasUniversityColumns) {
         filteredData.forEach(row => {
             const prices: { uni: string, val: number }[] = [];
             universityMap.forEach((cols, uni) => {
                 if (cols.priceCol) {
                     const val = Number(row[cols.priceCol]);
                     if (!isNaN(val) && val > 0) {
                         prices.push({ uni, val });
                         if (uniStats[uni]) uniStats[uni].covered++;
                     }
                 }
             });

             if (prices.length > 0) {
                 const vals = prices.map(p => p.val);
                 const min = Math.min(...vals);
                 const max = Math.max(...vals);
                 heatmaps.set(dataset.data.indexOf(row), { min, max });
                 if (selectedUniversity === 'All') {
                     prices.forEach(p => {
                         if (p.val === min) uniStats[p.uni].cheapest++;
                     });
                 }
             }
         });
     }

     return { 
        stats: { totalCount, avgPrice, priceLabel }, 
        rowHeatmaps: heatmaps,
        chartData: Object.values(uniStats)
     };
  }, [filteredData, selectedUniversity, hasUniversityColumns, universityMap, t.avgPrice, dataset.data, universityOptions]);

  // 7. Project Estimator Logic (Updated with Quantity)
  const projectEstimates = useMemo(() => {
      if (selectedItems.size === 0) return [];

      const estimates: { uni: string, total: number, validCount: number, items: any[] }[] = [];
      
      universityMap.forEach((cols, uniName) => {
          if (!cols.priceCol) return;
          
          let total = 0;
          let validCount = 0;
          const itemsList: any[] = [];

          selectedItems.forEach((qty, idx) => {
              const row = dataset.data[idx];
              const price = Number(row[cols.priceCol!]);
              const unit = cols.unitCol ? String(row[cols.unitCol!] || '') : '';
              
              if (!isNaN(price) && price > 0) {
                  const itemTotal = price * qty;
                  total += itemTotal;
                  validCount++;
                  itemsList.push({
                      name: String(Object.values(row)[1]), // Assumption: col 2 is name
                      unit,
                      price,
                      qty,
                      total: itemTotal
                  });
              }
          });

          if (validCount > 0) {
            estimates.push({ uni: uniName, total, validCount, items: itemsList });
          }
      });

      return estimates.sort((a, b) => {
          if (b.validCount !== a.validCount) return b.validCount - a.validCount;
          return a.total - b.total;
      });

  }, [selectedItems, universityMap, dataset.data]);

  const toggleSelection = (row: DataRow) => {
      const idx = dataset.data.indexOf(row);
      const newMap = new Map<number, number>(selectedItems);
      if (newMap.has(idx)) {
          newMap.delete(idx);
      } else {
          newMap.set(idx, 1);
      }
      setSelectedItems(newMap);
  };

  const updateQuantity = (idx: number, delta: number) => {
      const newMap = new Map<number, number>(selectedItems);
      const currentQty = newMap.get(idx) || 1;
      const newQty = Math.max(1, currentQty + delta);
      newMap.set(idx, newQty);
      setSelectedItems(newMap);
  };

  const clearSelection = () => setSelectedItems(new Map());

  return (
    <div className="space-y-8 animate-fade-in pb-10 relative">
      
      {/* Floating Chatbot */}
      <ChatBot dataset={dataset} lang={lang} />

      {/* Modals */}
      {comparisonItem && (
        <ComparisonModal 
            item={comparisonItem} 
            universityMap={universityMap} 
            onClose={() => setComparisonItem(null)}
            lang={lang}
        />
      )}

      {quotationData && (
          <QuotationModal 
            university={quotationData.uni}
            items={quotationData.items}
            totalCost={quotationData.total}
            onClose={() => setQuotationData(null)}
            lang={lang}
          />
      )}

      {/* AI Insights Section */}
      <div className="bg-gradient-to-r from-blue-500 via-sky-500 to-cyan-500 p-0.5 rounded-2xl shadow-lg shadow-blue-200/50">
        <div className="bg-white rounded-[14px] p-6">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <Sparkles className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">{t.aiInsights}</h3>
                        <p className="text-xs text-slate-500">Powered by Gemini AI</p>
                    </div>
                </div>
                <button 
                    onClick={onRefreshInsights} 
                    disabled={loadingInsights}
                    className="px-5 py-2.5 bg-slate-50 hover:bg-slate-100 text-blue-700 text-sm font-semibold rounded-xl shadow-sm transition-all flex items-center gap-2 border border-slate-200"
                >
                    {loadingInsights ? (
                         <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                         <Sparkles size={16} />
                    )}
                    {loadingInsights ? t.analyzing : t.refresh}
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {insights.length > 0 ? (
                insights.map((insight, idx) => (
                <div key={idx} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className={`absolute top-0 left-0 w-1 h-full ${insight.type === 'positive' ? 'bg-sky-400' : insight.type === 'negative' ? 'bg-rose-400' : 'bg-slate-400'}`}></div>
                    <div className="flex items-center mb-3">
                    <TrendingUp className={`w-5 h-5 mr-2 ${insight.type === 'positive' ? 'text-sky-500' : insight.type === 'negative' ? 'text-rose-500' : 'text-slate-500'}`} />
                    <h4 className="font-bold text-slate-800 text-sm">{insight.title}</h4>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">{insight.content}</p>
                </div>
                ))
            ) : (
                <div className="col-span-3 text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
                    <Sparkles className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                    {t.clickAnalyze}
                </div>
            )}
            </div>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
             <StatCard 
                title={t.itemsShown} 
                value={stats.totalCount.toLocaleString()} 
                icon="activity"
             />
            {stats.avgPrice > 0 && (
            <StatCard 
                title={stats.priceLabel} 
                value={stats.avgPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })} 
                icon="dollar"
            />
            )}
            <StatCard 
                title={t.totalCategories}
                value={mainCategoryOptions.length}
                icon="activity"
            />
        </div>
        
        {selectedUniversity === 'All' && hasUniversityColumns && (
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-card flex flex-col border border-slate-100">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <BarChart3 className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg">{t.chartTitle}</h3>
                </div>
                <div className="flex-1 min-h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} dy={10} />
                            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} dx={-10} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} 
                                cursor={{ fill: '#f8fafc' }} 
                            />
                            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} iconType="circle" />
                            <Bar dataKey="covered" name={t.chartCoverage} fill="#cbd5e1" radius={[6, 6, 0, 0]} barSize={32} />
                            <Bar dataKey="cheapest" name={t.chartCheapest} fill="#2563eb" radius={[6, 6, 0, 0]} barSize={32} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        )}
      </div>

      {/* Project Estimator Panel */}
      {selectedItems.size > 0 ? (
          <div className="bg-[#172554] text-white p-8 rounded-3xl shadow-2xl shadow-blue-900/40 border border-blue-900 animate-slide-up relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
              
              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-blue-800 pb-6 gap-6 relative z-10">
                  <div className="flex items-center gap-4">
                      <div className="p-3 bg-yellow-500 rounded-xl shadow-lg shadow-yellow-500/20">
                        <Calculator className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{t.projectEstimator}</h3>
                        <p className="text-blue-200 text-sm mt-1 flex items-center gap-2">
                            <CheckSquare size={14} />
                            {t.selected}: <span className="text-white font-bold">{selectedItems.size}</span> {t.items}
                        </p>
                      </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                      {/* Budget Input */}
                      <div className="flex items-center gap-3 bg-blue-900/50 backdrop-blur-sm px-4 py-2 rounded-xl border border-blue-700/50">
                          <span className="text-xs text-blue-300 font-bold uppercase tracking-wider whitespace-nowrap">{t.budget}</span>
                          <input 
                              type="number" 
                              className="w-28 bg-transparent text-white text-lg focus:outline-none text-right font-mono font-bold"
                              placeholder="0"
                              value={budgetLimit}
                              onChange={(e) => setBudgetLimit(e.target.value ? Number(e.target.value) : '')}
                          />
                      </div>
                      <button onClick={clearSelection} className="text-xs font-bold text-blue-300 hover:text-white flex items-center gap-2 bg-blue-900/50 hover:bg-blue-800 px-4 py-2.5 rounded-xl transition-colors border border-blue-700/50">
                          <Trash2 className="w-4 h-4" />
                          {t.clearSelection}
                      </button>
                  </div>
              </div>

              {/* Selected Items List (with Quantity Input) */}
              <div className="mb-8 bg-blue-950/40 backdrop-blur-sm rounded-2xl p-4 max-h-48 overflow-y-auto border border-blue-800/50 space-y-2 relative z-10 custom-scrollbar">
                  {Array.from(selectedItems.entries()).map(([idx, qty]) => {
                      const row = dataset.data[idx];
                      const name = String(Object.values(row)[1]);
                      return (
                          <div key={idx} className="flex justify-between items-center text-sm group hover:bg-white/5 p-2 rounded-lg transition-colors">
                              <span className="truncate flex-1 text-blue-100 pr-4 font-medium">{name}</span>
                              <div className="flex items-center gap-1 bg-blue-900 rounded-lg p-1 border border-blue-700">
                                  <button onClick={() => updateQuantity(idx, -1)} className="p-1 hover:bg-blue-700 rounded-md text-blue-300 hover:text-white transition-colors"><Minus size={12} /></button>
                                  <span className="w-8 text-center font-mono text-xs font-bold">{qty}</span>
                                  <button onClick={() => updateQuantity(idx, 1)} className="p-1 hover:bg-blue-700 rounded-md text-blue-300 hover:text-white transition-colors"><Plus size={12} /></button>
                              </div>
                          </div>
                      );
                  })}
              </div>

              {/* Estimates Cards */}
              {projectEstimates.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
                      {projectEstimates.slice(0, 3).map((est, idx) => {
                          const isBest = idx === 0;
                          const isWithinBudget = budgetLimit !== '' && est.total <= budgetLimit;
                          const isOverBudget = budgetLimit !== '' && est.total > budgetLimit;

                          return (
                          <div key={est.uni} className={`p-5 rounded-2xl border transition-all ${isBest ? 'bg-white text-slate-900 border-yellow-400 shadow-xl scale-105' : 'bg-blue-800/40 text-white border-blue-700/50 hover:bg-blue-800/60'}`}>
                              {isBest && (
                                  <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-sm uppercase tracking-wider">
                                      {t.bestOption}
                                  </div>
                              )}
                              <div className="flex justify-between items-start mb-4">
                                <div className="font-bold truncate text-base flex-1 pr-2">{est.uni}</div>
                                <button 
                                    onClick={() => setQuotationData({ uni: est.uni, items: est.items, total: est.total })}
                                    className={`p-1.5 rounded-lg hover:bg-opacity-20 transition-colors ${isBest ? 'hover:bg-slate-200 text-slate-400' : 'hover:bg-white text-blue-300'}`}
                                    title={t.export}
                                >
                                    <FileText size={16} />
                                </button>
                              </div>
                              
                              <div className="flex justify-between items-end">
                                  <div>
                                      <div className={`text-3xl font-bold font-mono tracking-tight ${isBest ? 'text-blue-600' : 'text-white'}`}>
                                          {est.total.toLocaleString()}
                                      </div>
                                      <div className={`text-xs font-medium mt-1 ${isBest ? 'text-slate-500' : 'text-blue-300'}`}>
                                          {t.totalCost} (THB)
                                      </div>
                                  </div>
                                  <div className="flex flex-col items-end gap-2">
                                    <div className={`text-[10px] font-bold px-2 py-1 rounded-md ${isBest ? 'bg-slate-100 text-slate-600' : 'bg-blue-950 text-blue-300'}`}>
                                        {est.validCount}/{selectedItems.size} {t.items}
                                    </div>
                                    {budgetLimit !== '' && (
                                        <div className={`text-[10px] font-bold px-2 py-1 rounded-md border ${isWithinBudget ? 'bg-sky-500/20 text-sky-400 border-sky-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'}`}>
                                            {isWithinBudget ? t.withinBudget : t.overBudget}
                                        </div>
                                    )}
                                  </div>
                              </div>
                          </div>
                      )})}
                  </div>
              ) : (
                  <div className="text-blue-300 text-sm italic text-center py-4 bg-blue-900/30 rounded-xl">
                      No price data available for selected items.
                  </div>
              )}
          </div>
      ) : hasUniversityColumns && (
          <div className="bg-white border-2 border-dashed border-blue-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center group hover:border-blue-400 transition-colors cursor-default">
              <div className="p-4 bg-blue-50 rounded-full group-hover:scale-110 transition-transform">
                <Calculator className="w-8 h-8 text-blue-500" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">{t.projectEstimator}</h4>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{t.selectInstruction}</p>
              </div>
          </div>
      )}

      {/* Filter Section */}
      <div className="bg-white p-8 rounded-2xl shadow-card border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-6">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-lg">
                    <Filter className="w-5 h-5 text-slate-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">{t.filters}</h3>
            </div>
            {selectedUniversity === 'All' && (
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                    <Eye className="w-3 h-3 text-slate-400" />
                    {t.clickEye}
                </div>
            )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center">
                    <Briefcase className="w-3 h-3 mr-1.5 text-slate-400" />
                    {t.mainCategory}
                </label>
                <div className="relative">
                    <select 
                        className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700 font-medium appearance-none transition-shadow cursor-pointer hover:bg-slate-100"
                        value={selectedMainCategory}
                        onChange={(e) => setSelectedMainCategory(e.target.value)}
                    >
                        <option value="All">{t.all} (All)</option>
                        {mainCategoryOptions.map((opt, idx) => (
                            <option key={idx} value={opt}>{opt}</option>
                        ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <ArrowUpDown size={14} />
                    </div>
                </div>
            </div>

            {hasUniversityColumns ? (
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center">
                        <GraduationCap className="w-3 h-3 mr-1.5 text-slate-400" />
                        {t.university}
                    </label>
                    <div className="relative">
                        <select 
                            className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700 font-medium appearance-none transition-shadow cursor-pointer hover:bg-slate-100"
                            value={selectedUniversity}
                            onChange={(e) => setSelectedUniversity(e.target.value)}
                        >
                            <option value="All">{t.compareAll} (All)</option>
                            {universityOptions.map((opt, idx) => (
                                <option key={idx} value={opt}>{opt}</option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                            <ArrowUpDown size={14} />
                        </div>
                    </div>
                </div>
            ) : (
                 <div className="space-y-2 opacity-50 pointer-events-none">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center">
                        <GraduationCap className="w-3 h-3 mr-1.5 text-slate-400" />
                        {t.university}
                    </label>
                    <div className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-400 text-sm font-medium italic">{t.noUniColumns}</div>
                </div>
            )}

             <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center">
                        <Search className="w-3 h-3 mr-1.5 text-slate-400" />
                        {t.search}
                    </label>
                    <button 
                        onClick={() => setUseAiSearch(!useAiSearch)} 
                        className={`text-[10px] font-bold flex items-center gap-1 px-2 py-0.5 rounded-md border transition-all ${useAiSearch ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}
                    >
                        <Zap size={10} className={useAiSearch ? "fill-current" : ""} />
                        {t.aiSearch}
                    </button>
                </div>
                <div className="relative group">
                    <input 
                        type="text"
                        placeholder={t.searchPlaceholder}
                        className={`w-full pl-10 pr-10 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium transition-all ${useAiSearch ? 'border-blue-300 focus:border-blue-500' : 'border-slate-200 focus:border-slate-400'}`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${useAiSearch ? 'text-blue-500' : 'text-slate-400 group-focus-within:text-slate-600'}`} />
                    
                    {isExpandingSearch && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    )}
                </div>
                {expandedKeywords.length > 0 && (
                    <div className="text-xs text-slate-500 mt-2 flex flex-wrap gap-1.5 animate-fade-in">
                        <span className="opacity-70 font-medium">Related:</span>
                        {expandedKeywords.slice(0, 4).map((k, i) => (
                            <span key={i} className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md font-medium border border-blue-100">{k}</span>
                        ))}
                    </div>
                )}
            </div>
        </div>

        {(selectedMainCategory !== 'All' || selectedUniversity !== 'All' || searchTerm !== '') && (
            <div className="mt-6 flex justify-end pt-4 border-t border-slate-100">
                <button 
                    onClick={() => { setSelectedMainCategory('All'); setSelectedUniversity('All'); setSearchTerm(''); }}
                    className="text-sm text-rose-500 hover:text-rose-700 font-bold flex items-center transition-colors px-3 py-1.5 rounded-lg hover:bg-rose-50"
                >
                    <X className="w-4 h-4 mr-1.5" />
                    {t.clearFilters}
                </button>
            </div>
        )}
      </div>

      {/* Main Data Table */}
      <div className="bg-white rounded-2xl shadow-card border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white flex-none">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm text-blue-600">
                    <TableIcon className="w-5 h-5" />
                </div>
                {t.tableHeader} <span className="text-slate-400 font-normal text-sm ml-1">({selectedUniversity === 'All' ? t.overview : selectedUniversity})</span>
            </h3>
            <div className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
                {filteredData.length} {t.items}
            </div>
        </div>
        
        <div className="overflow-x-auto">
            <table className="w-full text-left text-slate-600 relative">
                <thead className="text-[11px] text-slate-500 font-bold uppercase tracking-wider bg-white border-b-2 border-slate-100 sticky top-0 z-10">
                    <tr>
                        {hasUniversityColumns && (
                            <th className="px-5 py-5 w-14 text-center">
                                <ShoppingBag size={16} className="mx-auto text-slate-400" />
                            </th>
                        )}
                        {hasUniversityColumns && (
                            <th className="px-5 py-5 w-20 text-center">
                                {t.compareAction}
                            </th>
                        )}
                        <th className="px-6 py-5 w-16 text-center text-slate-400">#</th>
                        {displayColumns.map((col, idx) => {
                            const isSorted = sortConfig?.key === col;
                            return (
                                <th 
                                    key={idx} 
                                    className="px-6 py-5 cursor-pointer hover:bg-slate-50 transition-colors group"
                                    onClick={() => handleSort(col)}
                                >
                                    <div className="flex items-center gap-1.5">
                                        {col}
                                        {isSorted ? (
                                            <ArrowUpDown className={`w-3 h-3 ${sortConfig.direction === 'asc' ? 'text-blue-600' : 'text-blue-600 rotate-180'}`} />
                                        ) : (
                                            <ArrowUpDown className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        )}
                                    </div>
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filteredData.length > 0 ? (
                        filteredData.map((row, rIdx) => {
                            const originalIdx = dataset.data.indexOf(row);
                            const selectedQty = selectedItems.get(originalIdx);
                            const isSelected = selectedQty !== undefined;
                            const heatmap = rowHeatmaps.get(originalIdx);

                            return (
                                <tr key={rIdx} className={`transition-colors group hover:bg-blue-50/30 ${isSelected ? 'bg-blue-50/60' : 'even:bg-slate-50/50'}`}>
                                    {hasUniversityColumns && (
                                        <td className="px-5 py-5 text-center">
                                            <button onClick={() => toggleSelection(row)} className="text-slate-300 hover:text-blue-600 transition-colors">
                                                {isSelected ? <CheckSquare className="w-5 h-5 text-blue-600" /> : <Square className="w-5 h-5" />}
                                            </button>
                                        </td>
                                    )}
                                    {hasUniversityColumns && (
                                        <td className="px-5 py-5 text-center">
                                            <button 
                                                onClick={() => setComparisonItem(row)}
                                                className="p-2 text-slate-300 hover:text-blue-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                                                title={t.compareAction}
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                    )}
                                    <td className="px-6 py-5 text-center text-slate-400 text-xs font-mono">{rIdx + 1}</td>
                                    
                                    {displayColumns.map((col, cIdx) => {
                                        const val = row[col];
                                        const isPriceCol = col.includes('บาท') || col.includes('baht') || col.includes('price');
                                        let cellStyle = "";
                                        let isBestPrice = false;

                                        if (isPriceCol && typeof val === 'number' && heatmap && selectedUniversity === 'All') {
                                            if (val === heatmap.min) {
                                                // Updated to Sky Blue for "Best Price" in the Blue/White theme
                                                cellStyle = "bg-sky-50 text-sky-700 font-bold rounded-md px-2.5 py-1 inline-flex items-center gap-1.5 shadow-sm ring-1 ring-sky-100";
                                                isBestPrice = true;
                                            }
                                            else if (val === heatmap.max && heatmap.max !== heatmap.min) {
                                                cellStyle = "text-rose-500 font-medium";
                                            }
                                        }

                                        return (
                                            <td key={cIdx} className={`px-6 py-5 whitespace-nowrap max-w-xs truncate text-[0.925rem] ${col.includes('บาท') ? 'font-mono tabular-nums text-slate-700 font-medium' : 'text-slate-600'}`} title={String(val)}>
                                                {typeof val === 'number' ? (
                                                     <span className={cellStyle}>
                                                        {val.toLocaleString()}
                                                        {isBestPrice && <Trophy size={12} className="text-yellow-500 fill-yellow-400" />}
                                                     </span>
                                                ) : (
                                                    (val === '' || val === null || val === undefined) ? <span className="text-slate-300">-</span> : val
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan={displayColumns.length + (hasUniversityColumns ? 3 : 1)} className="px-6 py-20 text-center text-slate-400">
                                <div className="flex flex-col items-center">
                                    <div className="p-4 bg-slate-50 rounded-full mb-3">
                                        <Search className="w-8 h-8 text-slate-300" />
                                    </div>
                                    <p className="font-medium">{t.noData}</p>
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};
