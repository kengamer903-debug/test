
import React from 'react';
import { X, Printer, FileText, Download } from 'lucide-react';
import { Language } from '../App';

interface QuotationItem {
    name: string;
    unit: string;
    price: number;
    qty: number;
    total: number;
}

interface QuotationModalProps {
    university: string;
    items: QuotationItem[];
    totalCost: number;
    onClose: () => void;
    lang: Language;
}

export const QuotationModal: React.FC<QuotationModalProps> = ({ university, items, totalCost, onClose, lang }) => {
    
    const handlePrint = () => {
        window.print();
    };

    const t = {
        title: lang === 'th' ? 'ใบเสนอราคา (จำลอง)' : 'Estimated Quotation',
        billTo: lang === 'th' ? 'ข้อมูลลูกค้า' : 'Bill To',
        vendor: lang === 'th' ? 'ผู้ให้บริการ' : 'Vendor',
        desc: lang === 'th' ? 'รายการ' : 'Description',
        qty: lang === 'th' ? 'จำนวน' : 'Qty',
        price: lang === 'th' ? 'ราคาต่อหน่วย' : 'Unit Price',
        amount: lang === 'th' ? 'รวมเป็นเงิน' : 'Amount',
        subtotal: lang === 'th' ? 'รวมเงิน' : 'Subtotal',
        grandTotal: lang === 'th' ? 'ยอดรวมสุทธิ' : 'Grand Total',
        print: lang === 'th' ? 'พิมพ์ / บันทึก PDF' : 'Print / Save PDF',
        note: lang === 'th' ? 'หมายเหตุ: เอกสารนี้เป็นเพียงการประมาณการราคาเบื้องต้นจากข้อมูลในระบบเท่านั้น' : 'Note: This is an estimated quotation based on available data.',
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in print:p-0 print:bg-white print:static">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[95vh] print:shadow-none print:w-full print:max-w-none print:h-auto print:rounded-none">
                
                {/* Modal Header (Hide on Print) */}
                <div className="flex justify-between items-center p-4 border-b border-slate-200 print:hidden">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        {t.title}
                    </h2>
                    <div className="flex gap-2">
                        <button 
                            onClick={handlePrint}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                        >
                            <Printer size={16} /> {t.print}
                        </button>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Printable Content */}
                <div className="p-8 overflow-y-auto print:p-0 print:overflow-visible bg-white" id="quotation-content">
                    
                    {/* Header */}
                    <div className="flex justify-between items-start mb-10">
                        <div>
                            <div className="text-3xl font-bold text-blue-900 mb-2">QUOTATION</div>
                            <div className="text-sm text-slate-500">Date: {new Date().toLocaleDateString()}</div>
                        </div>
                        <div className="text-right">
                             <h3 className="font-bold text-slate-800 text-lg mb-1">{t.vendor}</h3>
                             <div className="text-slate-600">{university}</div>
                             <div className="text-slate-500 text-sm">Testing Service Department</div>
                        </div>
                    </div>

                    {/* Table */}
                    <table className="w-full mb-8">
                        <thead>
                            <tr className="border-b-2 border-slate-800">
                                <th className="text-left py-3 font-bold text-slate-800">{t.desc}</th>
                                <th className="text-center py-3 font-bold text-slate-800 w-24">{t.qty}</th>
                                <th className="text-right py-3 font-bold text-slate-800 w-32">{t.price}</th>
                                <th className="text-right py-3 font-bold text-slate-800 w-32">{t.amount}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="py-4 text-slate-700">
                                        <div className="font-medium">{item.name}</div>
                                        <div className="text-xs text-slate-400">{item.unit}</div>
                                    </td>
                                    <td className="py-4 text-center text-slate-700">{item.qty}</td>
                                    <td className="py-4 text-right text-slate-700">{item.price.toLocaleString()}</td>
                                    <td className="py-4 text-right font-medium text-slate-900">{item.total.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan={2} className="pt-6"></td>
                                <td className="pt-6 text-right font-semibold text-slate-600 border-t border-slate-200">{t.subtotal}</td>
                                <td className="pt-6 text-right font-semibold text-slate-800 border-t border-slate-200">{totalCost.toLocaleString()}</td>
                            </tr>
                            <tr>
                                <td colSpan={2}></td>
                                <td className="py-3 text-right font-bold text-blue-900 text-lg border-b border-double border-slate-200">{t.grandTotal}</td>
                                <td className="py-3 text-right font-bold text-blue-900 text-lg border-b border-double border-slate-200">{totalCost.toLocaleString()} THB</td>
                            </tr>
                        </tfoot>
                    </table>

                    {/* Footer */}
                    <div className="mt-12 pt-6 border-t border-slate-100 text-center">
                        <p className="text-sm text-slate-400 italic">
                            {t.note}
                        </p>
                    </div>

                </div>
            </div>
            
            {/* Print Styles */}
            <style>{`
                @media print {
                    @page { margin: 0.5cm; }
                    body * { visibility: hidden; }
                    #quotation-content, #quotation-content * { visibility: visible; }
                    #quotation-content { position: absolute; left: 0; top: 0; width: 100%; }
                    .no-print { display: none !important; }
                }
            `}</style>
        </div>
    );
};
