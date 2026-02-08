
import React, { useState, useEffect, useCallback } from 'react';
import { LayoutDashboard, FileSpreadsheet, Settings, Menu, X, AlertCircle, Globe, ChevronRight } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { DataUploader } from './components/DataUploader';
import { Dataset, Insight } from './types';
import { detectColumnTypes, parseCSV } from './utils/dataUtils';
import { generateInsights } from './services/geminiService';

export type Language = 'th' | 'en';

export const TRANSLATIONS = {
  th: {
    dashboard: "แดชบอร์ด",
    dataSource: "แหล่งข้อมูล",
    overview: "ภาพรวม",
    importData: "นำเข้าข้อมูล",
    loading: "กำลังโหลด...",
    records: "รายการ",
    ready: "พร้อมใช้งาน AI",
    noDataStatus: "ไม่มีข้อมูล",
    loadErrorTitle: "ไม่สามารถโหลดข้อมูลได้",
    tryAgain: "ลองใหม่อีกครั้ง",
    uploadManual: "อัปโหลดไฟล์ CSV เอง",
    noDataMessage: "ไม่มีข้อมูล",
    goToUpload: "ไปที่หน้าอัปโหลด",
    loadingSheet: "กำลังดึงข้อมูลจาก Google Sheets...",
    sheetNameDefault: "ข้อมูลจากลิงก์ Google Sheet"
  },
  en: {
    dashboard: "Dashboard",
    dataSource: "Data Source",
    overview: "Overview",
    importData: "Import Data",
    loading: "Loading...",
    records: "Records",
    ready: "AI Ready",
    noDataStatus: "No Data",
    loadErrorTitle: "Failed to load data",
    tryAgain: "Try Again",
    uploadManual: "Upload CSV Manually",
    noDataMessage: "No data available",
    goToUpload: "Go to Upload",
    loadingSheet: "Fetching data from Google Sheets...",
    sheetNameDefault: "Data from Google Sheet Link"
  }
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload'>('dashboard');
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>('th');

  const t = TRANSLATIONS[lang];

  const processCSVData = useCallback((rawCSV: string, name: string) => {
    try {
      const parsedData = parseCSV(rawCSV);
      const analysis = detectColumnTypes(parsedData);
      setDataset({
        name,
        data: parsedData,
        columns: Object.keys(parsedData[0] || {}),
        analysis
      });
      setInsights([]); // Reset insights for new data
      setActiveTab('dashboard');
    } catch (e) {
      console.error(e);
      setErrorMessage(lang === 'th' ? "ไม่สามารถอ่านรูปแบบข้อมูลได้" : "Failed to parse CSV data");
    }
  }, [lang]);

  // Initialize with specific Google Sheet data
  useEffect(() => {
    const loadGoogleSheet = async () => {
        setIsDataLoading(true);
        setErrorMessage(null);
        try {
            // Sheet ID from user request
            const sheetId = '1twy3QCJYpr0ASaKRHyRusgb8ijH_mb4O7Rw5AVbGWWM';
            const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`;
            
            const response = await fetch(url);
            if (!response.ok) {
                 if (response.status === 404) throw new Error("Sheet not found");
                 throw new Error("Failed to fetch Google Sheet");
            }
            
            const text = await response.text();
            
            if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
                throw new Error("Received HTML instead of CSV (Privacy restriction)");
            }

            processCSVData(text, 'ข้อมูลจากลิงก์ Google Sheet');
        } catch (error) {
            console.warn("Could not load Google Sheet.", error);
            setErrorMessage(lang === 'th' 
                ? "ไม่สามารถเข้าถึงข้อมูลจากลิงก์ได้\nกรุณาตรวจสอบว่าไฟล์ Google Sheet ถูกแชร์เป็น 'ทุกคนที่มีลิงก์' (Anyone with the link) แล้วหรือไม่"
                : "Could not access data.\nPlease ensure the Google Sheet is shared as 'Anyone with the link'."
            );
            setDataset(null);
        } finally {
            setIsDataLoading(false);
        }
    };

    loadGoogleSheet();
  }, [processCSVData]);

  const handleDataLoaded = (rawCSV: string, name: string) => {
    setErrorMessage(null);
    processCSVData(rawCSV, name);
  };

  const fetchInsights = useCallback(async () => {
    if (!dataset) return;
    setLoadingInsights(true);
    const newInsights = await generateInsights(dataset);
    setInsights(newInsights);
    setLoadingInsights(false);
  }, [dataset]);

  const toggleLang = () => {
    setLang(prev => prev === 'th' ? 'en' : 'th');
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans text-slate-900 overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out shadow-soft flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-sky-500 rounded-xl flex items-center justify-center text-white shadow-glow">
                <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
                <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-800 bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-sky-600">SheetDash AI</h1>
                <span className="text-[10px] font-bold tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase border border-blue-100">Beta</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <nav className="px-4 space-y-2 mt-4 flex-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center justify-between px-4 py-3.5 text-sm font-semibold rounded-xl transition-all duration-300 group ${
                activeTab === 'dashboard' 
                ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 border border-transparent'
            }`}
          >
            <div className="flex items-center">
                <LayoutDashboard className={`w-5 h-5 mr-3 transition-colors ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                {t.dashboard}
            </div>
            {activeTab === 'dashboard' && <ChevronRight className="w-4 h-4 text-blue-400" />}
          </button>
          <button 
            onClick={() => setActiveTab('upload')}
            className={`w-full flex items-center justify-between px-4 py-3.5 text-sm font-semibold rounded-xl transition-all duration-300 group ${
                activeTab === 'upload' 
                ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 border border-transparent'
            }`}
          >
            <div className="flex items-center">
                <FileSpreadsheet className={`w-5 h-5 mr-3 transition-colors ${activeTab === 'upload' ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                {t.dataSource}
            </div>
             {activeTab === 'upload' && <ChevronRight className="w-4 h-4 text-blue-400" />}
          </button>
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
             <div className="flex items-center justify-between mb-2">
                 <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Dataset</h4>
                 {dataset && <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]"></div>}
             </div>
             {isDataLoading ? (
                 <div className="flex items-center space-x-2 text-sm text-slate-500 py-1">
                    <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
                    <span>{t.loading}</span>
                 </div>
             ) : (
                <div className="group relative">
                    <p className="text-sm font-semibold text-slate-800 truncate pr-2" title={dataset?.name}>
                        {dataset?.name || t.noDataStatus}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500 font-medium bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-sm">{dataset?.data.length || 0} {t.records}</span>
                    </div>
                </div>
             )}
          </div>
          
          <div className="mt-4 flex items-center justify-between px-2 text-[10px] font-medium text-slate-400">
             <span>v1.0.0</span>
             <span className="flex items-center gap-1">Powered by <span className="font-bold text-blue-500">Gemini</span></span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 lg:px-10 z-10 sticky top-0">
          <div className="flex items-center">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="mr-4 text-slate-500 lg:hidden hover:text-slate-700 transition-colors bg-white p-2 rounded-lg border border-slate-200 shadow-sm"
            >
              <Menu size={20} />
            </button>
            <div>
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                {activeTab === 'dashboard' ? t.overview : t.importData}
                </h1>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Welcome back, User</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleLang}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-blue-200 hover:bg-blue-50 text-xs font-bold text-slate-600 transition-all shadow-sm"
            >
              <Globe size={14} className="text-blue-500" />
              {lang === 'th' ? 'TH' : 'EN'}
            </button>

            <div className="hidden md:flex items-center text-xs font-medium text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm">
               <span className={`w-2 h-2 rounded-full mr-2 ${dataset ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'}`}></span>
               {dataset ? t.ready : t.noDataStatus}
            </div>
            <button className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all border border-transparent hover:border-blue-100">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-[#f8fafc] p-6 lg:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-8">
             {activeTab === 'dashboard' ? (
                isDataLoading ? (
                    <div className="flex flex-col items-center justify-center h-[60vh]">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <FileSpreadsheet className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                        <p className="text-slate-500 font-medium mt-6 animate-pulse">{t.loadingSheet}</p>
                    </div>
                ) : errorMessage ? (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-center max-w-lg mx-auto bg-white p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-red-100">
                        <div className="bg-red-50 p-5 rounded-full mb-6 shadow-inner">
                            <AlertCircle className="w-12 h-12 text-red-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 mb-3">{t.loadErrorTitle}</h3>
                        <p className="text-slate-600 mb-8 whitespace-pre-line leading-relaxed text-sm">{errorMessage}</p>
                        <div className="flex gap-4">
                            <button onClick={() => window.location.reload()} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 font-semibold shadow-sm transition-all">
                                {t.tryAgain}
                            </button>
                            <button onClick={() => setActiveTab('upload')} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-semibold shadow-lg shadow-blue-200 transition-all hover:-translate-y-0.5">
                                {t.uploadManual}
                            </button>
                        </div>
                    </div>
                ) : dataset ? (
                   <DashboardView 
                      dataset={dataset} 
                      insights={insights} 
                      loadingInsights={loadingInsights}
                      onRefreshInsights={fetchInsights}
                      lang={lang}
                   />
                 ) : (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                        <p className="text-slate-500 font-medium">{t.noDataMessage}</p>
                        <button onClick={() => setActiveTab('upload')} className="mt-4 text-blue-600 font-bold hover:underline">
                            {t.goToUpload}
                        </button>
                    </div>
                 )
             ) : (
               <DataUploader onDataLoaded={handleDataLoaded} lang={lang} />
             )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
