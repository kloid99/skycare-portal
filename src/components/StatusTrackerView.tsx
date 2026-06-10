import React, { useState, useEffect } from 'react';
import { Search, ListFilter, AlertCircle, FileText, CheckCircle2, Clock, MapPin, ArrowRight, X, Trash2 } from 'lucide-react';
import { UserActionState } from '../types';
import { mockFlights } from '../mockData';

interface StatusTrackerViewProps {
  userActions: UserActionState[];
  onSearchStatus: (reservationNo: string, phoneLast4: string) => void;
  onUpdateUserActions?: (actions: UserActionState[]) => void;
  onNavigateToAction?: (reservationNo: string, option: 'REBOOK' | 'REFUND' | 'WAITLIST' | 'none') => void;
  showToast?: (message: string, type: 'success' | 'info' | 'error') => void;
  lastSearchInfo?: { resNo: string; phoneLast4: string } | null;
}

const cancellationReasons = [
  '더 빠른 항공편을 다시 선택하고 싶어요',
  '여행 일정을 취소했어요',
  '환불을 요청하고 싶어요',
  '시간이 맞지 않아요',
  '기타'
];

const cancellationSteps = [
  '취소 요청 접수 완료',
  '예약 정보 확인 중',
  '대체편 예약 해제 중',
  '취소 확정 중',
  '취소 완료',
  '취소 완료 알림 발송'
];

