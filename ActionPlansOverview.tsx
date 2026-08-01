import React, { useState, useEffect } from 'react';
import { Store } from '../types';
import { Search, Building2, ChevronRight, HelpCircle, AlertCircle, ArrowRight } from 'lucide-react';
import bjcLogo from '../assets/images/bjc_bigc_logo_1785394294914.jpg';

interface LoginViewProps {
  onLogin: (storeCode: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [branchCode, setBranchCode] = useState('11154'); // Default BigC Hangdong
  const [stores, setStores] = useState<Store[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showLookupModal, setShowLookupModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSlideComplete, setIsSlideComplete] = useState(false);
  const [slidePosition, setSlidePosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Fetch available stores list from Authen sheet
  useEffect(() => {
    fetch('/api/stores')
      .then((res) => res.json())
      .then((data) => {
        if (data.stores) {
          setStores(data.stores);
        }
      })
      .catch((err) => console.error('Error fetching stores:', err));
  }, []);

  const handleLoginSubmit = (codeToUse?: string) => {
    const code = (codeToUse || branchCode).trim();
    if (!code) {
      setErrorMsg('กรุณาระบุรหัสสาขา');
      setSlidePosition(0);
      setIsSlideComplete(false);
      return;
    }

    // Check if code exists in Authen sheet Column B
    const isValid = stores.length > 0 ? stores.some((s) => s.code.toLowerCase() === code.toLowerCase()) : true;

    if (!isValid) {
      setErrorMsg('รหัสสาขาไม่ถูกต้อง หากลืมรหัสสาขาหรือพบปัญหากรุณากดลิ้งด้านล่าง');
      setSlidePosition(0);
      setIsSlideComplete(false);
      return;
    }

    setErrorMsg('');
    onLogin(code);
  };

  // Slide button handler
  const handleTouchStart = () => setIsDragging(true);
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging && e.type !== 'mousemove') return;
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const track = document.getElementById('slide-track');
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const pos = Math.max(0, Math.min(clientX - rect.left - 25, rect.width - 50));
    setSlidePosition(pos);
    if (pos >= rect.width - 60) {
      setIsSlideComplete(true);
      setIsDragging(false);
      handleLoginSubmit();
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    if (!isSlideComplete) {
      setSlidePosition(0);
    }
  };

  const filteredStores = stores.filter(
    (s) =>
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nameTh.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.division.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.format.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#e8f5ed] via-[#f2f9f4] to-[#e5f4ea] flex flex-col justify-between items-center p-4 sm:p-6 font-sans text-slate-800"
      onMouseMove={handleTouchMove}
      onMouseUp={handleMouseUp}
    >
      <div className="w-full max-w-md flex flex-col items-center pt-6 space-y-6">
        {/* Top Logos Box */}
        <div className="bg-white/95 backdrop-blur-md px-6 py-3.5 rounded-2xl shadow-lg border border-emerald-100/80 flex items-center justify-center">
          <img
            src={bjcLogo}
            alt="BJC Big C Logo"
            className="h-12 sm:h-14 w-auto object-contain max-w-full"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Title Heading */}
        <div className="text-center space-y-1.5 px-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#006837] tracking-tight">
            Executive Store Adopter
          </h1>
          <p className="text-sm font-medium text-slate-600">
            เข้าสู่ระบบเพื่อดูผลการประเมินและกรอก Action
          </p>
        </div>

        {/* Login Form Card */}
        <div className="w-full bg-white rounded-3xl shadow-xl shadow-emerald-900/5 border border-emerald-100 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold text-slate-900">เข้าสู่ระบบ</h2>
            <p className="text-xs text-slate-500">กรุณาระบุรหัสสาขาเพื่อดำเนินการต่อ</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                รหัสสาขา 5 หลัก
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={branchCode}
                  onChange={(e) => {
                    setBranchCode(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="เช่น 11154"
                  className={`w-full pl-11 pr-4 py-3 bg-slate-50 border rounded-2xl text-slate-900 font-bold text-lg focus:outline-none focus:ring-2 tracking-widest placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 ${
                    errorMsg
                      ? 'border-red-500 ring-2 ring-red-100 text-red-900 bg-red-50/20'
                      : 'border-slate-200 focus:ring-[#006837] focus:border-transparent'
                  }`}
                />
              </div>
            </div>

            {/* Error Message Notice */}
            {errorMsg && (
              <div className="bg-red-50 border border-red-200/90 rounded-2xl p-3.5 text-xs text-red-700 space-y-2 shadow-xs">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex-1 font-semibold leading-relaxed">
                    <span>{errorMsg}</span>
                  </div>
                </div>
                <div className="pt-1.5 border-t border-red-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setShowLookupModal(true);
                    }}
                    className="inline-flex items-center text-xs font-bold text-red-700 hover:text-red-900 underline space-x-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>คลิกที่นี่เพื่อค้นหารหัสสาขา</span>
                  </button>
                </div>
              </div>
            )}

            {/* Slide Bar / Action Login Button */}
            <div className="pt-2">
              <div
                id="slide-track"
                className="relative w-full h-14 bg-[#006837] rounded-2xl p-1 flex items-center cursor-pointer select-none overflow-hidden shadow-md shadow-emerald-800/20 active:bg-emerald-800 transition-colors"
                onClick={() => handleLoginSubmit()}
              >
                <div
                  className="absolute left-1.5 w-11 h-11 bg-white rounded-xl shadow-md flex items-center justify-center text-[#006837] font-bold transition-transform duration-75"
                  style={{ transform: `translateX(${slidePosition}px)` }}
                  onMouseDown={handleTouchStart}
                  onTouchStart={handleTouchStart}
                >
                  <ArrowRight className="w-5 h-5" />
                </div>
                <span className="w-full text-center text-white font-bold text-base pl-8 flex items-center justify-center space-x-2">
                  <span>เข้าสู่ระบบ</span>
                  <ChevronRight className="w-5 h-5 opacity-80" />
                </span>
              </div>
            </div>

            {/* Quick Demo Branch Chips */}
            <div className="pt-1">
              <div className="text-[11px] font-semibold text-slate-500 mb-2">สาขาแนะนำทดสอบ:</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { code: '11154', name: '11154 บิ๊กซีหางดง' },
                  { code: '11227', name: '11227 บิ๊กซีระนอง' },
                  { code: '22220', name: '22220 บิ๊กซีมินิ กระบุรี' },
                ].map((item) => (
                  <button
                    key={item.code}
                    onClick={() => {
                      setBranchCode(item.code);
                      setErrorMsg('');
                      handleLoginSubmit(item.code);
                    }}
                    className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-[#006837] text-xs font-medium rounded-lg border border-emerald-200/80 transition-colors"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              onClick={() => {
                setErrorMsg('');
                setShowLookupModal(true);
              }}
              className="inline-flex items-center text-xs font-semibold text-[#006837] hover:underline space-x-1 py-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>ลืมรหัสสาขาหรือพบปัญหา?</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Notice */}
      <footer className="w-full text-center py-6 space-y-1">
        <p className="text-xs font-medium text-slate-600">
          ระบบจัดการผลการประเมินมาตรฐานสาขา
        </p>
        <p className="text-[10px] text-slate-400 font-mono tracking-wider">
          © 2026 GHR DIVISION
        </p>
      </footer>

      {/* Branch Lookup Modal */}
      {showLookupModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
            <div className="p-5 bg-gradient-to-r from-[#006837] to-emerald-700 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">ค้นหารหัสสาขา BJC / Big C</h3>
                <p className="text-xs text-emerald-100">
                  ฐานข้อมูล Authen ({stores.length.toLocaleString()} สาขา)
                </p>
              </div>
              <button
                onClick={() => setShowLookupModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 bg-slate-50 space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาตามรหัส ชื่อสาขา หรือจังหวัด..."
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#006837]"
                />
              </div>
              <div className="text-[11px] font-medium text-slate-500 text-right">
                พบข้อมูล {filteredStores.length.toLocaleString()} สาขา
              </div>
            </div>

            <div className="p-4 overflow-y-auto flex-1 divide-y divide-slate-100">
              {filteredStores.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-sm">
                  ไม่พบสาขาที่ตรงกับคำค้นหาในชีท Authen
                </div>
              ) : (
                filteredStores.map((s) => (
                  <div
                    key={s.code}
                    onClick={() => {
                      setBranchCode(s.code);
                      setErrorMsg('');
                      setShowLookupModal(false);
                      handleLoginSubmit(s.code);
                    }}
                    className="py-3 px-2 hover:bg-emerald-50 rounded-xl cursor-pointer flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">{s.code}</span>
                        <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 font-medium rounded">
                          {s.format}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-slate-700 mt-0.5">
                        {s.nameTh} ({s.nameEn})
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {s.division} • {s.province}
                      </div>
                    </div>
                    <div className="text-[#006837] font-semibold text-xs flex items-center group-hover:translate-x-1 transition-transform">
                      <span>เลือก</span>
                      <ChevronRight className="w-4 h-4 ml-0.5" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
