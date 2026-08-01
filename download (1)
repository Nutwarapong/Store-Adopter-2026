import React from 'react';
import { Store } from '../types';
import { X, LayoutDashboard, ListFilter, ClipboardList, LogOut, Building2 } from 'lucide-react';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  store: Store | null;
  onNavigate: (view: 'dashboard' | 'topics' | 'action-plans-overview') => void;
  onLogout: () => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  onClose,
  store,
  onNavigate,
  onLogout,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Box */}
      <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 border-r border-slate-100">
        {/* Drawer Header */}
        <div className="p-5 bg-gradient-to-r from-[#006837] to-emerald-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center font-black text-xl border border-white/20">
              BJC
            </div>
            <div>
              <h2 className="font-extrabold text-base tracking-tight">
                Executive Store Adopter
              </h2>
              <p className="text-[11px] text-emerald-100">
                ระบบจัดการผลการประเมินสาขา
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Store Active Context */}
        {store && (
          <div className="p-4 bg-emerald-50/80 border-b border-emerald-100 flex items-center space-x-3">
            <div className="p-2.5 bg-white rounded-xl text-[#006837] border border-emerald-200">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500">สาขาปัจจุบัน</div>
              <div className="text-sm font-black text-slate-900 leading-tight">
                {store.code} {store.nameTh}
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                {store.format} • {store.division}
              </div>
            </div>
          </div>
        )}

        {/* Menu Items */}
        <div className="p-4 space-y-1.5 flex-1 overflow-y-auto">
          <button
            onClick={() => {
              onNavigate('dashboard');
              onClose();
            }}
            className="w-full p-3 rounded-2xl hover:bg-emerald-50 text-slate-700 hover:text-[#006837] font-bold text-sm flex items-center space-x-3 transition-colors text-left"
          >
            <LayoutDashboard className="w-5 h-5 text-[#006837]" />
            <span>Store Dashboard (หน้าแรก)</span>
          </button>

          <button
            onClick={() => {
              onNavigate('topics');
              onClose();
            }}
            className="w-full p-3 rounded-2xl hover:bg-emerald-50 text-slate-700 hover:text-[#006837] font-bold text-sm flex items-center space-x-3 transition-colors text-left"
          >
            <ListFilter className="w-5 h-5 text-[#006837]" />
            <span>Topic by Area (รายการประเมิน)</span>
          </button>

          <button
            onClick={() => {
              onNavigate('action-plans-overview');
              onClose();
            }}
            className="w-full p-3 rounded-2xl hover:bg-emerald-50 text-slate-700 hover:text-[#006837] font-bold text-sm flex items-center space-x-3 transition-colors text-left"
          >
            <ClipboardList className="w-5 h-5 text-[#006837]" />
            <span>Action Plan Form (ฟอร์ม Action Plan)</span>
          </button>
        </div>

        {/* Drawer Footer / Logout */}
        <div className="p-4 border-t border-slate-100 bg-slate-50">
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full p-3 bg-red-50 hover:bg-red-100 text-[#D32F2F] rounded-2xl font-bold text-sm flex items-center justify-center space-x-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>สลับสาขา / ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </div>
  );
};