export const StatusTrackerView: React.FC<StatusTrackerViewProps> = ({ 
  userActions, 
  onSearchStatus,
  onUpdateUserActions,
  onNavigateToAction,
  showToast,
  lastSearchInfo
}) => {
  const [searchResNo, setSearchResNo] = useState('');
  const [searchPhone, setSearchPhone] = useState('');
  const [searched, setSearched] = useState(false);
  
  // Modal states
  const [selectedCancelAction, setSelectedCancelAction] = useState<UserActionState | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  
  // Delete confirmation modal states
  const [deletingAction, setDeletingAction] = useState<UserActionState | null>(null);

  // Simulation states
  const [simulatingActionId, setSimulatingActionId] = useState<string | null>(null);
  const [simulationStep, setSimulationStep] = useState(1);

  // Status deletability check
  const canDeleteRequest = (status: string) => {
    const deletableStates = [
      'CANCELLED',
      'REFUNDED',
      'WAITLIST_CANCELLED',
      'SUPPORT_COMPLETED',
      'WHEELCHAIR_COMPLETED',
      '취소 완료',
      '환불 완료',
      '대기 등록 취소 완료',
      '도움 요청 완료',
      '휠체어 지원 완료'
    ];
    return deletableStates.includes(status);
  };

  const handleDeleteAction = (actionId: string) => {
    if (onUpdateUserActions) {
      const remaining = userActions.filter(act => act.id !== actionId);
      onUpdateUserActions(remaining);
    }
    setDeletingAction(null);
    if (showToast) {
      showToast('처리 내역이 목록에서 삭제되었습니다.', 'success');
    }
  };

  // Auto-search initially for better UX if they pre-filled fields
  useEffect(() => {
    if (lastSearchInfo) {
      setSearchResNo(lastSearchInfo.resNo);
      setSearchPhone(lastSearchInfo.phoneLast4);
      setSearched(true);
    }
  }, [lastSearchInfo]);

  // Interval timer for step-by-step progress simulation
  useEffect(() => {
    if (!simulatingActionId) return;

    const interval = setInterval(() => {
      setSimulationStep((prev) => {
        if (prev < 6) {
          return prev + 1;
        } else {
          clearInterval(interval);
          return prev;
        }
      });
    }, 1200); // 1.2 seconds per step simulation

    return () => clearInterval(interval);
  }, [simulatingActionId]);

  // Effect to finalize status changes at key simulation stages
  useEffect(() => {
    if (!simulatingActionId) return;

    if (simulationStep === 5) {
      // Change state on step 5 to CANCELLED
      if (onUpdateUserActions) {
        const updated = userActions.map((act) => {
          if (act.id === simulatingActionId) {
            return {
              ...act,
              status: 'CANCELLED',
              type: 'CANCEL_REBOOK' as const,
              details: {
                ...act.details,
                cancelledAt: new Date().toLocaleString('ko-KR'),
                nextSteps: '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.'
              }
            };
          }
          return act;
        });
        onUpdateUserActions(updated);
      }
    }

    if (simulationStep === 6) {
      if (showToast) {
        showToast('대체편 예약이 취소되었습니다.', 'success');
      }
      
      const timer = setTimeout(() => {
        setSimulatingActionId(null);
        setSimulationStep(1);
      }, 1600);
      return () => clearTimeout(timer);
    }
  }, [simulationStep, simulatingActionId]);

  // Real-time Refund status update simulation
  useEffect(() => {
    const refundToProcess = userActions.find(act => 
      act.type === 'REFUND' && 
      (act.status === '환불 요청 접수' || act.status === 'REFUND_REQUESTED' || act.status === 'REFUND_PROCESSING' || act.status === '환불 처리중')
    );

    if (refundToProcess) {
      const timer = setTimeout(() => {
        if (onUpdateUserActions) {
          const updated = userActions.map(act => {
            if (act.id === refundToProcess.id) {
              return {
                ...act,
                status: 'REFUNDED',
                details: {
                  ...act.details,
                  processedAt: new Date().toLocaleString('ko-KR'),
                  nextSteps: '환불은 기존 결제 수단으로 처리되었습니다.'
                }
              };
            }
            return act;
          });
          onUpdateUserActions(updated);
          if (showToast) {
            showToast('환불 요청이 완료되었습니다.', 'success');
          }
        }
      }, 3500); // 3.5 seconds delay for simulation
      return () => clearTimeout(timer);
    }
  }, [userActions]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
  };

  // Compute filtered actions dynamically to prevent double-synced state issues
  const getFilteredActions = (): UserActionState[] => {
    if (!searched) return [];
    
    return userActions.filter(action => {
      const matchRes = action.reservationNo.toUpperCase().trim() === searchResNo.toUpperCase().trim();
      
      const cleanPhone = searchPhone.trim();
      const flight = mockFlights.find(f => f.reservationNo.toUpperCase().trim() === action.reservationNo.toUpperCase().trim());
      const matchPhone = flight ? flight.phoneLast4 === cleanPhone : true;
      
      return matchRes && matchPhone;
    });
  };

  const filteredActions = getFilteredActions();

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'REBOOK':
        return { label: '대체편 예약', badge: 'bg-[#edeef0] text-[#031635] border border-slate-200' };
      case 'CANCEL_REBOOK':
        return { label: '대체편 예약 취소', badge: 'bg-rose-50 text-rose-700 border border-rose-205' };
      case 'REFUND':
        return { label: '환불 요청', badge: 'bg-rose-50 text-rose-700 border border-rose-100' };
      case 'WAITLIST':
        return { label: '대기 등록', badge: 'bg-emerald-50 text-emerald-700 border border-emerald-100' };
      case 'STAFF_HELP':
        return { label: '직원 도움 요청', badge: 'bg-slate-100 text-slate-800 border border-slate-200' };
      case 'WHEELCHAIR':
        return { label: '휠체어 지원 신청', badge: 'bg-blue-50 text-blue-700 border border-blue-100' };
      default:
        return { label: '일반 문의', badge: 'bg-gray-100 text-gray-800' };
    }
  };

  const translateStatus = (status: string) => {
    const map: Record<string, string> = {
      'BOOKED': '예약 완료',
      '대체편 예약 완료': '예약 완료',
      'CANCELLATION_REQUESTED': '취소 처리중',
      'CANCELLED': '취소 완료',
      'CANCELLATION_FAILED': '취소 실패',
      'REFUND_REQUESTED': '환불 요청 접수',
      '환불 요청 접수': '환불 요청 접수',
      'REFUND_PROCESSING': '환불 처리중',
      '환불 처리중': '환불 처리중',
      'REFUNDED': '환불 완료',
      '환불 완료': '환불 완료',
      'WAITLIST_REGISTERED': '대기 등록 완료',
      '대기 등록 완료': '대기 등록 완료',
      'WAITLIST_CANCELLED': '대기 등록 취소 완료',
      '대기 등록 취소 완료': '대기 등록 취소 완료',
      'STAFF_REVIEWING': '직원 확인중',
      '직원 확인 대기중': '직원 확인중',
      'SUPPORT_COMPLETED': '도움 요청 완료',
      '도움 요청 완료': '도움 요청 완료',
      '요청 처리 완료': '도움 요청 완료',
      'WHEELCHAIR_REQUESTED': '휠체어 지원 접수 완료',
      'WHEELCHAIR_COMPLETED': '휠체어 지원 완료',
      'SUPPORT_READY': '지원 준비중',
      '지원 준비중': '지원 준비중',
      '지원 준비 완료': '지원 준비중',
      'COMPLETED': '휠체어 지원 완료'
    };
    return map[status] || status;
  };

  return (
    <div className="w-full max-w-4xl mx-auto font-sans text-slate-800" id="status-tracker-view">
      {/* View Header */}
      <div className="text-center md:text-left mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold font-display text-slate-800 tracking-tight">요청 처리 상태 조회</h2>
        <p className="text-slate-500 text-sm md:text-base mt-2">
          대체편 예약 변경, 환불 수속, 선례 통보, 공항 현장 직원 도움 요청의 실시간 진행 현황을 간편하게 조회할 수 있습니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Left Column: Search Form Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-100">
            <Search className="w-4 h-4 text-slate-400" />
            조회 조건 입력
          </h3>

          <form onSubmit={handleSearch} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="search-res" className="text-xs font-semibold text-slate-500">
                예약번호 (영문/숫자 혼합)
              </label>
              <input
                id="search-res"
                value={searchResNo}
                onChange={(e) => setSearchResNo(e.target.value.toUpperCase())}
                placeholder="예: ABL2026, JEJU1004"
                className="h-11 px-3 rounded-lg border border-slate-200 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors uppercase bg-slate-50/50"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="search-phone" className="text-xs font-semibold text-slate-500">
                연락처 뒷자리 (4자리)
              </label>
              <input
                id="search-phone"
                value={searchPhone}
                maxLength={4}
                onChange={(e) => setSearchPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="예: 2026, 1004"
                className="h-11 px-3 rounded-lg border border-slate-200 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors bg-slate-50/50"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer text-center"
              id="btn-tracker-search"
            >
              조회하기
            </button>
          </form>

          <div className="bg-blue-50/40 p-3.5 rounded-lg text-xs text-slate-500 flex items-start gap-2 leading-relaxed border border-blue-100/60">
            <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>승인 시 부여된 예약 변경번호 및 요청번호를 이용해 상태를 상시로 이어서 볼 수 있습니다.</span>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg text-xs text-slate-500 flex flex-col gap-1 px-4 leading-relaxed mt-1">
            <span className="font-bold text-slate-700">💡 처리 내역 안내</span>
            <p>• 완료된 처리 내역만 목록에서 삭제할 수 있습니다.</p>
            <p>• 진행 중인 요청은 삭제할 수 없습니다.</p>
            <p>• 목록에서 삭제하더라도 이미 완료된 처리 결과는 항공사 시스템에 보관됩니다.</p>
          </div>
        </div>

        {/* Right Column: Status Log Cards */}
        <div className="md:col-span-2 flex flex-col gap-4" id="tracker-results">
          {!searched ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center flex flex-col items-center justify-center shadow-sm">
              <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-4 border border-slate-100">
                <FileText className="w-6 h-6 text-slate-400" />
              </div>
              <h4 className="text-sm font-bold text-slate-705">상단의 입력값에 맞춰 조회를 진행해주십시오.</h4>
              <p className="text-xs text-slate-500 mt-1">예약번호와 연락처를 입력 후 조회하기 버튼을 누르시면 실시간 수속 정보가 송출됩니다.</p>
            </div>
          ) : filteredActions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center flex flex-col items-center justify-center shadow-sm py-12">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-5 border border-slate-100 animate-pulse">
                <AlertCircle className="w-8 h-8 text-slate-400" />
              </div>
              <h4 className="text-lg font-bold text-slate-805">표시할 처리 내역이 없습니다.</h4>
              <p className="text-sm text-slate-500 mt-2 max-w-sm leading-relaxed">예약번호를 다시 조회하거나 새로운 요청을 진행해 주세요.</p>
              
              <button
                type="button"
                onClick={() => {
                  if (onNavigateToAction) {
                    onNavigateToAction('', 'none');
                  }
                }}
                className="mt-6 px-6 h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                예약 조회로 돌아가기
              </button>
            </div>
          ) : (
            filteredActions.map((action) => {
              const typeCfg = getTypeStyle(action.type);
              
              const isAlternative = action.type === 'REBOOK';
              const isCancelRebook = action.type === 'CANCEL_REBOOK';
              const isRefund = action.type === 'REFUND';
              const isWaitlist = action.type === 'WAITLIST';
              const isStaff = action.type === 'STAFF_HELP';
              const isWheelchair = action.type === 'WHEELCHAIR';
              
              const isCurrentlySimulating = simulatingActionId === action.id;
 
              let nextActionPrompt = '';
              if (isCurrentlySimulating) {
                nextActionPrompt = '대체편 예약 취소 단계가 정상 처리되고 있습니다. 잠시만 대기해 주십시오.';
              } else if (isAlternative && (action.status === 'BOOKED' || action.status === '대체편 예약 완료')) {
                nextActionPrompt = '변경 항공편 출발 60분 전까지 공항에 도착해 주세요.';
              } else if (isAlternative && action.status === 'CANCELLATION_REQUESTED') {
                nextActionPrompt = '대체편 예약 취소 처리중입니다.';
              } else if (isCancelRebook || action.status === 'CANCELLED') {
                nextActionPrompt = '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.';
              } else if (isRefund) {
                nextActionPrompt = '환불 처리는 카드사/가맹점 한도 승인 한계에 따라 3 ~ 7일 소요될 수 있습니다.';
              } else if (isWaitlist) {
                nextActionPrompt = '희망 등재 일자 시간 기물 좌석 확보 시 통지 알림에 따라 호출 완료를 보장합니다.';
              } else if (isWheelchair) {
                nextActionPrompt = '공항 도착 후 체크인 카운터에서 직원에게 신청 사실을 말씀해 주세요.';
              } else {
                nextActionPrompt = '지원 센터에서 메일링 또는 기전 번호로 담당자가 배정되어 15분 내외 해피 콜 통화 안내 예정입니다.';
              }
 
              return (
                <div 
                  key={action.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm relative p-5 md:p-6 overflow-hidden flex flex-col justify-between animate-fade-in"
                  id={`action-card-${action.id}`}
                >
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${action.status === 'CANCELLED' ? 'bg-rose-500' : isCurrentlySimulating ? 'bg-amber-500' : 'bg-blue-600'}`} />
                  
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className={`inline-block px-1.5 py-0.5 text-[9px] font-bold rounded-md ${typeCfg.badge} mb-2`}>
                        {isCurrentlySimulating ? '취소 중' : typeCfg.label}
                      </span>
                      <h4 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5 focus:outline-none">
                        {isCurrentlySimulating ? '취소 처리중' : translateStatus(action.status)}
                      </h4>
                    </div>
                    <span className="text-xs font-mono text-slate-400">요청ID: {action.id}</span>
                  </div>
 
                  <div className="bg-slate-50 rounded-xl p-4 gap-3.5 flex flex-col border border-slate-200 text-xs text-slate-705">
                    <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                      <span className="text-slate-400 font-semibold">예약정보</span>
                      <span className="font-extrabold text-slate-800">
                        {action.reservationNo}
                      </span>
                    </div>
 
                    <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                      <span className="text-slate-400 font-semibold">요청 접수 시각</span>
                      <span className="font-medium font-mono text-slate-800">{action.requestedAt}</span>
                    </div>
 
                    {isAlternative && action.details?.flightNo && action.status !== 'CANCELLED' && (
                      <div className="flex flex-col gap-2 pt-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">변경된 항공편</span>
                          <span className="font-bold text-blue-650">
                            {action.details.flightNo}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">구간</span>
                          <span className="font-semibold text-slate-800">
                             {action.details.routeFrom || '김포'} → {action.details.routeTo || '제주'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">출발 시각</span>
                          <span className="font-bold text-blue-650">
                            {action.details.departureTime} 출발 ✈️
                          </span>
                        </div>
                      </div>
                    )}
 
                    {isCancelRebook && action.details?.flightNo && (
                      <div className="flex flex-col gap-2 pt-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">취소된 항공편</span>
                          <span className="font-bold text-slate-650">
                            {action.details.flightNo}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">구간</span>
                          <span className="font-semibold text-slate-800">
                             {action.details.routeFrom || '김포'} → {action.details.routeTo || '제주'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">취소 시각</span>
                          <span className="font-semibold text-slate-800 font-mono">
                            {action.details.cancelledAt || '2026-06-10 15:20'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">알림 상태</span>
                          <span className="font-bold text-emerald-600">
                            취소 완료 알림 발송 완료
                          </span>
                        </div>
                      </div>
                    )}
 
                    {isRefund && (
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-semibold">환불 예정 금액</span>
                        <span className="font-bold text-rose-600">
                          {action.details?.amount?.toLocaleString() || '145,000'}원
                        </span>
                      </div>
                    )}
 
                    {isWheelchair && action.details?.wheelchairOption && (
                      <div className="flex flex-col gap-2 pt-2 border-t border-slate-200 border-dashed text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">휠체어 필요 옵션</span>
                          <span className="font-semibold text-slate-800">
                            {action.details.wheelchairOption}
                          </span>
                        </div>
                        {action.details.assistanceScopes && (
                          <div className="flex flex-col gap-1 mt-1">
                            <span className="text-slate-400 font-semibold">신청 지원 범위</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {action.details.assistanceScopes.map((scope: string, sIdx: number) => (
                                <span key={sIdx} className="bg-white border border-slate-200 text-slate-500 px-2.5 py-1 rounded-lg text-[9px] font-bold">
                                  {scope}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Dynamic Simulation Live Progress Box */}
                  {isCurrentlySimulating && (
                    <div className="mt-4 p-4 rounded-xl border border-blue-100 bg-blue-50/20 animate-fade-in text-xs font-sans">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                        <span className="font-bold text-blue-900">대체편 예약 취소 처리중입니다.</span>
                      </div>
                      
                      <div className="flex flex-col gap-2.5 pl-1.5">
                        {cancellationSteps.map((step, idx) => {
                          const stepNum = idx + 1;
                          const isCompleted = simulationStep > stepNum;
                          const isActive = simulationStep === stepNum;
                          
                          return (
                            <div key={idx} className="flex gap-2.5 items-center">
                              {isCompleted ? (
                                <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-black shrink-0">
                                  ✓
                                </div>
                              ) : isActive ? (
                                <div className="w-4 h-4 rounded-full border-2 border-blue-600 text-blue-600 flex items-center justify-center text-[9px] font-bold animate-spin border-t-transparent shrink-0" />
                              ) : (
                                <div className="w-4 h-4 rounded-full border border-slate-300 text-slate-400 bg-slate-100/50 flex items-center justify-center text-[8px] font-bold shrink-0">
                                  {stepNum}
                                </div>
                              )}
                              <span className={`${isCompleted ? 'text-emerald-700 font-semibold' : isActive ? 'text-blue-600 font-bold animate-pulse' : 'text-slate-400'}`}>
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
 
                  {/* Context Next Instruction Banner */}
                  <div className="mt-4 p-3.5 bg-slate-50 border border-slate-200 text-xs flex gap-2 text-slate-705">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-slate-805">안내 및 권고사항</p>
                      <p className="text-slate-500 mt-1 leading-relaxed">
                        {action.status === 'CANCELLED' ? (
                          <>
                            취소 후에도 다른 대체편을 다시 선택할 수 있습니다. 환불 요청 또는 대기 등록도 계속 진행할 수 있으며, 취소 완료 알림이 문자 또는 이메일로 발송됩니다.
                          </>
                        ) : (
                          nextActionPrompt
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Alternatives Rebooking cancel trigger - BOOKED mode only */}
                  {action.type === 'REBOOK' && (action.status === 'BOOKED' || action.status === '대체편 예약 완료') && !isCurrentlySimulating && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCancelAction(action);
                        setCancelReason('');
                        setCustomReason('');
                      }}
                      className="mt-4 w-full h-11 border border-rose-200 hover:border-rose-300 hover:bg-rose-50/50 text-rose-600 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      id="btn-cancel-rebook"
                    >
                      대체편 예약 취소하기
                    </button>
                  )}

                  {/* Cancel completed actions list - Navigation buttons */}
                  {action.status === 'CANCELLED' && isCancelRebook && (
                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (showToast) showToast('다른 대체편을 선택할 수 있습니다.', 'success');
                            if (onNavigateToAction) onNavigateToAction(action.reservationNo, 'REBOOK');
                          }}
                          className="h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          다른 대체편 선택하기
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (showToast) showToast('환불 요청 화면으로 이동합니다.', 'success');
                            if (onNavigateToAction) onNavigateToAction(action.reservationNo, 'REFUND');
                          }}
                          className="h-11 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          환불 요청하기
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (onNavigateToAction) onNavigateToAction(action.reservationNo, 'WAITLIST');
                          }}
                          className="h-11 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          대기 등록하기
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (onNavigateToAction) onNavigateToAction(action.reservationNo, 'none');
                          }}
                          className="h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          홈으로 돌아가기
                        </button>
                      </div>
                    </div>
                  )}

                  {/* "내역 삭제" button shown only for deletable statuses */}
                  {canDeleteRequest(action.status) && (
                    <button
                      type="button"
                      onClick={() => setDeletingAction(action)}
                      className="mt-4 w-full h-11 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm animate-fade-in"
                      id={`btn-delete-action-${action.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-slate-400" />
                      내역 삭제
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Cancellation Confirmation Modal */}
      {selectedCancelAction && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="cancel-confirm-modal">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button 
              type="button"
              onClick={() => setSelectedCancelAction(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 rounded-lg p-1 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800 pr-8">대체편 예약을 취소할까요?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              취소하면 선택한 대체편 예약이 해제됩니다. 이후 다른 대체편을 다시 선택하거나 환불 요청, 대기 등록을 진행할 수 있습니다.
            </p>

            {/* Selected Flight Summary Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 my-4 flex flex-col gap-2.5 text-xs text-slate-700">
              <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                <span className="text-slate-400 font-semibold">예약번호</span>
                <span className="font-extrabold text-slate-800">{selectedCancelAction.reservationNo}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                <span className="text-slate-400 font-semibold">항공편명</span>
                <span className="font-extrabold text-blue-600">{selectedCancelAction.details?.flightNo || 'ABL2026/LCC912'}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                <span className="text-slate-400 font-semibold">구간</span>
                <span className="font-bold text-slate-850">
                  {selectedCancelAction.details?.routeFrom || '김포'} → {selectedCancelAction.details?.routeTo || '제주'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-semibold">출발 / 도착 시각</span>
                <span className="font-medium text-slate-800 text-right">
                  {selectedCancelAction.details?.departureTime || '18:20'} → {selectedCancelAction.details?.arrivalTime || '19:30'}
                </span>
              </div>
            </div>

            {/* Cancel Reason Selector */}
            <div className="mb-5 flex flex-col gap-2.5">
              <span className="text-xs font-bold text-slate-700 block">취소 사유 선택 <span className="text-rose-500 font-medium">*</span></span>
              <div className="flex flex-col gap-2">
                {cancellationReasons.map((reason, rIdx) => (
                  <label 
                    key={rIdx} 
                    className={`flex items-center gap-2.5 p-3 rounded-xl border transition-all cursor-pointer text-xs ${
                      cancelReason === reason 
                        ? 'border-blue-500 bg-blue-50/20 text-blue-700 font-semibold' 
                        : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancel-reason"
                      value={reason}
                      checked={cancelReason === reason}
                      onChange={() => setCancelReason(reason)}
                      className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500 shrink-0"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>

              {cancelReason === '기타' && (
                <div className="mt-2 text-xs">
                  <textarea
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="취소 사유를 입력해 주세요."
                    rows={2}
                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              )}
            </div>

            {/* Dialog Footer Actions */}
            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCancelAction(null);
                  setCancelReason('');
                  setCustomReason('');
                }}
                className="flex-1 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                아니요, 유지할게요
              </button>
              <button
                type="button"
                disabled={!cancelReason || (cancelReason === '기타' && !customReason.trim())}
                onClick={() => {
                  const finalReason = cancelReason === '기타' ? customReason : cancelReason;
                  
                  // Initialize simulation phase
                  if (onUpdateUserActions) {
                    const nextActions = userActions.map(act => {
                      if (act.id === selectedCancelAction.id) {
                        return {
                          ...act,
                          status: 'CANCELLATION_REQUESTED'
                        };
                      }
                      return act;
                    });
                    onUpdateUserActions(nextActions);
                  }
                  
                  if (showToast) {
                    showToast('대체편 예약 취소 요청이 접수되었습니다.', 'success');
                  }
                  
                  setSimulatingActionId(selectedCancelAction.id);
                  setSimulationStep(1);
                  setSelectedCancelAction(null);
                  setCancelReason('');
                  setCustomReason('');
                }}
                className={`flex-1 h-11 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  (!cancelReason || (cancelReason === '기타' && !customReason.trim()))
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-100'
                    : 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                }`}
                id="btn-confirm-cancel-rebook"
              >
                예약 취소하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deletion Confirmation Modal */}
      {deletingAction && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="delete-confirm-modal">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button 
              type="button"
              onClick={() => setDeletingAction(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 rounded-lg p-1 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800 pr-8">이 내역을 삭제할까요?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed font-sans">
              삭제하면 처리 상태 확인 목록에서 해당 내역이 보이지 않습니다. 이미 완료된 처리 결과는 항공사 시스템에 보관될 수 있습니다.
            </p>

            {/* Selected Action Details Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 my-4 flex flex-col gap-2.5 text-xs text-slate-705 animate-fade-in">
              <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                <span className="text-slate-400 font-semibold">요청 유형</span>
                <span className="font-extrabold text-slate-800">{getTypeStyle(deletingAction.type).label}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                <span className="text-slate-400 font-semibold">항공편명</span>
                <span className="font-extrabold text-slate-800">{deletingAction.details?.flightNo || '-'}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 border-dashed pb-2">
                <span className="text-slate-400 font-semibold">현재 상태</span>
                <span className="font-bold text-slate-800">{translateStatus(deletingAction.status)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-semibold">처리 시각</span>
                <span className="font-medium font-mono text-slate-800">
                  {deletingAction.details?.cancelledAt || deletingAction.details?.processedAt || deletingAction.requestedAt}
                </span>
              </div>
            </div>

            {/* Dialog Footer Actions */}
            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => setDeletingAction(null)}
                className="flex-1 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAction(deletingAction.id)}
                className="flex-1 h-11 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                id="btn-confirm-delete"
              >
                내역 삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
