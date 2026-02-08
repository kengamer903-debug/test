
import React, { useRef, useState } from 'react';
import { Upload, FileText, Download, Link2 } from 'lucide-react';
import { Language } from '../App';

interface DataUploaderProps {
  onDataLoaded: (rawCSV: string, name: string) => void;
  lang: Language;
}

export const DataUploader: React.FC<DataUploaderProps> = ({ onDataLoaded, lang }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);

  const t = {
    title: lang === 'th' ? "นำเข้าข้อมูลของคุณ" : "Import your Data",
    desc: lang === 'th' ? "อัปโหลดไฟล์ CSV หรือโหลดจาก Google Sheets" : "Upload a CSV file or load from connected sheets.",
    dropTitle: lang === 'th' ? "วางไฟล์ CSV ที่นี่" : "Drop your CSV file here",
    dropDesc: lang === 'th' ? "หรือคลิกเพื่อเลือกไฟล์" : "or click to browse",
    connected: lang === 'th' ? "แหล่งข้อมูลที่เชื่อมต่อ" : "Connected Data Sources",
    loadLink: lang === 'th' ? "โหลดข้อมูลจากลิงก์" : "Load Data from Link",
    sheetName: lang === 'th' ? "ข้อมูลจากลิงก์ Google Sheet" : "Data from Google Sheet Link",
    latest: lang === 'th' ? "ล่าสุด" : "Latest",
    errorFetch: lang === 'th' ? "ไม่สามารถดึงข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต" : "Failed to fetch data. Please check your internet connection."
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        onDataLoaded(text, file.name);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'text/csv') {
      processFile(file);
    }
  };

  const loadPresetSheet = async () => {
      setIsLoadingSheet(true);
      try {
        const sheetId = '1twy3QCJYpr0ASaKRHyRusgb8ijH_mb4O7Rw5AVbGWWM';
        const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch");
        const text = await response.text();
        onDataLoaded(text, t.sheetName);
      } catch (error) {
        console.error(error);
        alert(t.errorFetch);
      } finally {
        setIsLoadingSheet(false);
      }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{t.title}</h2>
        <p className="text-slate-500 mt-2">{t.desc}</p>
      </div>

      <div 
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-700">{t.dropTitle}</h3>
        <p className="text-slate-500 text-sm mt-1">{t.dropDesc}</p>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".csv"
          onChange={handleFileChange}
        />
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100">
        <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center">
            <Link2 className="w-4 h-4 mr-2" />
            {t.connected}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <button 
                onClick={loadPresetSheet}
                disabled={isLoadingSheet}
                className="text-left p-3 rounded border border-blue-100 bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-between group"
             >
                <div>
                    <div className="font-medium text-blue-900">{t.loadLink}</div>
                    <div className="text-xs text-blue-600">Google Sheet • {t.latest}</div>
                </div>
                {isLoadingSheet ? (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <Download className="w-4 h-4 text-blue-400 group-hover:text-blue-600" />
                )}
             </button>
             
        </div>
      </div>
    </div>
  );
};
