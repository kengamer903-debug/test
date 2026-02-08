
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles } from 'lucide-react';
import { Dataset, ChatMessage } from '../types';
import { chatWithData } from '../services/geminiService';
import { Language } from '../App';

interface ChatBotProps {
    dataset: Dataset;
    lang: Language;
}

export const ChatBot: React.FC<ChatBotProps> = ({ dataset, lang }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', text: lang === 'th' ? 'สวัสดีครับ มีอะไรให้ช่วยเกี่ยวกับข้อมูลนี้ไหมครับ?' : 'Hello! How can I help you with this data?', timestamp: new Date() }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Prepare context
        const numericCols = dataset.analysis.filter(c => c.type === 'number').map(c => c.name);
        const context = {
            columns: dataset.analysis,
            rowCount: dataset.data.length,
            sampleData: dataset.data.slice(0, 3),
            cols: numericCols
        };

        const responseText = await chatWithData(userMsg.text, context, lang);
        
        const botMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: responseText,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
    };

    // Helper to render text with basic formatting (bold and newlines)
    const renderMessage = (text: string) => {
        return text.split('\n').map((line, i) => {
            // Handle empty lines for spacing
            if (!line.trim()) return <div key={i} className="h-2" />;

            // Parse bold markdown **text**
            const parts = line.split(/(\*\*.*?\*\*)/g);
            return (
                <div key={i} className="min-h-[1.5em] mb-1">
                    {parts.map((part, j) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={j} className="font-bold text-slate-800">{part.slice(2, -2)}</strong>;
                        }
                        return <span key={j}>{part}</span>;
                    })}
                </div>
            );
        });
    };

    return (
        <>
            {/* Toggle Button */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-8 right-8 p-4 rounded-full shadow-[0_8px_30px_rgba(37,99,235,0.4)] transition-all duration-300 z-50 flex items-center justify-center
                    ${isOpen ? 'bg-rose-500 hover:bg-rose-600 rotate-90 scale-90' : 'bg-blue-600 hover:bg-blue-700 hover:scale-110'} text-white`}
            >
                {isOpen ? <X size={24} strokeWidth={2.5} /> : <Sparkles size={28} strokeWidth={2} />}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-28 right-8 w-[90vw] sm:w-[400px] bg-white rounded-3xl shadow-2xl shadow-blue-900/10 border border-slate-100 flex flex-col z-50 animate-slide-up h-[600px] max-h-[75vh] overflow-hidden font-sans">
                    <div className="bg-gradient-to-r from-blue-600 to-sky-600 p-5 flex items-center text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                        <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl mr-3 shadow-inner">
                            <Bot className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-base tracking-wide">Data Assistant</h3>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                                </span>
                                <span className="text-xs text-blue-100 font-medium opacity-90">Online</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/50 scroll-smooth">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                    msg.role === 'user' 
                                    ? 'bg-blue-600 text-white rounded-br-none shadow-blue-200' 
                                    : 'bg-white border border-slate-100 text-slate-700 rounded-bl-none shadow-[0_2px_8px_rgba(0,0,0,0.04)]'
                                }`}>
                                    {renderMessage(msg.text)}
                                    <div className={`text-[10px] mt-2 text-right opacity-50 ${msg.role === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                                        {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start animate-fade-in">
                                <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-bl-none shadow-sm flex gap-1.5 items-center">
                                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
                                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-75"></span>
                                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-150"></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 bg-white border-t border-slate-100">
                        <div className="flex items-center gap-2 bg-slate-100 rounded-2xl px-4 py-2 border border-slate-200 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                            <input 
                                type="text" 
                                className="flex-1 bg-transparent focus:outline-none text-sm text-slate-700 py-1.5 placeholder:text-slate-400 font-medium"
                                placeholder={lang === 'th' ? 'ถามคำถาม...' : 'Ask a question...'}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button 
                                onClick={handleSend}
                                disabled={!input.trim() || isTyping}
                                className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all shadow-md shadow-blue-200"
                            >
                                <Send size={16} strokeWidth={2.5} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
