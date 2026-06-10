import React, { useState, useEffect } from 'react';
import { Plane, Calendar, ArrowRight, User, Clock, Check, AlertCircle, RefreshCw, Smartphone, X, ChevronRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { FlightInfo, AlternativeFlight } from '../types';

interface RebookingViewProps {
  flight: FlightInfo;
  alternatives: AlternativeFlight[];
  onConfirmRebooking: (selectedFlight: AlternativeFlight) => void;
  onCancel: () => void;
  onRedirectToRefund: () => void;
  onRedirectToWaitlist: () => void;
  onBackToHome: () => void;
  onAddCancellationAction: (flightNo: string, requestedAt: string, status: string) => void;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

type RebookViewState = 'SELECT' | 'PROCESSING' | 'COMPLETED' | 'CANCEL_CONFIRM' | 'CANCEL_PROCESSING' | 'CANCEL_COMPLETED';

export const RebookingView: React.FC<RebookingViewProps> = ({ 
  flight, 
  alternatives, 
  onConfirmRebooking, 
  onCancel,
  onRedirectToRefund,
  onRedirectToWaitlist,
  onBackToHome,
  onAddCancellationAction,
  showToast
}) => {
  const [viewState, setViewState] = useState<RebookViewState>('SELECT');
  const [selectedAlt, setSelectedAlt] = useState<AlternativeFlight | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  // Reason Selection for cancellation
  const [selectedReason, setSelectedReason] = useState<string>('더 빠른 항공편을 다시 선택하고 싶어요');
  const [customReason, setCustomReason] = useState<string>('');

  // Processing simulation states
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [cancelStep, setCancelStep] = useState<number>(0);

  const stepsList = [
    { title: '예약 요청 접수 완료', desc: '고객님의 예약변경 요청이 무중단 접수되었습니다.' },
    { title: '좌석 확인 중', desc: '대체 항공편의 남은 실시간 좌석을 대조하고 있습니다.' },
    { title: '중복 예약 여부 확인 중', desc: '기존 스케줄과의 충돌 및 중복 처리 여부를 검증하고 있습니다.' },
    { title: '대체편 예약 확정 중', desc: '항공사 마스터 시스템의 데이터베이스 배정을 마칩니다.' },
    { title: '예약 완료', desc: '새로운 대체 항공권 발급을 성공적으로 마쳤습니다.' },
    { title: '예약 완료 알림 발송', desc: '등록하신 연락처로 보낸 알림톡/문자 영수증 세부사항을 받으세요.' }
  ];

  const cancelStepsList = [
    { title: '취소 요청 접수 완료', desc: '대체 항공편 예약 취소 요청이 무중단 접수되었습니다.' },
    { title: '예약 정보 확인 중', desc: '대체편 실시간 예약 및 발권 내역을 확인하고 있습니다.' },
    { title: '대체편 좌석 해제 중', desc: '확보되었던 대체편의 좌석 배정을 안전하게 반환하고 있습니다.' },
    { title: '예약 취소 확정 중', desc: '항공사 메인 시스템의 예약을 취소 확정 처리 중입니다.' },
    { title: '취소 완료', desc: '대체편 예약 취소가 성공적으로 확정되었습니다.' },
    { title: '취소 완료 알림 발송', desc: '등록하신 연락처로 예약 취소 증빙 영수증을 즉각 발송합니다.' }
  ];

  // Booking Progress Timeline
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (viewState === 'PROCESSING' && currentStep < stepsList.length) {
      timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 900);
    } else if (viewState === 'PROCESSING' && currentStep === stepsList.length) {
      timer = setTimeout(() => {
        setViewState('COMPLETED');
      }, 600);
    }
    return () => clearTimeout(timer);
  }, [viewState, currentStep]);

  // Cancellation Progress Timeline
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (viewState === 'CANCEL_PROCESSING' && cancelStep < cancelStepsList.length) {
      timer = setTimeout(() => {
        setCancelStep(prev => prev + 1);
      }, 900);
    } else if (viewState === 'CANCEL_PROCESSING' && cancelStep === cancelStepsList.length) {
      timer = setTimeout(() => {
        if (selectedAlt) {
          // Add cancellation log to parent Action Tracker
          onAddCancellationAction(selectedAlt.flightNo, new Date().toLocaleString('ko-KR'), 'CANCELLED');
        }
        showToast('대체편 예약이 취소되었습니다.', 'success');
        setViewState('CANCEL_COMPLETED');
      }, 600);
    }
    return () => clearTimeout(timer);
  }, [viewState, cancelStep, selectedAlt]);

  const handleOpenConfirm = (alt: AlternativeFlight) => {
    setSelectedAlt(alt);
    setShowConfirmModal(true);
  };

  const handleStartProcess = () => {
    setShowConfirmModal(false);
    setViewState('PROCESSING');
    setCurrentStep(0);
  };

  const handleConfirmCancelSubmission = () => {
    showToast('대체편 예약 취소 요청이 접수되었습니다.', 'info');
    setViewState('CANCEL_PROCESSING');
    setCancelStep(0);
  };

  // 1. SELECT ALTERNATIVE VIEW
  if (viewState === 'SELECT') {
    return (
      <div className="w-full max-w-4xl mx-auto font-sans animate-fade-in" id="rebooking-selection-view">
        {/* Overview header */}
        <div className="text-center md:text-left mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold font-display text-slate-805 tracking-tight">대체편 선택</h2>
            <p className="text-slate-500 text-sm md:text-base mt-1.5 font-medium">
              <span className="text-blue-600 font-bold">{flight.routeFrom}</span>에서 <span className="text-blue-600 font-bold">{flight.routeTo}</span>로 향하는 대체편을 선택해 주세요.
            </p>
          </div>
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-slate-505 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all self-center md:self-auto cursor-pointer border border-slate-205"
          >
            취소하고 돌아가기
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {alternatives.map((alt) => (
            <div 
              key={alt.flightNo}
              className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-blue-600 hover:shadow-md transition-all relative overflow-hidden group shadow-sm bg-gradient-to-br from-white to-slate-50/20"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                {/* Airline branding and flight code */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0 font-bold group-hover:bg-blue-50 transition-colors">
                    <Plane className="w-6 h-6 rotate-45 text-blue-600" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">항공편명</span>
                    <h4 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5 focus:outline-none">
                      {alt.flightNo}
                      <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        잔여 {alt.remainingSeats}석
                      </span>
                    </h4>
                  </div>
                </div>

                {/* Departure / Arrival schedule */}
                <div className="grid grid-cols-2 gap-4 md:border-l md:border-slate-150 md:pl-6">
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">출발</span>
                    <span className="text-lg font-extrabold text-slate-700">{alt.departureTime}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">도착</span>
                    <span className="text-lg font-extrabold text-slate-700">{alt.arrivalTime}</span>
                  </div>
                </div>
              </div>

              {/* Delayed detail status or buttons */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between md:justify-end gap-4 border-t border-dashed border-slate-100 pt-4 md:border-t-0 md:pt-0">
                <div className="text-left md:text-right md:mr-4">
                  <span className="text-xs text-rose-500 font-bold block">예상 변경 시간</span>
                  <p className="text-sm font-semibold text-rose-600">{alt.delayHours}</p>
                </div>

                <button
                  onClick={() => handleOpenConfirm(alt)}
                  className="w-full sm:w-auto px-5 h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl cursor-pointer transition-colors shadow-sm flex items-center justify-center gap-1.5 shrink-0"
                  id={`btn-select-${alt.flightNo}`}
                >
                  이 항공편으로 변경
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Confirmation Modal layout */}
        {showConfirmModal && selectedAlt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 transform scale-100 transition-all text-[#191c1e]">
              <h3 className="text-xl font-extrabold text-slate-808 mb-2 tracking-tight">
                대체편 예약을 진행할까요?
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">
                아래 정보가 정확한지 확인해 주십시오. 대체편 예약 시 기존 항공편 스케줄은 자동으로 즉시 해류 처리됩니다.
              </p>

              {/* Compared Schedules Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3.5 mb-6 text-sm text-slate-700">
                <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100 shadow-xs">
                  <span className="text-xs font-bold text-slate-400">기존 항공편</span>
                  <span className="font-semibold text-slate-400 line-through">
                    {flight.flightNo} ({flight.originalDeparture})
                  </span>
                </div>
                
                <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-blue-200 shadow-xs ring-2 ring-blue-100">
                  <span className="text-xs font-bold text-blue-650">변경 대체편</span>
                  <span className="font-bold text-blue-600">
                    {selectedAlt.flightNo} ({selectedAlt.departureTime})
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-2 flex justify-between text-xs text-slate-400 font-medium">
                  <span>예상 변경 도착시간</span>
                  <span>{selectedAlt.arrivalTime}</span>
                </div>
              </div>

              {/* Actions for Modal */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="h-12 border border-slate-300 hover:bg-slate-50 text-slate-500 font-semibold text-sm rounded-xl cursor-pointer transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handleStartProcess}
                  className="h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl cursor-pointer transition-colors shadow-md animate-pulse"
                >
                  예약 요청하기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. PROCESSING REBOOKING ANIMATION
  if (viewState === 'PROCESSING') {
    return (
      <div className="w-full max-w-2xl mx-auto font-sans text-center px-4 animate-fade-in" id="processing-progress-view">
        <div className="mb-10 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-50 text-blue-600 mb-6 animate-pulse border border-blue-100">
            <RefreshCw className="w-10 h-10 animate-spin" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-805 tracking-tight mb-2">
            대체편 예약 처리 중
          </h2>
          <p className="text-sm md:text-base text-slate-500 max-w-md mx-auto">
            중복 예약 예방 및 안전한 좌석 배정을 진행 중입니다. 잠시만 기다려 주세요.
          </p>
        </div>

        {/* Live Step Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-left mb-6 max-w-lg mx-auto">
          <h3 className="text-base font-bold text-slate-800 mb-6 pb-2 border-b border-slate-150 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-600 rounded-full animate-ping" />
            진행 단계
          </h3>
          
          <div className="relative flex flex-col gap-6 pl-2">
            <div className="absolute left-6 top-5 bottom-5 w-0.5 bg-slate-100 z-0" />
            
            {stepsList.map((step, idx) => {
              const isPast = idx < currentStep;
              const isActive = idx === currentStep;

              let iconBg = 'bg-slate-100 text-slate-450';
              let titleColor = 'text-slate-400';
              let descColor = 'text-slate-400/80';

              if (isPast) {
                iconBg = 'bg-emerald-500 text-white';
                titleColor = 'text-slate-720 font-semibold';
                descColor = 'text-slate-500';
              } else if (isActive) {
                iconBg = 'bg-blue-600 text-white ring-4 ring-blue-100';
                titleColor = 'text-blue-900 font-extrabold';
                descColor = 'text-slate-600 font-medium';
              }

              return (
                <div key={idx} className="flex gap-4 relative z-10 items-start">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${iconBg}`}>
                    {isPast ? <Check className="w-4 h-4" /> : idx + 1}
                  </div>
                  <div className="flex-grow pt-0.5">
                    <h4 className={`text-sm ${titleColor}`}>{step.title}</h4>
                    {isActive && <p className={`text-xs mt-0.5 ${descColor}`}>{step.desc}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 3. BOOKING COMPLETED SCREEN (with Cancellation trigger)
  if (viewState === 'COMPLETED' && selectedAlt) {
    return (
      <div className="w-full max-w-2xl mx-auto font-sans animate-fade-in" id="rebooking-completed-view">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
          {/* Top Banner Accent */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-emerald-500" />
          
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 border border-emerald-100 mb-6 mt-2">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-805 tracking-tight">대체편 예약 완료</h2>
          <p className="text-slate-500 text-sm md:text-base mt-2 max-w-md mx-auto">
            변경 요청하신 대체편 예약이 무사히 승인 처리되었습니다. 실시간 확인 정보가 영수처리 되었습니다.
          </p>

          {/* Reserved Details Card */}
          <div className="w-full bg-slate-50 rounded-2xl border border-slate-200 p-5 md:p-6 text-left my-8 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-700 pb-2 border-b border-slate-200/80 flex justify-between items-center">
              <span>티켓 상태 및 세부 일정</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-805 font-extrabold border border-emerald-200">
                예약 완료
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">구간</span>
                <span className="font-bold text-slate-700">{flight.routeFrom} ✈️ {flight.routeTo}</span>
              </div>
              
              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">선택된 대체 항공편</span>
                <span className="font-extrabold text-blue-600">{selectedAlt.flightNo}</span>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">출발 시간</span>
                <span className="font-bold text-slate-705">{selectedAlt.departureTime}</span>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">도착 시간</span>
                <span className="font-bold text-slate-705">{selectedAlt.arrivalTime}</span>
              </div>

              <div className="col-span-2 pt-3 border-t border-dashed border-slate-200 flex justify-between items-center">
                <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  알림 상태
                </span>
                <span className="text-xs font-bold text-emerald-600">예약 완료 알림 발송 완료</span>
              </div>
            </div>
          </div>

          {/* Prompt warning (UX focused) */}
          <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-100 text-xs text-blue-700 flex gap-2 text-left mb-8 w-full leading-relaxed">
            <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <span>
              변경 완료 알림톡 또는 MMS 영수증을 승객님의 모바일 기기로 즉각 발급해 드렸습니다. 만일 스케줄 변경을 철회하시고 환불 통로 변경이나 대기선 대조 등록으로 전환하고 싶으신 경우 아래의 취소 버튼을 활성화하십시오. (취소 후에도 대체편 재선택이 상시 가능합니다.)
            </span>
          </div>

          {/* Action Button Options mapping */}
          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={() => onConfirmRebooking(selectedAlt)}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl cursor-pointer transition-colors shadow-md flex items-center justify-center gap-2"
              id="btn-alternative-completed-confirm"
            >
              <span>변경 내역 확인</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* SECONDARY CANCELLATION BUTTON */}
            <button
              onClick={() => setViewState('CANCEL_CONFIRM')}
              className="w-full h-12 border border-rose-200 hover:bg-rose-50 text-rose-500 hover:text-rose-600 font-bold text-xs rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 focus:outline-none"
              id="btn-alternative-completed-cancel"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>대체편 예약 취소하기</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. CANCELLATION CONFIRM & REASON SELECT MODAL (Or integrated view)
  if (viewState === 'CANCEL_CONFIRM' && selectedAlt) {
    const reasons = [
      '더 빠른 항공편을 다시 선택하고 싶어요',
      '여행 일정을 취소했어요',
      '환불을 요청하고 싶어요',
      '시간이 맞지 않아요',
      '기타'
    ];

    return (
      <div className="w-full max-w-2xl mx-auto font-sans animate-fade-in" id="rebooking-cancel-confirm-view">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm flex flex-col relative overflow-hidden">
          {/* Accent red outline */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-rose-500" />
          
          <div className="flex items-center gap-3 border-b border-slate-150 pb-4 mb-6">
            <div className="w-10 h-10 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center border border-rose-100">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-805 tracking-tight">대체편 예약을 취소할까요?</h2>
              <p className="text-slate-500 text-xs mt-0.5">
                취소하면 선택한 대체편 예약이 안전하게 해제되며, 기 발급된 대체 티켓은 자동으로 반환됩니다.
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            취소하면 선택한 대체편 예약이 해제됩니다. 이후 다시 대체편을 선택하거나 환불 요청, 대기 등록을 진행할 수 있습니다.
          </p>

          {/* Reserved Schedule representation */}
          <div className="bg-slate-50 border border-slate-205 rounded-xl p-4 flex flex-col gap-3 text-xs text-slate-700 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 font-semibold block mb-0.5">예약번호</span>
                <span className="font-extrabold text-slate-800">{flight.reservationNo}</span>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-0.5">현재 대체편 항공편명</span>
                <span className="font-extrabold text-blue-600">{selectedAlt.flightNo}</span>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-0.5">출발 시간</span>
                <span className="font-bold text-slate-800">{selectedAlt.departureTime}</span>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-0.5">도착 시간</span>
                <span className="font-bold text-slate-800">{selectedAlt.arrivalTime}</span>
              </div>
            </div>
          </div>

          {/* Goal 3: Cancellation Reason Selector */}
          <div className="rounded-xl border border-slate-200 p-5 mb-6 bg-slate-50/40">
            <h4 className="text-sm font-bold text-slate-700 mb-3.5">취소 사유를 선택해 주세요</h4>
            
            <div className="flex flex-col gap-2.5">
              {reasons.map((reason) => (
                <label 
                  key={reason} 
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors bg-white ${
                    selectedReason === reason 
                      ? 'border-blue-600 ring-2 ring-blue-50 text-blue-808' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50/50'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="cancel-reason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>

            {/* 기타 입력창 */}
            {selectedReason === '기타' && (
              <div className="mt-4 animate-fade-in">
                <textarea
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="취소 사유를 입력해 주세요."
                  className="w-full h-24 p-3 border border-slate-200 rounded-xl text-xs focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors leading-relaxed placeholder:text-slate-400"
                />
              </div>
            )}
          </div>

          {/* Action buttons mapping */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setViewState('COMPLETED')}
              className="h-12 border border-slate-300 hover:bg-slate-50 text-slate-500 font-bold text-sm rounded-xl cursor-pointer transition-colors text-center"
            >
              아니요, 유지할게요
            </button>
            <button
              onClick={handleConfirmCancelSubmission}
              className="h-12 bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm rounded-xl cursor-pointer transition-colors shadow-md text-center"
            >
              예약 취소하기
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. CANCELLATION PROCESSING SCREEN
  if (viewState === 'CANCEL_PROCESSING') {
    return (
      <div className="w-full max-w-2xl mx-auto font-sans text-center px-4 animate-fade-in" id="cancel-processing-progress-view">
        <div className="mb-10 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-50 text-rose-600 mb-6 animate-pulse border border-rose-100">
            <RefreshCw className="w-10 h-10 animate-spin" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-805 tracking-tight mb-2 font-display">
            대체편 예약 취소 처리 중
          </h2>
          <p className="text-sm md:text-base text-slate-500 max-w-md mx-auto">
            요청하신 예약을 해제하고 좌석을 반환하고 있습니다. 잠시만 기다려 주세요.
          </p>
        </div>

        {/* Live Step Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-left mb-6 max-w-lg mx-auto">
          <h3 className="text-base font-bold text-slate-800 mb-6 pb-2 border-b border-slate-150 flex items-center gap-2">
            <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />
            진행 단계
          </h3>
          
          <div className="relative flex flex-col gap-6 pl-2">
            <div className="absolute left-6 top-5 bottom-5 w-0.5 bg-slate-100 z-0" />
            
            {cancelStepsList.map((step, idx) => {
              const isPast = idx < cancelStep;
              const isActive = idx === cancelStep;

              let iconBg = 'bg-slate-100 text-slate-450';
              let titleColor = 'text-slate-400';
              let descColor = 'text-slate-400/80';

              if (isPast) {
                iconBg = 'bg-emerald-500 text-white';
                titleColor = 'text-slate-720 font-semibold';
                descColor = 'text-slate-500';
              } else if (isActive) {
                iconBg = 'bg-rose-600 text-white ring-4 ring-rose-100';
                titleColor = 'text-rose-900 font-extrabold';
                descColor = 'text-slate-600 font-medium';
              }

              return (
                <div key={idx} className="flex gap-4 relative z-10 items-start">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${iconBg}`}>
                    {isPast ? <Check className="w-4 h-4" /> : idx + 1}
                  </div>
                  <div className="flex-grow pt-0.5">
                    <h4 className={`text-sm ${titleColor}`}>{step.title}</h4>
                    {isActive && <p className={`text-xs mt-0.5 ${descColor}`}>{step.desc}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 6. CANCELLATION COMPLETED SCREEN
  if (viewState === 'CANCEL_COMPLETED' && selectedAlt) {
    return (
      <div className="w-full max-w-2xl mx-auto font-sans animate-fade-in" id="rebooking-cancel-completed-view">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
          {/* Top Banner Accent */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-rose-500" />
          
          <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center text-rose-550 border border-rose-100 mb-6 mt-2">
            <CheckCircle2 className="w-9 h-9 text-rose-600" />
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-805 tracking-tight font-display">
            대체편 예약 취소 완료
          </h2>
          <p className="text-slate-500 text-sm md:text-base mt-2 max-w-md mx-auto">
            대체편 예약이 취소되었습니다. 취소 완료 알림이 문자 또는 이메일로 발송되었습니다.
          </p>

          {/* Reserved Details Card */}
          <div className="w-full bg-slate-50 rounded-2xl border border-slate-200 p-5 md:p-6 text-left my-8 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-700 pb-2 border-b border-slate-200/80 flex justify-between items-center">
              <span>취소 세부 내역 및 정보</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-extrabold border border-rose-200">
                취소 완료
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">예약번호</span>
                <span className="font-bold text-slate-700">{flight.reservationNo}</span>
              </div>
              
              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">지정 취소 항공편</span>
                <span className="font-extrabold text-slate-700">{selectedAlt.flightNo}</span>
              </div>

              <div className="col-span-2">
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">구간</span>
                <span className="font-bold text-slate-700">{flight.routeFrom} ✈️ {flight.routeTo}</span>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">취소 상태</span>
                <span className="font-extrabold text-[#7e0018]">완료</span>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-0.5">알림 상태</span>
                <span className="font-bold text-rose-600 text-xs">취소 완료 알림 발송 완료</span>
              </div>
            </div>
          </div>

          {/* Guidelines on where to go next */}
          <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-100 text-xs text-blue-700 flex gap-2 text-left mb-8 w-full leading-relaxed">
            <AlertCircle className="w-4 h-4 text-gray-400 shrink-0 mt-0.5 text-blue-500" />
            <div>
              <p className="font-bold">언제나 승객님의 결정을 지지합니다.</p>
              <p className="mt-0.5 text-slate-500 text-slate-500/90">
                취소 후에도 다른 대체편을 다시 선택할 수 있습니다. 환불 요청 또는 대기 등록도 계속해서 진행할 수 있으니 아래의 옵션 중 필요하신 수속을 선택하세요.
              </p>
            </div>
          </div>

          {/* Choice menu (4 options) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <button
              onClick={() => {
                showToast('다른 대체편을 선택할 수 있습니다.', 'info');
                setViewState('SELECT');
                setSelectedAlt(null);
              }}
              className="h-12 bg-blue-600 hover:bg-blue-705 text-white font-extrabold text-xs rounded-xl cursor-pointer transition-colors shadow-sm flex items-center justify-center"
            >
              다른 대체편 선택하기
            </button>
            <button
              onClick={onRedirectToRefund}
              className="h-12 border border-slate-300 hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl cursor-pointer transition-colors flex items-center justify-center"
            >
              환불 요청하기
            </button>
            <button
              onClick={onRedirectToWaitlist}
              className="h-12 border border-slate-300 hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl cursor-pointer transition-colors flex items-center justify-center"
            >
              대기 등록하기
            </button>
            <button
              onClick={onBackToHome}
              className="h-12 bg-slate-100 hover:bg-slate-150 text-slate-800 font-extrabold text-xs rounded-xl cursor-pointer transition-colors flex items-center justify-center"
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
