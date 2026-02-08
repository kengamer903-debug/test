
import React from 'react';
import { ArrowUpRight, ArrowDownRight, DollarSign, Activity } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  trend?: string;
  icon?: 'dollar' | 'activity';
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, trend, icon }) => {
  return (
    <div className={`group bg-white p-6 rounded-2xl shadow-card flex flex-col justify-between hover:shadow-soft hover:-translate-y-1 transition-all duration-300 relative overflow-hidden border-t-4 ${icon === 'dollar' ? 'border-t-sky-400' : 'border-t-blue-400'}`}>
      
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">{title}</p>
          <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl shadow-inner ${icon === 'dollar' ? 'bg-sky-50 text-sky-600' : 'bg-blue-50 text-blue-600'}`}>
          {icon === 'dollar' ? <DollarSign size={22} strokeWidth={2.5} /> : <Activity size={22} strokeWidth={2.5} />}
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm font-medium relative z-10">
          <span className={`flex items-center px-2 py-0.5 rounded-md ${trend.startsWith('+') ? 'bg-sky-50 text-sky-600' : 'bg-rose-50 text-rose-600'}`}>
            {trend.startsWith('+') ? (
              <ArrowUpRight className="mr-1" size={14} strokeWidth={2.5} />
            ) : (
              <ArrowDownRight className="mr-1" size={14} strokeWidth={2.5} />
            )}
            {trend}
          </span>
          <span className="text-slate-400 ml-2 text-xs">vs last month</span>
        </div>
      )}
    </div>
  );
};
