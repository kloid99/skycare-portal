import React from 'react';
import { Calendar, Clock, MapPin, AlertTriangle, ArrowRight, RefreshCw, Undo, Hourglass, HelpCircle } from 'lucide-react';
import { FlightInfo, UserActionType } from '../types';

interface FlightStatusViewProps {
  flight: FlightInfo;
  onSelectOption: (option: UserActionType) => void;
  onBack: () => void;
}

export const FlightStatusView: React.FC<FlightStatusViewProps> = ({ flight, onSelectOption, onBack }) => {
  const isDelayed = flight.status === 'DELAYED';
  const statusColor = isDelayed 
    ? 'bg-amber-50 text-amber-800 border-amber-200' 
    : 'bg-rose-50 text-rose-800 border-rose-200';
  const statusBadgeColor = isDelayed ? 'bg-amber-500 text-white' : 'bg-rose-500 text-white';

  return (
    <div className="w-full max-w-4xl mx-auto font-sans" id="flight-status-view">
      {/* Flight Delay Alert Banner */}
      <div className={`p-5 rounded-2xl border ${statusColor} mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm`}>
        <div className="flex items-start gap-4">
          <div className={`p-2.5 rounded-xl ${isDelayed ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-900'} shrink-0`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              고객님의 항공편이 {isDelayed ? '지연' : '결항'}되었습니다.
            </h2>
            <p className="text-sm mt-1 opacity-90 leading-relaxed">
              사유: <span className="font-semibold">{flight.reason}</span>. 아래 처리 옵션 중 하나를 선택하여 진행해 주시기 바랍니다.
            </p>
          </div>
        </div>
        <span className={`self-start sm:self-auto text-xs font-bold px-3 py-1.5 rounded-full ${statusBadgeColor}`}>
          {isDelayed ? '지연 안내' : '결항 안내'}
        </span>
      </div>

      {/* Flight Detail Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-800 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">RESERVATION NO.</span>
            <h3 className="text-lg font-extrabold text-slate-800 focus:outline-none">{flight.reservationNo}</h3>
          </div>
          <div className="sm:text-right">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">PASSENGER NAME</span>
            <h4 className="text-base font-semibold text-slate-700">{flight.passengerName}님</h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          {/* Destination route info with custom arrow design */}
          <div className="flex flex-col gap-1 md:border-r md:border-slate-100 md:pr-4">
            <span className="text-xs font-semibold text-slate-500">운항 구간</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg font-bold text-slate-800">{flight.routeFrom}</span>
              <span className="text-gray-400 text-sm">→</span>
              <span className="text-lg font-bold text-slate-800">{flight.routeTo}</span>
            </div>
            <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
              <span className="bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded text-[10px]">{flight.flightNo}</span>
              <span>국내선 LCC 운항편</span>
            </div>
          </div>

          {/* Departure details */}
          <div className="flex flex-col gap-1 md:border-r md:border-slate-100 md:px-4">
            <span className="text-xs font-semibold text-slate-500">기존 출발 시간</span>
            <div className="flex items-center gap-2 mt-1.5">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-base font-bold text-slate-400 line-through">{flight.originalDeparture}</span>
            </div>
            <span className="text-xs text-gray-400 mt-0.5">기료 예약 스케줄 기준</span>
          </div>

          {/* Changed departure schedule */}
          <div className="flex flex-col gap-1 md:pl-4">
            <span className="text-xs font-semibold text-amber-600 font-bold uppercase">변경된 출발 시간</span>
            <div className="flex items-center gap-2 mt-1">
              <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
              <span className="text-xl font-extrabold text-amber-600">
                {flight.newDeparture ? flight.newDeparture : '운항 불가 (결항)'}
              </span>
            </div>
            <span className="text-xs text-slate-400 mt-0.5">
              {flight.newDeparture ? '항공기 지연 조정안내' : '대체편을 예약하세요'}
            </span>
          </div>
        </div>
      </div>

      {/* Choices Header */}
      <h3 className="text-lg font-extrabold text-slate-800 mb-5 tracking-tight">셀프 처리 옵션 선택</h3>

      {/* Grid of Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Option 1: Alternate rebooking */}
        <button
          onClick={() => onSelectOption('REBOOK')}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-blue-600 hover:shadow-md group transition-all duration-300 relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[170px]"
          id="btn-option-rebook"
        >
          <div>
            <div className="flex items-center gap-3.5 mb-3">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-slate-800">대체편 예약</h4>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed pr-2">
              가장 빠른 다음 항공편으로 예약을 변경합니다. (추가 수수료 없음)
            </p>
          </div>
          <div className="flex items-center gap-1 text-blue-600 font-bold text-xs mt-4">
            <span>대체편 선택하기</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {/* Option 2: Refund Request */}
        <button
          onClick={() => onSelectOption('REFUND')}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-rose-600 hover:shadow-md group transition-all duration-300 relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[170px]"
          id="btn-option-refund"
        >
          <div>
            <div className="flex items-center gap-3.5 mb-3">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors shrink-0">
                <Undo className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-slate-800">환불 요청</h4>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed pr-2">
              기존 결제 수단으로 환불 절차를 바로 개시합니다. (수수료 및 위약금 면제)
            </p>
          </div>
          <div className="flex items-center gap-1 text-rose-600 font-bold text-xs mt-4">
            <span>환불 요청 접수</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {/* Option 3: Waitlist Registration */}
        <button
          onClick={() => onSelectOption('WAITLIST')}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-emerald-600 hover:shadow-md group transition-all duration-300 relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[170px]"
          id="btn-option-waitlist"
        >
          <div>
            <div className="flex items-center gap-3.5 mb-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                <Hourglass className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-slate-800">대기 등록</h4>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed pr-2">
              실시간으로 빈 좌석이 발생하면 선택한 알림 수단으로 긴급 호출을 받습니다.
            </p>
          </div>
          <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs mt-4">
            <span>알림 받기 설정</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {/* Option 4: Staff Support / Live Agent */}
        <button
          onClick={() => onSelectOption('STAFF_HELP')}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-slate-800 hover:shadow-md group transition-all duration-300 relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[170px]"
          id="btn-option-staff"
        >
          <div>
            <div className="flex items-center gap-3.5 mb-3">
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-500 group-hover:bg-slate-800 group-hover:text-white transition-colors shrink-0">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-slate-800">직원 도움 요청</h4>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed pr-2">
              유아 동반, 수하물, 환승 연계 등 항공편 지연 수동 특수 처리가 필요한 경우입니다.
            </p>
          </div>
          <div className="flex items-center gap-1 text-slate-600 font-bold text-xs mt-4">
            <span>Live 접수 및 문의</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>

      <div className="mt-8 flex justify-center">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-slate-300 rounded-xl text-slate-500 hover:bg-slate-50 text-sm font-semibold transition-all cursor-pointer"
        >
          다른 예약 조회하기
        </button>
      </div>
    </div>
  );
};
