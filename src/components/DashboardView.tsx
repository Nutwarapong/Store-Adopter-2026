import React from 'react';
import { StoreDashboardData, AreaSummary } from '../types';
import { Menu, User, MessageSquareText, ChevronRight, Store as StoreIcon } from 'lucide-react';

interface DashboardViewProps {
  data: StoreDashboardData;
  activeRound: string;
  onSelectRound: (round: string) => void;
  onSelectArea: (areaName: string) => void;
  onOpenMenu: () => void;
  onLogout: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  activeRound,
  onSelectRound,
  onSelectArea,
  onOpenMenu,
  onLogout,
}) => {
  const { store, overallComment, counts, areas, availableRounds } = data;

  // Format single digit counts with leading zero (e.g. 04, 07)
  const formatNum = (num: number) => (num < 10 ? `0${num}` : `${num}`);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-12 font-sans">
      {/* Top Fixed Navigation Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenMenu}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors focus:outline-none"
            aria-label="Open Menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-black text-[#006837] tracking-tight">
                {store.code} {store.nameTh}
              </h1>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              {store.division || 'Bangkok Central'}
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="p-2 text-[#006837] hover:bg-emerald-50 rounded-full transition-colors"
          title="Switch Branch / User Profile"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[#006837] border border-emerald-300">
            <User className="w-5 h-5" />
          </div>
        </button>
      </header>

      {/* Main Container */}
      <main className="max-w-xl mx-auto p-4 space-y-5">
        {/* Filter Tabs (All, Round 1, Round 2) */}
        <div className="bg-slate-200/60 p-1.5 rounded-2xl flex items-center justify-between space-x-1">
          {['All', 'Round 1', 'Round 2'].map((rd) => {
            const rdVal = rd === 'All' ? 'All' : rd.replace('Round ', '');
            const isActive = activeRound === rdVal || (activeRound === '1' && rd === 'Round 1') || (activeRound === '2' && rd === 'Round 2');
            const hasRound2 = Array.isArray(availableRounds) && availableRounds.includes('2');
            const isDisabled = rd === 'Round 2' && !hasRound2;

            return (
              <button
                key={rd}
                onClick={() => !isDisabled && onSelectRound(rdVal)}
                disabled={isDisabled}
                title={isDisabled ? 'ยังไม่มีข้อมูลการประเมินรอบที่ 2' : undefined}
                className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all text-center ${
                  isDisabled
                    ? 'bg-slate-300/40 text-slate-400/80 cursor-not-allowed opacity-50 shadow-none'
                    : isActive
                    ? 'bg-[#006837] text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                {rd}
              </button>
            );
          })}
        </div>

        {/* Comment Overall Card */}
        <div className="bg-slate-100/90 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-2.5 shadow-xs">
          <div className="flex items-center space-x-2 text-[#006837]">
            <MessageSquareText className="w-5 h-5" />
            <span className="text-xs font-bold tracking-wider uppercase">COMMENT OVERALL</span>
          </div>
          <p className="text-sm font-semibold text-slate-700 leading-relaxed">
            {overallComment}
          </p>
        </div>

        {/* Status Count Metric Boxes (Red, Yellow, Green) */}
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            {/* Red Card */}
            <div className="bg-[#D32F2F] text-white rounded-2xl p-4 sm:p-5 text-center shadow-md flex flex-col items-center justify-center space-y-1">
              <span className="text-3xl sm:text-4xl font-black tracking-tight leading-none">
                {formatNum(counts.red)}
              </span>
              <span className="text-xs font-bold text-red-100 uppercase tracking-wide">Red</span>
            </div>

            {/* Yellow Card */}
            <div className="bg-[#F59E0B] text-white rounded-2xl p-4 sm:p-5 text-center shadow-md flex flex-col items-center justify-center space-y-1">
              <span className="text-3xl sm:text-4xl font-black tracking-tight leading-none">
                {formatNum(counts.yellow)}
              </span>
              <span className="text-xs font-bold text-amber-100 uppercase tracking-wide">Yellow</span>
            </div>

            {/* Green Card */}
            <div className="bg-[#006837] text-white rounded-2xl p-4 sm:p-5 text-center shadow-md flex flex-col items-center justify-center space-y-1">
              <span className="text-3xl sm:text-4xl font-black tracking-tight leading-none">
                {formatNum(counts.green)}
              </span>
              <span className="text-xs font-bold text-emerald-100 uppercase tracking-wide">Green</span>
            </div>
          </div>

          {/* 3 Small Status Boxes under RED & YELLOW (Action Plan Status Updates) */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-bold px-1">
              <span className="text-slate-700 tracking-tight">STATUS UPDATES (RED & YELLOW)</span>
              <span className="text-[#006837] font-semibold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Action Plan Tracker
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {/* No Action Box */}
              <div className="bg-amber-500/10 border border-amber-200/80 rounded-xl p-2.5 sm:p-3 text-center flex flex-col items-center justify-center space-y-0.5">
                <span className="text-lg sm:text-xl font-black text-amber-700 leading-none">
                  {formatNum(counts.pending || 0)}
                </span>
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">No Action</span>
              </div>

              {/* In Progress Box */}
              <div className="bg-blue-500/10 border border-blue-200/80 rounded-xl p-2.5 sm:p-3 text-center flex flex-col items-center justify-center space-y-0.5">
                <span className="text-lg sm:text-xl font-black text-blue-700 leading-none">
                  {formatNum(counts.inProgress || 0)}
                </span>
                <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider">In Progress</span>
              </div>

              {/* Done Box */}
              <div className="bg-emerald-500/10 border border-emerald-200/80 rounded-xl p-2.5 sm:p-3 text-center flex flex-col items-center justify-center space-y-0.5">
                <span className="text-lg sm:text-xl font-black text-emerald-700 leading-none">
                  {formatNum(counts.done || 0)}
                </span>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Done</span>
              </div>
            </div>
          </div>
        </div>

        {/* Store Areas Section */}
        <div className="pt-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Store Areas</h2>
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-[#D32F2F]" />
                <span>Red</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                <span>Yellow</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-[#006837]" />
                <span>Green</span>
              </span>
            </div>
          </div>

          {/* Area Cards List */}
          <div className="space-y-3">
            {areas.map((area) => {
              const total = area.total || 1;
              const redPct = (area.red / total) * 100;
              const yellowPct = (area.yellow / total) * 100;
              const greenPct = (area.green / total) * 100;

              return (
                <div
                  key={area.area}
                  onClick={() => onSelectArea(area.area)}
                  className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs hover:shadow-md cursor-pointer transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-[#006837] transition-colors">
                      {area.area}
                    </h3>
                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#006837] group-hover:translate-x-0.5 transition-all" />
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center space-x-3">
                      <span className="text-[#D32F2F] font-mono">{area.red}</span>
                      <span className="text-[#F59E0B] font-mono">{area.yellow}</span>
                      <span className="text-[#006837] font-mono">{area.green}</span>
                    </div>
                    <span className="text-slate-500 font-medium">{area.total} Topics</span>
                  </div>

                  {/* Multi-color Segmented Progress Bar */}
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                    {area.red > 0 && (
                      <div
                        className="bg-[#D32F2F] h-full"
                        style={{ width: `${redPct}%` }}
                        title={`Red: ${area.red}`}
                      />
                    )}
                    {area.yellow > 0 && (
                      <div
                        className="bg-[#F59E0B] h-full"
                        style={{ width: `${yellowPct}%` }}
                        title={`Yellow: ${area.yellow}`}
                      />
                    )}
                    {area.green > 0 && (
                      <div
                        className="bg-[#006837] h-full"
                        style={{ width: `${greenPct}%` }}
                        title={`Green: ${area.green}`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
