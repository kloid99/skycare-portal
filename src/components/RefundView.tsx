import React, { useState } from 'react';
import { Undo, ShieldCheck, AlertCircle, Calendar, ArrowLeft } from 'lucide-react';
import { FlightInfo } from '../types';

interface RefundViewProps {
  flight: FlightInfo;
  onConfirmRefund: (amount: number) => void;
  onCancel: () => void;
}

export const RefundView: React.FC<RefundViewProps> = ({ flight, onConfirmRefund, onCancel }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleRefundSubmit = () => {
    setIsSubmitted(true);
    // Notify the parent component
    onConfirmRefund(flight.refundAmount);
  };

  return (
    <div className="w-full max-w-2xl mx-auto font-sans text-slate-800" id="refund-view">
      {/* Title */}
      <div className="text-center md:text-left mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-rose-600 block mb-1">CANCELLATION & REFUNDS</span>
          <h2 className="text-2xl md:text-3xl font-extrabold font-display text-slate-800 tracking-tight">환불 요청</h2>
          <p className="text-slate-500 text-sm mt-1">
            불편을 끼쳐 대단히 죄송합니다. 지연 및 결항으로 인한 환불 시 위약금이 부과되지 않습니다.
          </p>
        </div>
        {!isSubmitted && (
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all self-center md:self-auto cursor-pointer flex items-center gap-1.5 border border-slate-200 bg-white"
          >
            <ArrowLeft className="w-4 h-4" />
            돌아가기
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm relative overflow-hidden">
        {isSubmitted ? (
          /* Submission Completed UI Screen */
          <div className="text-center py-6 animate-fade-in" id="refund-completed-state">
            <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-6">
              <Undo className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-2 tracking-tight">
              환불 요청이 접수되었습니다
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
              고객님의 결제 대행사 또는 카드 가맹점을 통해 신속히 처리를 진행하겠습니다.
            </p>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 max-w-md mx-auto mb-8 text-left text-sm flex flex-col gap-3">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">진행 유형</span>
                <span className="font-bold text-slate-800">지연/결항 수수료 면제 환불</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">환불 예정 금액</span>
                <span className="font-extrabold text-rose-600 text-base">
                  {flight.refundAmount.toLocaleString()}원
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">현재 상태</span>
                <span className="font-bold text-amber-600">환불 처리중</span>
              </div>
            </div>

            <button
              onClick={onCancel}
              className="w-full max-w-xs h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all cursor-pointer shadow-sm mx-auto"
              id="btn-return-home"
            >
              확인 및 첫 화면으로
            </button>
          </div>
        ) : (
          /* Form UI Screen */
          <div className="flex flex-col gap-6" id="refund-form-state">
            {/* Target flight card overview */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 flex flex-col gap-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200 border-dashed text-sm">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">RESERVATION</span>
                  <p className="font-bold text-slate-800 text-base">{flight.reservationNo}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">탑승객</span>
                  <p className="font-bold text-slate-800 text-base">{flight.passengerName}님</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">대상 항공편</span>
                  <span className="text-base font-bold text-slate-700">{flight.flightNo} ({flight.routeFrom} → {flight.routeTo})</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-medium">원인 구분</span>
                  <span className="text-xs inline-block px-2.5 py-0.5 rounded bg-rose-50 text-rose-700 font-bold border border-rose-200 mt-0.5">
                    {flight.status === 'DELAYED' ? '지연 지체' : '스케줄 결항'}
                  </span>
                </div>
              </div>
            </div>

            {/* Refund Estimate Specifications */}
            <div className="flex flex-col gap-3">
              <h4 className="text-sm font-bold text-slate-800">상세 영수증 및 환불 예정 세역</h4>
              
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm flex flex-col gap-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">결제 수수금액</span>
                  <span className="font-medium text-slate-705">{flight.refundAmount.toLocaleString()}원</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">지연/결항 수수료 면제</span>
                  <span className="font-semibold text-emerald-600">- 0원 (수수료 제로)</span>
                </div>
                <div className="h-px w-full bg-slate-200 my-1" />
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">예상 환불 금액</span>
                  <span className="text-xl font-extrabold text-slate-800">
                    {flight.refundAmount.toLocaleString()}원
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-xs">환불 지급 채널</span>
                  <span className="font-medium text-slate-505 text-xs">기존 결제 수단 (원거래 승인 취소)</span>
                </div>
              </div>
            </div>

            {/* Info policy guidelines */}
            <div className="bg-amber-50/50 border border-amber-200/60 p-4 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-relaxed">
                환불 금액과 완료 시점은 신용카드사/은행 정책 및 결제 수단 종류에 따라 영업일 기준 3 ~ 7일 가량 소요될 수 있으며, 환불이 개시되면 문자 또는 메일로 알림 영수증을 다시 제공해 드립니다.
              </p>
            </div>

            <button
              onClick={handleRefundSubmit}
              className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white font-bold text-base rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 mt-4"
              id="btn-submit-refund"
            >
              <ShieldCheck className="w-5 h-5" />
              환불 요청하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
