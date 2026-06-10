import React, { useState } from 'react';
import { Search, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { FlightInfo } from '../types';
import { mockFlights } from '../mockData';

interface LookupFormProps {
  onSearch: (reservationNo: string, name: string, phoneLast4: string) => void;
  errorMsg: string | null;
}

export const LookupForm: React.FC<LookupFormProps> = ({ onSearch, errorMsg }) => {
  const [reservationNo, setReservationNo] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(reservationNo.trim(), passengerName.trim(), phoneLast4.trim());
  };

  const fillDemoData = (flight: FlightInfo) => {
    setReservationNo(flight.reservationNo);
    setPassengerName(flight.passengerName);
    setPhoneLast4(flight.phoneLast4);
  };

  return (
    <div className="w-full max-w-lg mx-auto font-sans" id="lookup-view">
      {/* Header Info */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold font-display text-slate-800 tracking-tight mb-3">
          지연·결항 항공편 처리
        </h1>
        <p className="text-slate-500 text-base md:text-lg">
          예약번호를 입력하고 대체편 예약, 환불, 대기 등록을 직접 진행하세요.
        </p>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm relative overflow-hidden transition-all">
        {/* Info Banner */}
        <div className="bg-slate-50 border border-slate-150 flex items-center gap-3 p-3.5 rounded-xl mb-6">
          <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
          <p className="text-sm font-medium text-slate-600">
            지연·결항 안내를 받은 승객만 이용할 수 있습니다.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-100 text-rose-800 flex items-center gap-3 p-3.5 rounded-xl mb-6 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="font-medium">{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Reservation No */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reservationNumber" className="text-sm font-semibold text-slate-700">
              예약번호
            </label>
            <input
              id="reservationNumber"
              value={reservationNo}
              onChange={(e) => setReservationNo(e.target.value.toUpperCase())}
              placeholder="예: ABL2026, JEJU1004"
              className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-base transition-all placeholder:text-slate-400 font-medium"
              required
            />
          </div>

          {/* Passenger Name */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="passengerName" className="text-sm font-semibold text-slate-700">
              성함
            </label>
            <input
              id="passengerName"
              type="text"
              value={passengerName}
              onChange={(e) => setPassengerName(e.target.value)}
              placeholder="탑승객 성함"
              className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-base transition-all placeholder:text-slate-400 font-medium"
              required
            />
          </div>

          {/* Phone digits */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="phoneLast4" className="text-sm font-semibold text-slate-700">
              휴대폰 번호 뒤 4자리
            </label>
            <input
              id="phoneLast4"
              type="text"
              maxLength={4}
              pattern="\d{4}"
              value={phoneLast4}
              onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ''))}
              placeholder="예: 7788"
              className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-base transition-all placeholder:text-slate-400 font-medium"
              required
            />
          </div>

          <p className="text-xs text-slate-400 text-center mt-2 leading-relaxed">
            예약번호는 항공권 예매 내역 또는 문자 안내에서 확인할 수 있습니다.
          </p>

          <button
            type="submit"
            className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base rounded-xl transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
            id="btn-lookup-flight"
          >
            내 항공편 확인하기
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Presentation/Demo Auto-fill Widget */}
      <div className="mt-8 p-4 bg-sky-50 border border-sky-100 rounded-2xl">
        <div className="flex items-center gap-2 text-sky-900 font-semibold text-sm mb-3">
          <Sparkles className="w-4 h-4 text-sky-600 animate-pulse" />
          <span>3분 발표 시연용 간편 입력 패널 (클릭 시 자동 세팅)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {mockFlights.map((flight) => (
            <button
              key={flight.reservationNo}
              type="button"
              onClick={() => fillDemoData(flight)}
              className="bg-white hover:bg-sky-100/50 text-left p-3 rounded-xl border border-sky-200 transition-colors cursor-pointer group"
              id={`demo-fill-${flight.reservationNo}`}
            >
              <div className="text-xs font-bold text-sky-900 group-hover:text-blue-900">
                {flight.reservationNo}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {flight.passengerName} ({flight.phoneLast4}) | {flight.routeFrom}→{flight.routeTo}
              </div>
              <span className={`inline-block text-[10px] px-1.5 py-0.5 mt-1 rounded font-medium ${
                flight.status === 'DELAYED' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {flight.status === 'DELAYED' ? '지연' : '결항'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
