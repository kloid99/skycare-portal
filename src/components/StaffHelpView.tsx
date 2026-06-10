import React, { useState } from 'react';
import { HelpCircle, UserPlus, FileText, AlertCircle, ArrowLeft, MessageSquare, Briefcase, RefreshCw, CreditCard, ChevronRight, Accessibility } from 'lucide-react';
import { FlightInfo } from '../types';

interface StaffHelpViewProps {
  flight: FlightInfo;
  onConfirmStaffHelp: (reason: string, details: string) => void;
  onCancel: () => void;
  onSelectWheelchair: () => void;
}

export const StaffHelpView: React.FC<StaffHelpViewProps> = ({ flight, onConfirmStaffHelp, onCancel, onSelectWheelchair }) => {
  const [selectedCategory, setSelectedCategory] = useState('유아 동반');
  const [detailsText, setDetailsText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const categories = [
    { label: '유아 동반', emoji: '👶', desc: '유모차 포장 및 우선탑승' },
    { label: '단체 예약', emoji: '👥', desc: '단체 고객 전용 일괄처리' },
    { label: '환승 연결', emoji: '✈️', desc: '후속 연계 타사 스케줄 체크' },
    { label: '결제 오류', emoji: '💳', desc: '차액 결제 오류 및 승인확인' },
    { label: '수하물 문제', emoji: '🧳', desc: '자동 위탁 수하물 보수' },
    { label: '휠체어 지원 신청', emoji: '♿', desc: '이동이 불편한 승객을 위해 공항 내 이동 및 탑승 지원을 요청합니다.', isWheelchair: true },
    { label: '기타 문의', emoji: '💬', desc: '직접 작성 및 기타 요청사항' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    onConfirmStaffHelp(selectedCategory, detailsText);
  };

  return (
    <div className="w-full max-w-2xl mx-auto font-sans text-slate-800" id="staff-help-view">
      {/* Title */}
      <div className="text-center md:text-left mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-slate-500 block mb-1">LIVE CHAT & STAFF RELIEF</span>
          <h2 className="text-2xl md:text-3xl font-extrabold font-display text-slate-800 tracking-tight">직원 도움 요청</h2>
          <p className="text-slate-500 text-sm mt-1">
            현장 직원이 직접 고객님의 예약을 확인하고 수동 연계 처리를 이메일/알림톡으로 상담 유도해 드립니다.
          </p>
        </div>
        {!isSubmitted && (
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all self-center md:self-auto cursor-pointer flex items-center gap-1.5 shrink-0 border border-slate-200 bg-white"
          >
            <ArrowLeft className="w-4 h-4" />
            돌아가기
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm relative overflow-hidden">
        {isSubmitted ? (
          /* Success Screen completed state */
          <div className="text-center py-6 animate-fade-in" id="staff-completed-state">
            <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-200 text-slate-705 flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-8 h-8 text-blue-600 animate-bounce" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-2 tracking-tight">
              직원 도움 요청이 접수되었습니다
            </h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">
              고객님의 인적 스케줄 세부사항을 담당 카운터 마스터가 확인하고 신속히 유선 혹은 톡채널로 연계해 드리겠습니다.
            </p>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 max-w-md mx-auto mb-8 text-left text-sm flex flex-col gap-3 animate-fade-in">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400 font-semibold">도움 요청 유형</span>
                <span className="font-bold text-slate-800">{selectedCategory}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-400 font-semibold">현재 요율 상태</span>
                <span className="font-bold text-blue-600">직원 확인 대기중</span>
              </div>
              {detailsText.trim() && (
                <div className="mt-2 bg-white rounded-lg p-3 border border-slate-250 text-xs text-slate-605">
                  <span className="text-[10px] font-bold text-slate-400 block mb-1">전달한 상세내용</span>
                  <p className="line-clamp-2">{detailsText}</p>
                </div>
              )}
            </div>

            <button
              onClick={onCancel}
              className="w-full max-w-xs h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all cursor-pointer shadow-sm mx-auto"
            >
              확인 및 첫 화면으로
            </button>
          </div>
        ) : (
          /* Form Screen */
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            
            {/* Passenger Info card block */}
            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
              <span className="text-slate-700">고객: {flight.passengerName}님</span>
              <span className="text-slate-400 font-semibold">항공지연대상: {flight.flightNo} </span>
            </div>

            {/* Category selection */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-extrabold text-[#031635] mb-1">
                도움이 필요한 항목 선택 <span className="text-slate-400 font-normal">(선택)</span>
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories.map((cat) => {
                  const isCur = selectedCategory === cat.label;
                  return (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => {
                        if (cat.isWheelchair) {
                          onSelectWheelchair();
                        } else {
                          setSelectedCategory(cat.label);
                        }
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                        isCur 
                          ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-100' 
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                      id={`help-cat-${cat.label}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {cat.isWheelchair ? (
                          <Accessibility className="w-5 h-5 text-blue-600 shrink-0" />
                        ) : (
                          <span className="text-lg">{cat.emoji}</span>
                        )}
                        <span className="text-xs font-bold text-slate-800">{cat.label}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight">
                        {cat.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Details message Text Area */}
            <div className="flex flex-col gap-2">
              <label htmlFor="details" className="text-sm font-extrabold text-slate-800">상세 내용 작성</label>
              <textarea
                id="details"
                value={detailsText}
                onChange={(e) => setDetailsText(e.target.value)}
                placeholder="담당 카운터 직원 및 게이트 마스터에게 유선 전달할 세부사항을 편리하게 작성해 주세요."
                rows={4}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl p-4 text-sm resize-none transition-colors placeholder:text-slate-400 outline-none"
                required
              />
            </div>

            {/* Compliance guideline block */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-550 leading-relaxed">
                직원 도움 접수가 완료되면 약 10~15분 이내에 등록하신 휴대전화 번호 혹은 이메일로 비대면 맞춤 상담 채널 연결 링크 또는 대체 조치 완료 내역을 통보받아 볼 수 있습니다.
              </p>
            </div>

            <button
              type="submit"
              className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base rounded-xl transition-all shadow-sm mt-4 cursor-pointer"
              id="btn-submit-staff"
            >
              직원 도움 요청하기
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
