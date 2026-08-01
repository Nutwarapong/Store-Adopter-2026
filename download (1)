import React, { useState } from 'react';
import { TopicEvaluation } from '../types';
import { ArrowLeft, User, ClipboardList, ChevronRight, CheckCircle2, AlertTriangle, XCircle, FileText, Calendar, PlusCircle } from 'lucide-react';

interface ActionPlansOverviewProps {
  topics: TopicEvaluation[];
  storeCode: string;
  storeName?: string;
  onSelectTopic: (topic: TopicEvaluation) => void;
  onBackToDashboard: () => void;
  onOpenMenu: () => void;
  onLogout: () => void;
}

export const ActionPlansOverview: React.FC<ActionPlansOverviewProps> = ({
  topics,
  storeCode,
  storeName,
  onSelectTopic,
  onBackToDashboard,
  onOpenMenu,
  onLogout,
}) => {
  const [filter, setFilter] = useState<'All' | 'Red' | 'Yellow' | 'Saved'>('All');

  // Filter topics that require action plans (Red or Yellow status)
  const actionRequiredTopics = topics.filter(
    (t) => t.answer === 'Red' || t.answer === 'Yellow'
  );

  const filteredTopics = actionRequiredTopics.filter((t) => {
    if (filter === 'Red') return t.answer === 'Red';
    if (filter === 'Yellow') return t.answer === 'Yellow';
    if (filter === 'Saved') return t.actionPlanSaved || !!t.actionPlan;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-12 font-sans">
      {/* Top Fixed Header */}
      <header className="sticky top-0 z-30 bg-[#006837] text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBackToDashboard}
            className="p-1.5 text-white hover:bg-white/10 rounded-xl transition-colors"
            title="กลับไปหน้าหลัก"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-lg font-black tracking-tight">Action Plan Form</h1>
            <p className="text-xs text-emerald-100 font-medium">
              จัดการและติดตามแผนแก้ไขปัญหาสำหรับสาขา
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white border border-white/30">
            <User className="w-5 h-5" />
          </div>
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto p-4 space-y-4">
        {/* Banner Summary */}
        <div className="bg-emerald-900 text-white rounded-3xl p-5 shadow-md space-y-3 relative overflow-hidden">
          <div className="flex items-center space-x-2 text-amber-300">
            <ClipboardList className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-wider">
              รายการที่ต้องดำเนินการ (Action Plans)
            </span>
          </div>
          <p className="text-sm font-bold leading-snug">
            มีรายการที่ต้องจัดทำ Action Plan ทั้งหมด {actionRequiredTopics.length} รายการ
          </p>
          <div className="flex items-center space-x-4 pt-1 text-xs font-semibold text-emerald-100">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D32F2F]" />
              <span>Red: {topics.filter((t) => t.answer === 'Red').length}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
              <span>Yellow: {topics.filter((t) => t.answer === 'Yellow').length}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>
                บันทึกแล้ว: {topics.filter((t) => t.actionPlanSaved || !!t.actionPlan).length}
              </span>
            </span>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setFilter('All')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filter === 'All'
                ? 'bg-[#006837] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            ทั้งหมด ({actionRequiredTopics.length})
          </button>
          <button
            onClick={() => setFilter('Red')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filter === 'Red'
                ? 'bg-[#D32F2F] text-white shadow-sm'
                : 'bg-red-50 text-[#D32F2F] border border-red-200 hover:bg-red-100'
            }`}
          >
            ต้องแก้ไข Red ({topics.filter((t) => t.answer === 'Red').length})
          </button>
          <button
            onClick={() => setFilter('Yellow')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filter === 'Yellow'
                ? 'bg-[#F59E0B] text-white shadow-sm'
                : 'bg-amber-50 text-[#D97706] border border-amber-200 hover:bg-amber-100'
            }`}
          >
            ต้องปรับปรุง Yellow ({topics.filter((t) => t.answer === 'Yellow').length})
          </button>
          <button
            onClick={() => setFilter('Saved')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filter === 'Saved'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-emerald-50 text-[#006837] border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            บันทึกแล้ว ({topics.filter((t) => t.actionPlanSaved || !!t.actionPlan).length})
          </button>
        </div>

        {/* List of Action Plan Topics */}
        <div className="space-y-3">
          {filteredTopics.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-sm">
              ไม่พบรายการประเมินที่ต้องทำ Action Plan
            </div>
          ) : (
            filteredTopics.map((item) => {
              const isRed = item.answer === 'Red';
              const hasPlan = item.actionPlanSaved || !!item.actionPlan;
              const plan = item.actionPlan;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-400">
                        {item.area} • {item.topic}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5 leading-snug">
                        {item.question}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-extrabold ml-2 border ${
                        isRed
                          ? 'bg-red-50 text-[#D32F2F] border-red-200'
                          : 'bg-amber-50 text-[#D97706] border-amber-200'
                      }`}
                    >
                      {isRed ? 'Red' : 'Yellow'}
                    </span>
                  </div>

                  {/* If action plan exists */}
                  {hasPlan && plan ? (
                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5 text-xs text-slate-700">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#006837] flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>บันทึกแล้ว: {plan.status || 'In Progress'}</span>
                        </span>
                        <span className="text-slate-400 font-medium">
                          กำหนดเสร็จ: {plan.dueDate || '-'}
                        </span>
                      </div>
                      <p className="font-medium line-clamp-2 text-slate-600">
                        <span className="font-bold">สาเหตุ:</span> {plan.reason}
                      </p>
                      <p className="font-medium text-slate-600">
                        <span className="font-bold">ผู้รับผิดชอบ:</span> {plan.assignee}
                      </p>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 font-medium flex items-center space-x-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      <span>ยังไม่ได้จัดทำ Action Plan</span>
                    </div>
                  )}

                  {/* Button to Fill Action Plan */}
                  <button
                    onClick={() => onSelectTopic(item)}
                    className="w-full py-2.5 bg-emerald-50 hover:bg-[#006837] text-[#006837] hover:text-white border border-emerald-200 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-1.5 transition-all group"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{hasPlan ? 'แก้ไข Action Plan' : 'กรอก Action Plan'}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};
