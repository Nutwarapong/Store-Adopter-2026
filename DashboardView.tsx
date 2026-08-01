import React, { useState } from 'react';
import { TopicEvaluation } from '../types';
import { Menu, User, ChevronRight, CheckCircle2, AlertTriangle, XCircle, ArrowLeft } from 'lucide-react';

interface TopicByAreaViewProps {
  areaName: string;
  topics: TopicEvaluation[];
  onSelectTopic: (topic: TopicEvaluation) => void;
  onBackToDashboard: () => void;
  onOpenMenu: () => void;
  onLogout: () => void;
}

export const TopicByAreaView: React.FC<TopicByAreaViewProps> = ({
  areaName,
  topics,
  onSelectTopic,
  onBackToDashboard,
  onOpenMenu,
  onLogout,
}) => {
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'All' | 'Red' | 'Yellow' | 'Green'>('All');

  // Filter topics by selected Area if areaName isn't "All"
  const areaTopics = areaName && areaName !== 'All'
    ? topics.filter((t) => t.area === areaName)
    : topics;

  // Filter topics by color filter
  const filteredTopics = selectedStatusFilter === 'All'
    ? areaTopics
    : areaTopics.filter((t) => t.answer === selectedStatusFilter);

  // Helper for status label text matching screenshot
  const getStatusBadge = (answer: string) => {
    if (answer === 'Red') {
      return {
        label: 'Critical',
        bgColor: 'bg-red-50 text-[#D32F2F] border-red-200',
        borderColor: 'border-l-4 border-l-[#D32F2F]',
        icon: <XCircle className="w-4 h-4 text-[#D32F2F]" />,
      };
    }
    if (answer === 'Yellow') {
      return {
        label: 'to improve',
        bgColor: 'bg-amber-50 text-[#D97706] border-amber-200',
        borderColor: 'border-l-4 border-l-[#F59E0B]',
        icon: <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />,
      };
    }
    return {
      label: 'Standard',
      bgColor: 'bg-emerald-50 text-[#006837] border-emerald-200',
      borderColor: 'border-l-4 border-l-[#006837]',
      icon: <CheckCircle2 className="w-4 h-4 text-[#006837]" />,
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-12 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBackToDashboard}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            title="กลับไปหน้าหลัก"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight">
              Topic by Area
            </h1>
            <p className="text-xs font-semibold text-[#006837]">{areaName || 'All Areas'}</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="p-2 text-[#006837] hover:bg-emerald-50 rounded-full transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[#006837] border border-emerald-300">
            <User className="w-5 h-5" />
          </div>
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto p-4 space-y-4">
        {/* Title & Status Filters */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight max-w-[200px] sm:max-w-none leading-tight">
            Topic {areaName && areaName !== 'All' ? areaName : ''}
          </h2>

          {/* Color Filter Chips */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'Red' ? 'All' : 'Red')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedStatusFilter === 'Red'
                  ? 'bg-[#D32F2F] text-white shadow-md'
                  : 'bg-[#D32F2F]/10 text-[#D32F2F] hover:bg-[#D32F2F]/20'
              }`}
            >
              Red
            </button>
            <button
              onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'Yellow' ? 'All' : 'Yellow')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedStatusFilter === 'Yellow'
                  ? 'bg-[#F59E0B] text-white shadow-md'
                  : 'bg-[#F59E0B]/10 text-[#D97706] hover:bg-[#F59E0B]/20'
              }`}
            >
              Yellow
            </button>
            <button
              onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'Green' ? 'All' : 'Green')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedStatusFilter === 'Green'
                  ? 'bg-[#006837] text-white shadow-md'
                  : 'bg-[#006837]/10 text-[#006837] hover:bg-[#006837]/20'
              }`}
            >
              Green
            </button>
          </div>
        </div>

        {/* Topic Items List */}
        <div className="space-y-3 pt-1">
          {filteredTopics.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-sm">
              ไม่พบรายการประเมินสำหรับตัวกรองนี้
            </div>
          ) : (
            filteredTopics.map((item) => {
              const badge = getStatusBadge(item.answer);
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectTopic(item)}
                  className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-emerald-300 ${badge.borderColor} shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2 group`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs font-semibold text-slate-400">
                        {item.area} • {item.topic}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-[#006837] transition-colors mt-0.5 leading-snug">
                        {item.question}
                      </h3>
                      {item.comment && (
                        <p className="text-xs text-slate-600 line-clamp-2 mt-1 bg-amber-50/80 border border-amber-200/80 px-2.5 py-1.5 rounded-lg font-medium">
                          💬 {item.comment}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#006837] group-hover:translate-x-0.5 transition-all shrink-0 ml-2 mt-1" />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span
                      className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.bgColor}`}
                    >
                      {badge.icon}
                      <span>{badge.label}</span>
                    </span>

                    {item.actionPlanSaved && (
                      <span className="text-[11px] font-semibold text-[#006837] bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                        ✓ มี Action Plan
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};
