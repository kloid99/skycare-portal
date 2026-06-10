import React, { useState, useEffect } from 'react';
import { Plane, CalendarCheck, HelpCircle, FileText, User, ShieldCheck, Clock, Headphones, RefreshCw } from 'lucide-react';
import { FlightInfo, AlternativeFlight, UserActionState, UserActionType } from './types';
import { mockFlights, mockAlternatives, initialUserActions } from './mockData';
import { LookupForm } from './components/LookupForm';
import { FlightStatusView } from './components/FlightStatusView';
import { RebookingView } from './components/RebookingView';
import { RefundView } from './components/RefundView';
import { WaitlistView } from './components/WaitlistView';
import { StaffHelpView } from './components/StaffHelpView';
import { WheelchairRequestView } from './components/WheelchairRequestView';
import { StatusTrackerView } from './components/StatusTrackerView';
import { Toast, ToastItem } from './components/Toast';

export default function App() {
  // Navigation tabs: 'lookup' | 'status-tracker' | 'customer-help'
  const [activeTab, setActiveTab] = useState<'lookup' | 'status-tracker' | 'customer-help'>('lookup');
  
  // Current search flight state
  const [currentFlight, setCurrentFlight] = useState<FlightInfo | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Last searched travel context for auto-populating tracker
  const [lastSearchInfo, setLastSearchInfo] = useState<{ resNo: string; phoneLast4: string } | null>(() => {
    const saved = localStorage.getItem('skycare_last_search_info');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Active sub-step state for the chosen option
  const [selectedOption, setSelectedOption] = useState<UserActionType | 'none'>('none');

  // Interactive Toast list
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Persistent user action history loaded from local storage or initial values
  const [userActions, setUserActions] = useState<UserActionState[]>(() => {
    const saved = localStorage.getItem('skycare_user_actions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialUserActions;
      }
    }
    return initialUserActions;
  });

  // Save progress logs locally whenever updated
  useEffect(() => {
    localStorage.setItem('skycare_user_actions', JSON.stringify(userActions));
  }, [userActions]);

  // Persist last search context
  useEffect(() => {
    if (lastSearchInfo) {
      localStorage.setItem('skycare_last_search_info', JSON.stringify(lastSearchInfo));
    } else {
      localStorage.removeItem('skycare_last_search_info');
    }
  }, [lastSearchInfo]);

  // Toast dispatch utility
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts((current) => [...current, { id, message, type }]);
    
    // Auto purge toast after 4 seconds
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 4000);
  };

  // Searching for reservation number matching
  const [lookupName, setLookupName] = useState<string>('');
  const handleSearchFlight = (resNo: string, name: string, phoneLast4: string) => {
    const match = mockFlights.find(
      (flight) => 
        flight.reservationNo.toUpperCase() === resNo.toUpperCase() && 
        flight.passengerName.trim() === name.trim() && 
        flight.phoneLast4 === phoneLast4
    );

    if (match) {
      setCurrentFlight(match);
      setSelectedOption('none');
      setLookupError(null);
      setLastSearchInfo({ resNo: match.reservationNo, phoneLast4: match.phoneLast4 });
      showToast(`${name}님, 항공권 상태정보 조회가 정상 완료되었습니다.`, 'success');
    } else {
      setLookupError('일치하는 지연/결항 예약 정보가 원장에 편입되어 있지 않습니다. 다시 작성해주시거나 3분 시연용 입력 보조 대시보드를 이용해보세요.');
      showToast('조회 정보 불일치', 'error');
    }
  };

  // Alternative rebooking execution handler
  const handleConfirmRebooking = (selectedAlt: AlternativeFlight) => {
    if (!currentFlight) return;

    // Create a new request record to persist
    const newAction: UserActionState = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      reservationNo: currentFlight.reservationNo,
      type: 'REBOOK',
      requestedAt: new Date().toLocaleString('ko-KR'),
      status: 'BOOKED',
      details: {
        flightNo: selectedAlt.flightNo,
        routeFrom: currentFlight.routeFrom,
        routeTo: currentFlight.routeTo,
        departureTime: selectedAlt.departureTime,
        arrivalTime: selectedAlt.arrivalTime,
        nextSteps: '변경된 대체 승선 바코드가 발급되었습니다. 출발 60분 전까지 안심 내방하시기 바랍니다.'
      }
    };

    setUserActions(prev => [newAction, ...prev]);
    showToast(`대체편(${selectedAlt.flightNo}) 예약 변경 완료!`, 'success');
    
    // Reset wizard option and redirect to the status tab
    setSelectedOption('none');
    setCurrentFlight(null);
    setActiveTab('status-tracker');
  };

  // Alternative cancellation handler
  const handleAddCancellation = (flightNo: string, requestedAt: string, status: string) => {
    if (!currentFlight) return;
    const newAction: UserActionState = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      reservationNo: currentFlight.reservationNo,
      type: 'CANCEL_REBOOK',
      requestedAt,
      status, 
      details: {
        flightNo,
        nextSteps: '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.'
      }
    };
    setUserActions(prev => [newAction, ...prev]);
  };

  // Refund execution handler
  const handleConfirmRefund = (amount: number) => {
    if (!currentFlight) return;

    const newAction: UserActionState = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      reservationNo: currentFlight.reservationNo,
      type: 'REFUND',
      requestedAt: new Date().toLocaleString('ko-KR'),
      status: '환불 요청 접수',
      details: {
        amount,
        nextSteps: '항공권 미운항 분에 대해 거래 수취 결제 채널로 취소 접수가 접수되었습니다.'
      }
    };

    setUserActions(prev => [newAction, ...prev]);
    showToast(`${amount.toLocaleString()}원 환불 요청 접수 완료!`, 'success');

    // Reset details and view logs
    setSelectedOption('none');
    setCurrentFlight(null);
    setActiveTab('status-tracker');
  };

  // Waitlist execution handler
  const handleConfirmWaitlist = (preferences: { time: string; methods: string[] }) => {
    if (!currentFlight) return;

    const newAction: UserActionState = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      reservationNo: currentFlight.reservationNo,
      type: 'WAITLIST',
      requestedAt: new Date().toLocaleString('ko-KR'),
      status: '대기 등록 완료',
      details: {
        timePreference: preferences.time,
        notificationChannels: preferences.methods.join(', ')
      }
    };

    setUserActions(prev => [newAction, ...prev]);
    showToast(`희망 시간대(${preferences.time}) 대기 등록 성공!`, 'success');

    setSelectedOption('none');
    setCurrentFlight(null);
    setActiveTab('status-tracker');
  };

  // Staff Help execution handler
  const handleConfirmStaffHelp = (reason: string, details: string) => {
    if (!currentFlight) return;

    const newAction: UserActionState = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      reservationNo: currentFlight.reservationNo,
      type: 'STAFF_HELP',
      requestedAt: new Date().toLocaleString('ko-KR'),
      status: '직원 확인 대기중',
      details: {
        category: reason,
        message: details
      }
    };

    setUserActions(prev => [newAction, ...prev]);
    showToast(`직원 도움 접수(${reason}) 성공! 담당자 배정 중`, 'success');

    setSelectedOption('none');
    setCurrentFlight(null);
    setActiveTab('status-tracker');
  };

  // Wheelchair execution handler
  const handleConfirmWheelchair = (details: any) => {
    if (!currentFlight) return;

    const newAction: UserActionState = {
      id: `WHL-${Math.floor(1000 + Math.random() * 9000)}`,
      reservationNo: currentFlight.reservationNo,
      type: 'WHEELCHAIR',
      requestedAt: new Date().toLocaleString('ko-KR'),
      status: 'SUPPORT_READY',
      details: {
        wheelchairOption: details.wheelchairOption,
        assistanceScopes: details.assistanceScopes,
        additionalRequests: details.additionalRequests
      }
    };

    setUserActions(prev => [newAction, ...prev]);
  };

  // Redirect tracker actions back to respective flows
  const handleNavigateFromTracker = (reservationNo: string, option: 'REBOOK' | 'REFUND' | 'WAITLIST' | 'none') => {
    const flight = mockFlights.find(f => f.reservationNo.toUpperCase() === reservationNo.toUpperCase());
    if (flight) {
      setCurrentFlight(flight);
      setSelectedOption(option);
      setActiveTab('lookup');
    } else {
      setSelectedOption('none');
      setActiveTab('lookup');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] flex flex-col font-sans relative">
      
      {/* Top Main Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          
          {/* Brand Logo and icon */}
          <div 
            onClick={() => {
              setCurrentFlight(null);
              setSelectedOption('none');
              setActiveTab('lookup');
            }}
            className="flex items-center gap-2 cursor-pointer animate-fade-in"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Plane className="w-5 h-5 rotate-45" />
            </div>
            <span className="font-bold font-display text-lg tracking-tight text-slate-800 uppercase">
              SkyCare Portal
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex gap-1 h-full items-center">
            <button
              onClick={() => {
                setActiveTab('lookup');
                setCurrentFlight(null);
                setSelectedOption('none');
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'lookup' 
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              예약 조회 / 셀프 처리
            </button>
            <button
              onClick={() => {
                setActiveTab('status-tracker');
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'status-tracker' 
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              처리 상태 확인
            </button>
            <button
              onClick={() => {
                setActiveTab('customer-help');
                // Auto set to Staff Help trigger for demo
                if (currentFlight) {
                  setSelectedOption('STAFF_HELP');
                } else {
                  // Pre-selected default demo target context
                  setCurrentFlight(mockFlights[0]);
                  setSelectedOption('STAFF_HELP');
                }
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'customer-help' 
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              고객 도움 / SOS
            </button>
          </nav>

          {/* Status badge & Profile Mock indicator */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-xs font-bold">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping shrink-0" />
              <span>실시간 안심 관제중</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#edeef0] border border-gray-200 flex items-center justify-center text-[#191c1e]">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col justify-start">
        {activeTab === 'lookup' ? (
          /* LOOKUP & SUB-STEPS WIZARD */
          !currentFlight ? (
            <LookupForm onSearch={handleSearchFlight} errorMsg={lookupError} />
          ) : selectedOption === 'none' ? (
            <FlightStatusView 
              flight={currentFlight} 
              onSelectOption={(opt) => setSelectedOption(opt)} 
              onBack={() => setCurrentFlight(null)} 
            />
          ) : selectedOption === 'REBOOK' ? (
            <RebookingView 
              flight={currentFlight} 
              alternatives={mockAlternatives[currentFlight.reservationNo] || []} 
              onConfirmRebooking={handleConfirmRebooking} 
              onCancel={() => setSelectedOption('none')} 
              onRedirectToRefund={() => setSelectedOption('REFUND')}
              onRedirectToWaitlist={() => setSelectedOption('WAITLIST')}
              onBackToHome={() => { setSelectedOption('none'); setCurrentFlight(null); }}
              onAddCancellationAction={handleAddCancellation}
              showToast={showToast}
            />
          ) : selectedOption === 'REFUND' ? (
            <RefundView 
              flight={currentFlight} 
              onConfirmRefund={handleConfirmRefund} 
              onCancel={() => setSelectedOption('none')} 
            />
          ) : selectedOption === 'WAITLIST' ? (
            <WaitlistView 
              flight={currentFlight} 
              onConfirmWaitlist={handleConfirmWaitlist} 
              onCancel={() => setSelectedOption('none')} 
            />
          ) : selectedOption === 'WHEELCHAIR' ? (
            <WheelchairRequestView 
              flight={currentFlight} 
              onConfirmWheelchair={handleConfirmWheelchair} 
              onCancel={() => setSelectedOption('none')} 
              showToast={showToast}
              onRedirectToStatusTracker={() => {
                setSelectedOption('none');
                setCurrentFlight(null);
                setActiveTab('status-tracker');
              }}
            />
          ) : selectedOption === 'STAFF_HELP' ? (
            <StaffHelpView 
              flight={currentFlight} 
              onConfirmStaffHelp={handleConfirmStaffHelp} 
              onCancel={() => setSelectedOption('none')} 
              onSelectWheelchair={() => setSelectedOption('WHEELCHAIR')}
            />
          ) : null
        ) : activeTab === 'status-tracker' ? (
          /* PERSISTENT ACTIONS tracker logs */
          <StatusTrackerView 
            userActions={userActions} 
            onSearchStatus={(no, phone) => {}} 
            onUpdateUserActions={setUserActions}
            onNavigateToAction={handleNavigateFromTracker}
            showToast={showToast}
            lastSearchInfo={lastSearchInfo}
          />
        ) : activeTab === 'customer-help' ? (
          /* SOS / Customer Support section redirecting to direct Live support */
          selectedOption === 'WHEELCHAIR' && currentFlight ? (
            <WheelchairRequestView 
              flight={currentFlight} 
              onConfirmWheelchair={handleConfirmWheelchair} 
              onCancel={() => setSelectedOption('STAFF_HELP')} 
              showToast={showToast}
              onRedirectToStatusTracker={() => {
                setSelectedOption('none');
                setCurrentFlight(null);
                setActiveTab('status-tracker');
              }}
            />
          ) : currentFlight ? (
            <StaffHelpView 
              flight={currentFlight} 
              onConfirmStaffHelp={handleConfirmStaffHelp} 
              onCancel={() => {
                setActiveTab('lookup');
                setSelectedOption('none');
              }} 
              onSelectWheelchair={() => setSelectedOption('WHEELCHAIR')}
            />
          ) : (
            <div className="text-center bg-white border border-slate-200 rounded-2xl p-8 max-w-lg mx-auto shadow-sm">
              <HelpCircle className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-800">도움을 처리하기 위해 예약 조회가 필요합니다</h3>
              <p className="text-sm text-slate-500 mt-2">
                환불 승인, 대체편 수속 애로사항 등 수동 수속이 필요한 탑승객의 예약을 첫 화면에서 조회해 주십시오.
              </p>
              <button
                onClick={() => {
                  setActiveTab('lookup');
                  setCurrentFlight(null);
                  setSelectedOption('none');
                }}
                className="mt-6 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-3 rounded-xl cursor-pointer transition-colors shadow-sm"
              >
                예약 조회하러 가기
              </button>
            </div>
          )
        ) : null}
      </main>

      {/* Global Toast component list panel */}
      <Toast toasts={toasts} setToasts={setToasts} />

      {/* Responsive Compact Navigation Bar for Mobile Viewports */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 flex items-center justify-around h-16 shadow-lg">
        <button
          onClick={() => {
            setActiveTab('lookup');
            setCurrentFlight(null);
            setSelectedOption('none');
          }}
          className={`flex flex-col items-center justify-center w-full h-full text-xs transition-colors cursor-pointer ${
            activeTab === 'lookup' ? 'text-blue-600 font-bold' : 'text-gray-400'
          }`}
        >
          <CalendarCheck className="w-5 h-5 mb-1" />
          <span>예약 조회</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('status-tracker');
          }}
          className={`flex flex-col items-center justify-center w-full h-full text-xs transition-colors cursor-pointer ${
            activeTab === 'status-tracker' ? 'text-blue-600 font-bold' : 'text-gray-400'
          }`}
        >
          <FileText className="w-5 h-5 mb-1" />
          <span>처리 상태</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('customer-help');
            if (currentFlight) {
              setSelectedOption('STAFF_HELP');
            } else {
              setCurrentFlight(mockFlights[0]);
              setSelectedOption('STAFF_HELP');
            }
          }}
          className={`flex flex-col items-center justify-center w-full h-full text-xs transition-colors cursor-pointer ${
            activeTab === 'customer-help' ? 'text-blue-600 font-bold' : 'text-gray-400'
          }`}
        >
          <Headphones className="w-5 h-5 mb-1" />
          <span>직원 도움</span>
        </button>
      </div>

      {/* Corporate Modern Footer layout */}
      <footer className="bg-white border-t border-slate-200 mt-auto pb-20 md:pb-8 pt-8 text-[#75777f] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-bold text-slate-800 text-sm">SkyCare Portal</span>
            <span>© 2026 SkyCare Airlines Co., Ltd. All rights reserved.</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 font-medium text-gray-500">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-blue-600 transition-colors">이용약관</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-blue-600 transition-colors">개인정보처리방침</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-blue-600 transition-colors">운송약관</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-blue-600 transition-colors">고객센터</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
