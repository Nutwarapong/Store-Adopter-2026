import React, { useState } from 'react';
import { TopicEvaluation, ActionPlanItem } from '../types';
import { ArrowLeft, User, ZoomIn, Camera, Save, CheckCircle, Calendar, Upload, Trash2, X, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';

interface ActionPlanViewProps {
  storeCode: string;
  topic: TopicEvaluation;
  onBack: () => void;
  onSave: (plan: Partial<ActionPlanItem>) => void;
}

function fixImageUrl(url: string): string {
  if (!url) return '';
  let u = String(url).trim();
  // Fix missing 0x81 control byte in Thai filename exports (e.g. 'à¸à¸£à¸°' -> 'à¸\x81à¸£à¸°')
  u = u.replace(/à¸à¸£à¸°/g, 'à¸\x81à¸£à¸°');
  u = u.replace(/à¸(à¸|à¹|[a-zA-Z0-9])/g, 'à¸\x81$1');
  try {
    return encodeURI(u);
  } catch (e) {
    return u;
  }
}

function parseImageUrls(raw: string | string[] | undefined | null): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.flatMap((r) => parseImageUrls(r));
  if (typeof raw !== 'string') return [];
  return raw
    .split(/[\n|,\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:image'))
    .map((s) => fixImageUrl(s));
}

export const ActionPlanView: React.FC<ActionPlanViewProps> = ({
  storeCode,
  topic,
  onBack,
  onSave,
}) => {
  const existingPlan = topic.actionPlan;

  const [reason, setReason] = useState(existingPlan?.reason || '');
  const [assignee, setAssignee] = useState(existingPlan?.assignee || 'Store');
  const [actionSteps, setActionSteps] = useState(existingPlan?.actionPlan || '');
  const [status, setStatus] = useState<ActionPlanItem['status']>(existingPlan?.status || 'In Progress');
  const [dueDate, setDueDate] = useState(
    existingPlan?.dueDate || new Date().toISOString().split('T')[0]
  );
  const [evidenceImages, setEvidenceImages] = useState<string[]>(existingPlan?.evidenceFiles || []);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);

  // Evidence photos for issue
  const rawIssuePhotos = topic.images && topic.images.length > 0
    ? topic.images
    : parseImageUrls(topic.image);

  const issuePhotos = rawIssuePhotos;
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const currentPhotoUrl = issuePhotos[activePhotoIndex] || issuePhotos[0] || '';
  const isCurrentPhotoBroken = !currentPhotoUrl || !!failedImages[currentPhotoUrl];

  const handlePrevPhoto = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (issuePhotos.length === 0) return;
    setActivePhotoIndex((prev) => (prev === 0 ? issuePhotos.length - 1 : prev - 1));
  };

  const handleNextPhoto = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (issuePhotos.length === 0) return;
    setActivePhotoIndex((prev) => (prev === issuePhotos.length - 1 ? 0 : prev + 1));
  };

  // Handle mock image upload for evidence
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (evidenceImages.length >= 3) {
      alert('สามารถแนบรูปภาพได้สูงสุด 3 รูป');
      return;
    }

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      if (uploadEvent.target?.result) {
        setEvidenceImages((prev) => [...prev, uploadEvent.target!.result as string].slice(0, 3));
      }
    };
    reader.readAsDataURL(file);
  };

  const removeEvidence = (index: number) => {
    setEvidenceImages((prev) => prev.filter((_, i) => i !== index));
  };

  const isGreen = topic.answer === 'Green';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGreen) return;

    const planPayload: Partial<ActionPlanItem> = {
      storeCode,
      topicId: topic.id,
      topicTitle: topic.question,
      area: topic.area,
      reason,
      assignee,
      actionPlan: actionSteps,
      status,
      dueDate,
      evidenceFiles: evidenceImages,
    };

    onSave(planPayload);
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#F2F9F4] text-slate-800 pb-12 font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-[#006837] text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-1.5 text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-black tracking-tight">Action Plan</h1>
        </div>

        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white border border-white/30">
          <User className="w-5 h-5" />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto p-4 space-y-5">
        {/* Topic Title Header */}
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
            {topic.topic}: {topic.question}
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {(() => {
              let label = 'Standard';
              let thaiText = 'เป็นไปตามมาตรฐาน';
              let badgeStyle = 'bg-emerald-100 text-[#006837] border-emerald-200';
              let dotStyle = 'bg-[#006837]';

              if (topic.answer === 'Red') {
                label = 'Critical';
                thaiText = 'ไม่เป็นไปตามมาตรฐาน';
                badgeStyle = 'bg-red-100 text-[#D32F2F] border-red-200';
                dotStyle = 'bg-[#D32F2F]';
              } else if (topic.answer === 'Yellow') {
                label = 'to improve';
                thaiText = 'ต้องได้รับการปรับปรุง';
                badgeStyle = 'bg-amber-100 text-[#D97706] border-amber-200';
                dotStyle = 'bg-[#F59E0B]';
              }

              return (
                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-bold border ${badgeStyle}`}>
                  <span className={`w-2 h-2 rounded-full ${dotStyle} animate-pulse`} />
                  <span>{label} ({thaiText})</span>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Comment Box from Sheet Column (e.g. q19_comment) */}
        {topic.comment ? (
          <div className="bg-amber-50/90 border-l-4 border-l-amber-500 border border-amber-200 rounded-2xl p-4 shadow-xs space-y-1.5 animate-fade-in">
            <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
              <span>💬 ข้อสังเกต / รายละเอียดปัญหา ({topic.id.replace(/_(bcm|ab|answer|hyp)$/i, '')}_comment):</span>
            </div>
            <p className="text-slate-800 text-sm font-semibold leading-relaxed whitespace-pre-line">
              {topic.comment}
            </p>
          </div>
        ) : null}

        {/* Success Alert Banner */}
        {isSavedSuccess && (
          <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-lg flex items-center space-x-3 animate-fade-in">
            <CheckCircle className="w-6 h-6 shrink-0 text-amber-300" />
            <div className="text-xs sm:text-sm font-bold">
              บันทึก Action Plan สำเร็จแล้ว! ระบบอัปเดตสถานะเรียบร้อย
            </div>
          </div>
        )}

        {/* Evidence Photo Card */}
        <div className="bg-white rounded-2xl p-4 border border-emerald-200/80 shadow-xs space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-black border border-slate-800 aspect-video flex items-center justify-center group min-h-[220px]">
            {isCurrentPhotoBroken ? (
              <div className="w-full h-full bg-black text-white flex flex-col items-center justify-center p-6 text-center space-y-2 select-none min-h-[220px]">
                <ImageOff className="w-10 h-10 text-slate-400" />
                <span className="text-sm sm:text-base font-extrabold tracking-widest text-white uppercase">NO IMAGE</span>
              </div>
            ) : (
              <>
                <img
                  src={currentPhotoUrl}
                  alt={`หลักฐานจุดที่ต้องแก้ไข ${activePhotoIndex + 1}`}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [currentPhotoUrl]: true }))}
                />

                {/* Counter Badge */}
                {issuePhotos.length > 1 && (
                  <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md border border-white/20">
                    {activePhotoIndex + 1} / {issuePhotos.length}
                  </div>
                )}

                {/* Carousel Arrow Buttons */}
                {issuePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevPhoto}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-xs transition-all shadow-md active:scale-95"
                      aria-label="รูปก่อนหน้า"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={handleNextPhoto}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-xs transition-all shadow-md active:scale-95"
                      aria-label="รูปถัดไป"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Zoom Button */}
                <button
                  type="button"
                  onClick={() => setShowImageModal(true)}
                  className="absolute bottom-3 right-3 bg-white/90 hover:bg-white text-slate-900 px-3 py-1.5 rounded-xl text-xs font-bold shadow-md flex items-center space-x-1.5 transition-all"
                >
                  <ZoomIn className="w-4 h-4 text-[#006837]" />
                  <span className="text-[#006837]">ขยายภาพ</span>
                </button>
              </>
            )}
          </div>

          {/* Thumbnails strip */}
          {issuePhotos.length > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
              {issuePhotos.map((photoUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 bg-black ${
                    activePhotoIndex === idx
                      ? 'border-[#006837] ring-2 ring-emerald-300 scale-105'
                      : 'border-slate-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  {failedImages[photoUrl] ? (
                    <div className="w-full h-full bg-black text-white flex items-center justify-center text-[9px] font-bold">
                      NO IMAGE
                    </div>
                  ) : (
                    <img
                      src={photoUrl}
                      alt={`รูปที่ ${idx + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [photoUrl]: true }))}
                    />
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="text-xs font-bold text-slate-600 text-center">
            หลักฐานจุดที่ต้องแก้ไข {issuePhotos.length > 1 ? `(${issuePhotos.length} รูป)` : ''}
          </div>
        </div>

        {/* Action Plan Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {isGreen && (
            <div className="bg-slate-200/90 border-l-4 border-l-slate-500 border border-slate-300 rounded-2xl p-4 text-slate-700 space-y-1 shadow-xs">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                <span>ข้อนี้เป็นไปตามมาตรฐาน (Standard - Card Green)</span>
              </div>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                ไม่ต้องจัดทำ Action Plan — ฟอร์มถูกตั้งค่าเป็นสีเทาและแสดงผลแบบดูได้อย่างเดียว (View Only) ไม่สามารถกรอกข้อมูลหรือกดบันทึกได้
              </p>
            </div>
          )}

          <fieldset disabled={isGreen} className={isGreen ? "space-y-5 bg-slate-200/40 p-4 sm:p-5 rounded-2xl border border-slate-300 opacity-75" : "space-y-5"}>
            {/* Step 1: Reason */}
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                <span className={`w-6 h-6 rounded-full text-white flex items-center justify-center text-xs ${isGreen ? 'bg-slate-400' : 'bg-[#006837]'}`}>
                  1
                </span>
                <span>ระบุสาเหตุ (Reason)</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={isGreen ? "ไม่จำเป็นต้องระบุสาเหตุ (เป็นไปตามมาตรฐานแล้ว)" : ""}
                className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#006837] placeholder:text-slate-400 shadow-xs disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-300 disabled:cursor-not-allowed"
                required={!isGreen}
                disabled={isGreen}
              />
            </div>

            {/* Step 2: Assignee */}
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                <span className={`w-6 h-6 rounded-full text-white flex items-center justify-center text-xs ${isGreen ? 'bg-slate-400' : 'bg-[#006837]'}`}>
                  2
                </span>
                <span>ผู้รับผิดชอบ (Assign)</span>
              </label>
              <select
                value={assignee}
                disabled={isGreen}
                onChange={(e) => {
                  const val = e.target.value;
                  setAssignee(val);
                  if (val !== 'Store') {
                    setStatus('Sent BUs');
                  }
                }}
                className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#006837] shadow-xs disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-300 disabled:cursor-not-allowed"
              >
                <option value="Store">Store</option>
                <option value="Commercial">Commercial</option>
                <option value="HR">HR</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Marketing">Marketing</option>
                <option value="Property/Town Center">Property/Town Center</option>
                <option value="Supply Chain/DC">Supply Chain/DC</option>
              </select>
            </div>

            {/* Step 3: Action Plan Steps */}
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                <span className={`w-6 h-6 rounded-full text-white flex items-center justify-center text-xs ${isGreen ? 'bg-slate-400' : 'bg-[#006837]'}`}>
                  3
                </span>
                <span>แผนการแก้ไข (Action Plan)</span>
              </label>
              <textarea
                rows={3}
                value={actionSteps}
                onChange={(e) => setActionSteps(e.target.value)}
                placeholder={isGreen ? "ไม่จำเป็นต้องระบุแผนการแก้ไข" : "ระบุขั้นตอนการแก้ไขและป้องกันการเกิดซ้ำ..."}
                className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#006837] placeholder:text-slate-400 shadow-xs disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-300 disabled:cursor-not-allowed"
                required={!isGreen}
                disabled={isGreen}
              />
            </div>

            {/* Step 4: Status & Due Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                  <span className={`w-6 h-6 rounded-full text-white flex items-center justify-center text-xs ${isGreen ? 'bg-slate-400' : 'bg-[#006837]'}`}>
                    4
                  </span>
                  <span>สถานะ (Status)</span>
                </label>
                <select
                  value={status}
                  disabled={isGreen}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#006837] shadow-xs disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-300 disabled:cursor-not-allowed"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                  <option value="No Action">No Action</option>
                  <option value="Sent BUs">Sent BUs</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-900">
                  กำหนดเสร็จ (Due Date)
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={dueDate}
                    disabled={isGreen}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#006837] shadow-xs disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-300 disabled:cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Evidence Upload Area */}
            <div className="space-y-2 pt-2">
              <label className="block text-sm font-bold text-slate-900">
                แนบรูปภาพการแก้ไข (Evidence)
              </label>
              <div className={`bg-white border-2 border-dashed border-emerald-300 rounded-2xl p-5 text-center space-y-3 ${isGreen ? 'bg-slate-100/80 border-slate-300 cursor-not-allowed' : 'hover:bg-emerald-50/50 transition-colors'}`}>
                <div className={`flex justify-center ${isGreen ? 'text-slate-400' : 'text-[#006837]'}`}>
                  <Camera className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-700">
                    แนบรูปภาพการแก้ไข (Evidence)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {isGreen ? "ปิดการแนบรูปภาพสำหรับข้อที่ได้สีเขียว" : "สูงสุด 3 รูป • ไฟล์ JPG, PNG"}
                  </p>
                </div>

                {/* Upload Input */}
                {!isGreen && (
                  <label className="inline-flex items-center space-x-2 bg-emerald-100 hover:bg-emerald-200 text-[#006837] px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>เลือกรูปภาพ</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                )}

                {/* Thumbnails preview */}
                {evidenceImages.length > 0 && (
                  <div className="flex items-center justify-center gap-2 pt-2">
                    {evidenceImages.map((imgUrl, idx) => (
                      <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shadow-xs">
                        <img src={imgUrl} alt={`Evidence ${idx + 1}`} className="w-full h-full object-cover" />
                        {!isGreen && (
                          <button
                            type="button"
                            onClick={() => removeEvidence(idx)}
                            className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 hover:bg-red-600 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </fieldset>

          {/* Save Button */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={isGreen}
              className={`w-full py-4 font-bold text-base sm:text-lg rounded-2xl flex items-center justify-center space-x-2 transition-all ${
                isGreen
                  ? 'bg-slate-300 text-slate-500 border border-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-[#006837] hover:bg-emerald-800 text-white shadow-lg shadow-emerald-900/20 active:scale-[0.99]'
              }`}
            >
              <Save className="w-5 h-5" />
              <span>{isGreen ? 'เป็นไปตามมาตรฐานแล้ว (ดูได้อย่างเดียว)' : 'บันทึก Action Plan'}</span>
            </button>
          </div>
        </form>
      </main>

      {/* Full Image Modal Lightbox */}
      {showImageModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-4xl w-full bg-slate-950 rounded-3xl overflow-hidden shadow-2xl p-3 flex flex-col items-center border border-white/10">
            {/* Top Bar inside Modal */}
            <div className="w-full flex items-center justify-between px-3 py-2 text-white border-b border-white/10 mb-2">
              <span className="text-xs font-bold text-slate-300">
                รูปหลักฐานจุดที่ต้องแก้ไข {issuePhotos.length > 1 ? `(${activePhotoIndex + 1} จาก ${issuePhotos.length})` : ''}
              </span>
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Image Box */}
            <div className="relative w-full flex items-center justify-center min-h-[50vh] max-h-[75vh]">
              {isCurrentPhotoBroken ? (
                <div className="w-full h-64 bg-black text-white flex flex-col items-center justify-center space-y-2 p-6 rounded-2xl border border-slate-800">
                  <ImageOff className="w-12 h-12 text-slate-400" />
                  <span className="text-base sm:text-lg font-extrabold tracking-widest text-white uppercase">NO IMAGE</span>
                </div>
              ) : (
                <>
                  <img
                    src={currentPhotoUrl}
                    alt="ขยายภาพหลักฐาน"
                    className="max-w-full max-h-[75vh] object-contain rounded-2xl"
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [currentPhotoUrl]: true }))}
                  />

                  {issuePhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevPhoto}
                        className="absolute left-2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full backdrop-blur-md transition-all shadow-lg active:scale-95"
                        aria-label="รูปก่อนหน้า"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextPhoto}
                        className="absolute right-2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full backdrop-blur-md transition-all shadow-lg active:scale-95"
                        aria-label="รูปถัดไป"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Modal Thumbnails */}
            {issuePhotos.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-3 overflow-x-auto max-w-full py-1">
                {issuePhotos.map((photoUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all bg-black ${
                      activePhotoIndex === idx ? 'border-emerald-400 scale-105 ring-2 ring-emerald-500/50' : 'border-slate-700 opacity-50 hover:opacity-100'
                    }`}
                  >
                    {failedImages[photoUrl] ? (
                      <div className="w-full h-full bg-black text-white flex items-center justify-center text-[8px] font-bold">
                        NO IMAGE
                      </div>
                    ) : (
                      <img
                        src={photoUrl}
                        alt=""
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [photoUrl]: true }))}
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
