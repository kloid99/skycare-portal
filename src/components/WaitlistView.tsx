import React, { useState } from 'react';
import { Clock, Bell, User, Calendar, CheckSquare, Square, ArrowLeft } from 'lucide-react';
import { FlightInfo } from '../types';

interface WaitlistViewProps {
  flight: FlightInfo;
  onConfirmWaitlist: (preferences: { time: string; methods: string[] }) => void;
  onCancel: () => void;
}

export const WaitlistView: React.FC<WaitlistViewProps> = ({ flight, onConfirmWaitlist, onCancel }) => {
  const [selectedTime, setSelectedTime] = useState('fastest'); // fastest, evening, nextMorning
  const [notifySms, setNotifySms] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [notifyPush, setNotifyPush] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const timesList = [
    { id: 'fastest', label: '가장 빠른 항공편', desc: 'Fastest Available Flight' },
    { id: 'evening', label: '저녁 시간대 항공편', desc: 'Tonight Evening Hours' },
    { id: 'nextMorning', label: '다음날 오전 항공편', desc: 'Tomorrow Morning Hours' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const methods: string[] = [];
    if (notifySms) methods.push('문자 메시지');
    if (notifyEmail) methods.push('이메일');
    if (notifyPush) methods.push('앱푸시 알림');

    const selectedTimeLabel = timesList.find(t => t.id === selectedTime)?.label || '';
    
    setIsSubmitted(true);
    onConfirmWaitlist({
      time: selectedTimeLabel,
      methods
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto font-sans text-slate-800" id="waitlist-view">
      {/* Title */}
      <div className="text-center md:text-left mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-emerald-600 block mb-1">STANDEE & ALERT REGISTRATION</span>
          <h2 className="text-2xl md:text-3xl font-extrabold font-display text-slate-800 tracking-tight">대기 등록</h2>
          <p className="text-slate-500 text-sm mt-1">
            원하는 시간대에 남는 빈 좌석(취소표)이 나오면 0.1초 실시간 알라톡으로 선별 호출을 보내드립니다.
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
          /* Submission Success State */
          <div className="text-center py-6 animate-fade-in" id="waitlist-completed-state">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6">
              <Bell className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-2 tracking-tight">
              대기 등록이 완료되었습니다
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
              취소 등으로 빈 잔여 좌석이 도출되면 기재하신 알림 수단으로 바로 자동 소환 대기가 발송됩니다.
            </p>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 max-w-md mx-auto mb-8 text-left text-sm flex flex-col gap-3">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400 font-semibold">희망 시간대</span>
                <span className="font-bold text-slate-800">
                  {timesList.find(t => t.id === selectedTime)?.label}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-400 font-semibold">선택한 알림 채널</span>
                <span className="font-semibold text-emerald-700">
                  {[
                    notifySms ? '문자' : null,
                    notifyEmail ? '이메일' : null,
                    notifyPush ? '앱푸시' : null
                  ].filter(Boolean).join(', ')}
                </span>
              </div>
            </div>

            <button
              onClick={onCancel}
              className="w-full max-w-xs h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all cursor-pointer shadow-sm mx-auto"
            >
              확인 및 첫 화면으로
            </button>
          </div>
        ) : (
          /* Input Form State */
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            
            {/* Passenger Preview Header */}
            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
              <div className="flex items-center gap-2 text-slate-600">
                <User className="w-4 h-4 text-slate-400" />
                <span>대기등록자: {flight.passengerName}님</span>
              </div>
              <span className="font-semibold text-slate-400">예약번호: {flight.reservationNo}</span>
            </div>

            {/* Step 1: Preferred timeslots */}
            <div className="flex flex-col gap-2.5">
              <label className="text-sm font-extrabold text-slate-850 mb-1">희망 시간대 선택</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {timesList.map((time) => {
                  const isCur = selectedTime === time.id;
                  return (
                    <button
                      key={time.id}
                      type="button"
                      onClick={() => setSelectedTime(time.id)}
                      className={`p-4 rounded-xl border text-center transition-all cursor-pointer group flex flex-col items-center justify-center min-h-[90px] ${
                        isCur 
                          ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-100' 
                          : 'border-slate-250 hover:border-blue-600 bg-white'
                      }`}
                      id={`time-${time.id}`}
                    >
                      <Clock className={`w-4 h-4 mb-2 ${isCur ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className={`text-xs font-bold block ${isCur ? 'text-blue-600' : 'text-slate-700'}`}>
                        {time.label}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-1 block group-hover:text-slate-605">
                        {time.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Push preferences checkboxes */}
            <div className="flex flex-col gap-2.5">
              <label className="text-sm font-extrabold text-slate-800 mb-1">알림 수단 선택</label>
              
              <div className="flex flex-col gap-2">
                {/* SMS Channel */}
                <button
                  type="button"
                  onClick={() => setNotifySms(!notifySms)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left text-sm font-medium cursor-pointer ${
                    notifySms ? 'border-blue-200 bg-blue-50/25 animate-fade-in' : 'border-slate-200 hover:border-blue-300'
                  }`}
                  id="notify-sms-toggle"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl shrink-0">💬</span>
                    <div>
                      <span className="font-bold text-slate-800">SMS (휴대폰 문자 메시지)</span>
                      <p className="text-xs text-slate-400 mt-0.5">등록된 모바일 번호로 알림 전송</p>
                    </div>
                  </div>
                  {notifySms ? (
                    <CheckSquare className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-350" />
                  )}
                </button>

                {/* EMAIL Channel */}
                <button
                  type="button"
                  onClick={() => setNotifyEmail(!notifyEmail)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left text-sm font-medium cursor-pointer ${
                    notifyEmail ? 'border-blue-200 bg-blue-50/25 animate-fade-in' : 'border-slate-200 hover:border-blue-300'
                  }`}
                  id="notify-email-toggle"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl shrink-0">✉️</span>
                    <div>
                      <span className="font-bold text-slate-800">이메일 알림 양식</span>
                      <p className="text-xs text-slate-400 mt-0.5">예약 시 입력된 주 카카오/구글 메일 주소 전송</p>
                    </div>
                  </div>
                  {notifyEmail ? (
                    <CheckSquare className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-350" />
                  )}
                </button>

                {/* APP PUSH Channel */}
                <button
                  type="button"
                  onClick={() => setNotifyPush(!notifyPush)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left text-sm font-medium cursor-pointer ${
                    notifyPush ? 'border-blue-200 bg-blue-50/25 animate-fade-in' : 'border-slate-200 hover:border-blue-300'
                  }`}
                  id="notify-push-toggle"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl shrink-0">🔔</span>
                    <div>
                      <span className="font-bold text-slate-800">시스템 앱 푸시 실시간 알림</span>
                      <p className="text-xs text-slate-400 mt-0.5">스마트폰 스크린에 0.1초 긴급 토스트 팝업</p>
                    </div>
                  </div>
                  {notifyPush ? (
                    <CheckSquare className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-350" />
                  )}
                </button>
              </div>

            </div>

            <button
              type="submit"
              disabled={!notifySms && !notifyEmail && !notifyPush}
              className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold text-base rounded-xl transition-all shadow-sm mt-4 cursor-pointer"
              id="btn-submit-waitlist"
            >
              대기 등록 완료하기
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
