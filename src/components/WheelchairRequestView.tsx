import React, { useState } from 'react';
import { ArrowLeft, Check, Accessibility, ShieldCheck, Heart, AlertCircle, RefreshCw, Smartphone, CheckCircle2, ChevronRight, User } from 'lucide-react';
import { FlightInfo, UserActionState } from '../types';

interface WheelchairRequestViewProps {
  flight: FlightInfo;
  onConfirmWheelchair: (details: any) => void;
  onCancel: () => void;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  onRedirectToStatusTracker: () => void;
}

type WheelchairViewState = 'FORM' | 'SUBMITTING' | 'COMPLETED';

export const WheelchairRequestView: React.FC<WheelchairRequestViewProps> = ({
  flight,
  onConfirmWheelchair,
  onCancel,
  showToast,
  onRedirectToStatusTracker
}) => {
  const [viewState, setViewState] = useState<WheelchairViewState>('FORM');

  // Input States
  const [phoneNumber, setPhoneNumber] = useState('010-****-' + flight.phoneLast4);
  const [supportTarget, setSupportTarget] = useState<'본인' | '동행 승객' | '가족 / 보호자'>('본인');
  const [supportReason, setSupportReason] = useState<string>('휠체어 이용 승객');
  const [customReason, setCustomReason] = useState<string>('');
  
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    '체크인 카운터까지 이동 지원',
    '보안검색대 이동 지원',
    '탑승구까지 이동 지원'
  ]);
  
  const [wheelchairOption, setWheelchairOption] = useState<string>('공항 휠체어가 필요합니다');
  const [hasCompanion, setHasCompanion] = useState<boolean>(false);
  
  // Companion Fields
  const [companionName, setCompanionName] = useState<string>('');
  const [companionPhone, setCompanionPhone] = useState<string>('');
  
  // Custom memo details
  const [additionalRequests, setAdditionalRequests] = useState<string>('');
  const [isAgreed, setIsAgreed] = useState<boolean>(false);

  // Form options lists
  const supportTargets = ['본인', '동행 승객', '가족 / 보호자'] as const;
  const supportReasonsList = ['휠체어 이용 승객', '노약자', '일시적 부상', '장거리 보행 어려움', '기타'];
  const assistanceScopesList = [
    '체크인 카운터까지 이동 지원',
    '보안검색대 이동 지원',
    '탑승구까지 이동 지원',
    '항공기 탑승 지원',
    '도착 후 수하물 수취 구역까지 이동 지원',
    '환승 구간 이동 지원'
  ];
  const wheelchairOptionsList = [
    '공항 휠체어가 필요합니다',
    '개인 휠체어를 이용합니다',
    '직원의 보행 보조만 필요합니다'
  ];

  const handleScopeToggle = (scope: string) => {
    setSelectedScopes(prev => 
      prev.includes(scope) 
        ? prev.filter(s => s !== scope) 
        : [...prev, scope]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAgreed) return;

    setViewState('SUBMITTING');

    // Simulate database write delay
    setTimeout(() => {
      const finalReason = supportReason === '기타' ? customReason : supportReason;
      const requestDetails = {
        passengerName: flight.passengerName,
        flightNo: flight.flightNo,
        routeFrom: flight.routeFrom,
        routeTo: flight.routeTo,
        originalDeparture: flight.originalDeparture,
        newDeparture: flight.newDeparture,
        phoneNumber,
        supportTarget,
        supportReason: finalReason,
        assistanceScopes: selectedScopes,
        wheelchairOption,
        hasCompanion,
        companionName: hasCompanion ? companionName : undefined,
        companionPhone: hasCompanion ? companionPhone : undefined,
        additionalRequests: additionalRequests.trim() || undefined
      };

      onConfirmWheelchair(requestDetails);
      showToast('휠체어 이동 지원 신청이 정상 접수되었습니다.', 'success');
      setViewState('COMPLETED');
    }, 1200);
  };

  // 1. INPUT FORM VIEW STATE
  if (viewState === 'FORM') {
    return (
      <div className="w-full max-w-2xl mx-auto font-sans text-slate-800 animate-fade-in" id="wheelchair-form-view">
        {/* Title */}
        <div className="text-center md:text-left mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase inline-block mb-1.5 font-sans tracking-wide">
              공항 서비스 편의 지원
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold font-display text-slate-800 tracking-tight">휠체어 지원 신청</h2>
            <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
              공항 내 이동이 불편하신 승객을 위해 체크인부터 탑승까지 필요한 이동 지원을 요청할 수 있습니다.
            </p>
          </div>
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all self-center md:self-auto cursor-pointer flex items-center gap-1.5 shrink-0 border border-slate-200 bg-white shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            돌아가기
          </button>
        </div>

        {/* Info Alerts banner (UX copy requirement) */}
        <div className="bg-blue-50/50 border border-blue-150 rounded-2xl p-4 md:p-5 flex gap-3 text-xs md:text-sm text-blue-700 leading-relaxed mb-6">
          <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold mb-0.5">이동 지원 안내</p>
            <p className="text-slate-600 text-xs">
              신청 내용은 항공사 직원에게 전달되며, 공항 상황에 따라 지원 방식이 조정될 수 있습니다. 휠체어 전담 지원 직원이 체크인 수속 시에 도움을 다하고 전 구간 안전 탑승을 인솔합니다.
            </p>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-6">
          {/* Section A: Basic Flight Info Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 pb-3 border-b border-slate-100 mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-4 bg-blue-600 rounded-full" />
              기본 정보 (자동 연계)
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-xs md:text-sm">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                <span className="text-[10px] font-bold text-slate-400 block mb-0.5">예약번호</span>
                <span className="font-extrabold text-slate-800">{flight.reservationNo}</span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                <span className="text-[10px] font-bold text-slate-400 block mb-0.5">승객명</span>
                <span className="font-bold text-slate-800">{flight.passengerName}님</span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                <span className="text-[10px] font-bold text-slate-400 block mb-0.5">항공편명</span>
                <span className="font-extrabold text-blue-600">{flight.flightNo}</span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                <span className="text-[10px] font-bold text-slate-400 block mb-0.5">운항 정보</span>
                <span className="font-bold text-slate-800">{flight.routeFrom} ✈️ {flight.routeTo}</span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150 col-span-2">
                <span className="text-[10px] font-bold text-slate-400 block mb-0.5">출발 시간</span>
                <span className="font-semibold text-slate-805">
                  기존 {flight.originalDeparture} {flight.newDeparture ? `→ 변경 예정 ${flight.newDeparture}` : ''}
                </span>
              </div>

              {/* Editable Mobile contact number input */}
              <div className="col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  연락 가능한 휴대폰 번호 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="예: 010-1234-5678"
                  className="w-full h-12 px-4 rounded-xl border border-slate-205 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors text-sm"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  현장 인솔 도중 긴급 상황 시에 카운터 직원이 직접 수신할 필수 정보입니다.
                </span>
              </div>
            </div>
          </div>

          {/* Section B: Support Target Selection */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 pb-3 border-b border-slate-100 mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-4 bg-blue-600 rounded-full" />
              지원 대상 승객 유대 <span className="text-rose-500">*</span>
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {supportTargets.map((target) => {
                const isSelected = supportTarget === target;
                return (
                  <button
                    key={target}
                    type="button"
                    onClick={() => setSupportTarget(target)}
                    className={`p-3 text-xs md:text-sm font-semibold rounded-xl border transition-all cursor-pointer text-center ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 text-blue-810 ring-2 ring-blue-100'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    {target}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section C: Support Reasons */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 pb-3 border-b border-slate-100 mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-4 bg-blue-600 rounded-full" />
              이동 도움이 필요한 사유 <span className="text-rose-500">*</span>
            </h3>

            <div className="flex flex-col gap-2">
              {supportReasonsList.map((reason) => {
                const isSelected = supportReason === reason;
                return (
                  <label
                    key={reason}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors bg-white ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-50 text-blue-808'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="support-reason"
                      value={reason}
                      checked={isSelected}
                      onChange={() => setSupportReason(reason)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-slate-300"
                    />
                    <span>{reason}</span>
                  </label>
                );
              })}
            </div>

            {/* If "기타" chosen, show a descriptive textarea */}
            {supportReason === '기타' && (
              <div className="mt-3.5 animate-fade-in col-span-2">
                <label className="text-[11px] font-bold text-slate-500 block mb-1">상세 사유 필수 입력 <span className="text-rose-500">*</span></label>
                <textarea
                  required
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="지원이 필요한 사유를 구체적으로 입력해 주세요."
                  className="w-full h-20 p-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none rounded-xl text-xs resize-none transition-colors"
                />
              </div>
            )}
          </div>

          {/* Section D: Scope checklist info */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 pb-1 flex justify-between items-center">
              <span>필요한 이동 및 수속 지원 범위 <span className="text-rose-500">*</span></span>
              <span className="text-[10px] text-slate-400 font-normal">(중복 선택 가능)</span>
            </h3>
            <p className="text-slate-400 text-[11px] mb-4 pb-2 border-b border-slate-100">
              승객님의 여행 동선 중 실제 어떤 범위까지 도우미 배정이 필요하신지 세부 사항을 직접 매핑해 주십시오.
            </p>

            <div className="flex flex-col gap-2.5">
              {assistanceScopesList.map((scope) => {
                const isChecked = selectedScopes.includes(scope);
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => handleScopeToggle(scope)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs font-semibold cursor-pointer text-left transition-all ${
                      isChecked
                        ? 'border-blue-600 bg-blue-50/20 text-blue-808'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50/50 bg-white'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                      isChecked
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}>
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span>{scope}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section E: Wheelchair option selection */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 pb-3 border-b border-slate-100 mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-4 bg-blue-600 rounded-full" />
              휠체어 필요 여부 선택 <span className="text-rose-500">*</span>
            </h3>

            <div className="flex flex-col gap-2.5">
              {wheelchairOptionsList.map((opt) => {
                const isSelected = wheelchairOption === opt;
                return (
                  <label
                    key={opt}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors bg-white ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-50 text-blue-808'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="wheelchair-option"
                      value={opt}
                      checked={isSelected}
                      onChange={() => setWheelchairOption(opt)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-slate-300"
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Section F: Travelling companion */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 pb-3 border-b border-slate-100 mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-4 bg-blue-600 rounded-full" />
              동행자 동승 여부 <span className="text-rose-500">*</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                type="button"
                onClick={() => setHasCompanion(true)}
                className={`p-3.5 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                  hasCompanion === true
                    ? 'border-blue-600 bg-blue-50/50 text-blue-810 ring-2 ring-blue-100'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                }`}
              >
                동행자 있음
              </button>
              
              <button
                type="button"
                onClick={() => setHasCompanion(false)}
                className={`p-3.5 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                  hasCompanion === false
                    ? 'border-blue-600 bg-blue-50/50 text-blue-810 ring-2 ring-blue-100'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                }`}
              >
                동행자 없음
              </button>
            </div>

            {hasCompanion && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-xl animate-fade-in">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">동행자 이름 <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={companionName}
                    onChange={(e) => setCompanionName(e.target.value)}
                    placeholder="인솔 대조 이름"
                    className="w-full h-11 px-3 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-650"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">동행자 연락처 <span className="text-rose-500">*</span></label>
                  <input
                    type="tel"
                    required
                    value={companionPhone}
                    onChange={(e) => setCompanionPhone(e.target.value)}
                    placeholder="예: 010-9988-1122"
                    className="w-full h-11 px-3 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-650"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section G: Additional request text box */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 pb-3 border-b border-slate-100 mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-4 bg-blue-600 rounded-full" />
              추가 요청사항
            </h3>

            <textarea
              value={additionalRequests}
              onChange={(e) => setAdditionalRequests(e.target.value)}
              placeholder="직원에게 전달할 내용을 입력해 주세요. 예: 오래 걷기 어렵습니다, 계단 이동이 어렵습니다."
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl p-4 text-xs resize-none transition-colors placeholder:text-slate-400 outline-none"
            />
          </div>

          {/* Section H: Compliance and Privacy consent */}
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col gap-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isAgreed}
                onChange={(e) => setIsAgreed(e.target.checked)}
                className="w-4.5 h-4.5 text-blue-600 focus:ring-blue-500 border-slate-300 rounded mt-0.5"
              />
              <span className="text-xs font-bold text-slate-700 leading-relaxed select-none">
                휠체어 지원 신청을 위해 입력한 정보가 항공사 직원에게 전달되는 것에 동의합니다.
              </span>
            </label>
            <div className="border-t border-slate-200/80 pt-2 text-[10px] text-slate-400 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
              <span>입력한 정보는 이동 지원 제공을 위한 목적으로만 사용됩니다.</span>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={!isAgreed}
            className={`w-full h-14 font-bold text-base rounded-xl transition-all shadow-sm mt-3 cursor-pointer flex items-center justify-center gap-2 ${
              isAgreed
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-150'
            }`}
          >
            <Accessibility className="w-5 h-5" />
            <span>휠체어 지원 신청하기</span>
          </button>
        </form>
      </div>
    );
  }

  // 2. SUBMITTING PROCESSING STATE VIEW
  if (viewState === 'SUBMITTING') {
    return (
      <div className="w-full max-w-2xl mx-auto font-sans text-center px-4 py-16 animate-fade-in" id="wheelchair-submitting-view">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-50 text-blue-600 mb-6 animate-pulse border border-blue-100 shadow-sm">
          <RefreshCw className="w-10 h-10 animate-spin" />
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-805 tracking-tight mb-2">
          이동 지원 신청 접수 중
        </h2>
        <p className="text-sm md:text-base text-slate-500 max-w-md mx-auto">
          보내주신 탑승객 편의 정보에 기반하여 안전 인솔 직원 배정 시스템을 수립하고 있습니다. 잠시만 기다려 주세요.
        </p>
      </div>
    );
  }

  // 3. COMPLETED STATE SCREEN (Goal 6 Requirements)
  if (viewState === 'COMPLETED') {
    return (
      <div className="w-full max-w-2xl mx-auto font-sans animate-fade-in" id="wheelchair-completed-view">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
          {/* Top Banner Accent */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-blue-500" />
          
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 border border-blue-100 mb-6 mt-2">
            <CheckCircle2 className="w-9 h-9 text-blue-600" />
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-805 tracking-tight">휠체어 지원 신청 완료</h2>
          <p className="text-slate-500 text-sm md:text-base mt-2 max-w-md mx-auto leading-relaxed">
            휠체어 지원 요청이 접수되었습니다. 항공사 직원이 확인 후 공항에서 이동을 도와드릴 예정입니다.
          </p>

          {/* Reserved Details Card */}
          <div className="w-full bg-slate-50 rounded-2xl border border-slate-200 p-5 md:p-6 text-left my-8 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-700 pb-2 border-b border-slate-200/80 flex justify-between items-center">
              <span>접수 승인 정보</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-extrabold border border-blue-200">
                접수 완료
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-xs md:text-sm">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">예약번호</span>
                <span className="font-extrabold text-slate-700">{flight.reservationNo}</span>
              </div>
              
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">승객명</span>
                <span className="font-bold text-slate-700">{flight.passengerName}님</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">항공편명</span>
                <span className="font-bold text-blue-650">{flight.flightNo}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">출발 및 탑승지</span>
                <span className="font-bold text-slate-720">{flight.routeFrom} 공항</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">출발 시간</span>
                <span className="font-bold font-mono text-slate-700">{flight.originalDeparture}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">휠체어 필요 옵션</span>
                <span className="font-semibold text-slate-700 text-xs">{wheelchairOption}</span>
              </div>

              <div className="col-span-2 border-t border-dashed border-slate-200 pt-3">
                <span className="text-[10px] text-slate-400 block font-semibold mb-1">신청한 이동 지원 범위</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedScopes.map((scope, idx) => (
                    <span key={idx} className="bg-white border border-slate-200 text-slate-705 px-2.5 py-1 rounded-lg text-[10px] font-semibold shadow-xs">
                      {scope}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* User guidelines card context */}
          <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-100 text-xs text-blue-700 flex gap-2 text-left mb-8 w-full leading-relaxed">
            <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <span>
              공항 도착 후 체크인 카운터 또는 항공사 직원에게 휠체어 지원 신청 사실을 말씀해 주세요. 즉시 현장 승무원 및 인솔 도무미가 탑승인계 카트와 지원 휠체어를 대동하여 수속을 처리해 드립니다.
            </span>
          </div>

          {/* Menu Choice Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <button
              onClick={onRedirectToStatusTracker}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl cursor-pointer transition-colors shadow-xs flex items-center justify-center"
              id="btn-completed-go-tracker"
            >
              처리 상태 확인
            </button>
            <button
              onClick={onCancel}
              className="w-full h-12 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-xl cursor-pointer transition-colors flex items-center justify-center"
            >
              홈으로 돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
