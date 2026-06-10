from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI()

# Pydantic Schemas for existing FastAPI backend APIs
class ReservationRequest(BaseModel):
    flight_id: str
    passenger_name: str
    passenger_phone: str
    force_fail: Optional[bool] = False

# Mock data API endpoints for validation
@app.get("/alternatives")
def get_alternatives():
    return {
        "ABL2026": [
            { "flightNo": "LCC912", "departureTime": "18:20", "arrivalTime": "19:30", "remainingSeats": 4, "delayHours": "3시간 50분" },
            { "flightNo": "LCC934", "departureTime": "19:10", "arrivalTime": "20:20", "remainingSeats": 8, "delayHours": "4시간 40분" },
            { "flightNo": "LCC958", "departureTime": "21:00", "arrivalTime": "22:10", "remainingSeats": 12, "delayHours": "6시간 30분" }
        ],
        "JEJU1004": [
            { "flightNo": "LCC831", "departureTime": "16:50", "arrivalTime": "17:55", "remainingSeats": 2, "delayHours": "5시간 35분" },
            { "flightNo": "LCC855", "departureTime": "18:30", "arrivalTime": "19:35", "remainingSeats": 7, "delayHours": "7시간 15분" }
        ],
        "LCC7788": [
            { "flightNo": "LCC501", "departureTime": "내일 08:30", "arrivalTime": "내일 09:50", "remainingSeats": 3, "delayHours": "다음날 출발 (23시간 20분 지연)" },
            { "flightNo": "LCC515", "departureTime": "내일 10:45", "arrivalTime": "내일 12:05", "remainingSeats": 9, "delayHours": "다음날 출발 (25시간 35분 지연)" }
        ]
    }

@app.post("/queue/reservations")
def post_reservation(req: ReservationRequest):
    if req.force_fail:
        return {"status": "error", "message": "예약에 실패했습니다."}
    return {"status": "success", "message": "예약 요청이 성공적으로 접수되었습니다."}

@app.get("/", response_class=HTMLResponse)
def home():
    return """<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SkyCare Portal</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Lucide Icons CDN -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background-color: #F8FAFC;
            -webkit-font-smoothing: antialiased;
        }
        .font-display { font-family: 'Outfit', 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(4px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fadeIn 0.25s ease-out forwards; }
    </style>
</head>
<body class="min-h-screen flex flex-col text-slate-800 bg-slate-50/50">

    <!-- Header bar -->
    <header class="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
            <div onclick="navigateHome()" class="flex items-center gap-2 cursor-pointer">
                <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                    <i data-lucide="plane" class="w-5 h-5 rotate-45"></i>
                </div>
                <span class="font-bold font-display text-lg tracking-tight text-slate-800">SkyCare Portal</span>
            </div>
            
            <nav class="hidden md:flex gap-1 h-full items-center">
                <button id="nav-lookup" onclick="switchTab('lookup')" class="px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer">예약 조회 / 셀프 처리</button>
                <button id="nav-tracker" onclick="switchTab('tracker')" class="px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer">처리 상태 확인</button>
                <button id="nav-help" onclick="switchTab('help')" class="px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer">고객 도움 / SOS</button>
            </nav>

            <div class="flex items-center gap-3">
                <div class="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-[11px] font-bold">
                    <span class="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    <span>실시간 안심 관제중</span>
                </div>
                <div class="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
                    <i data-lucide="user" class="w-4 h-4"></i>
                </div>
            </div>
        </div>
    </header>

    <!-- Main Content Grid -->
    <main class="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 flex flex-col justify-start pb-24 md:pb-12">
        <div id="app-view-container" class="animate-fade-in"></div>
    </main>

    <!-- Navigation Bar for Mobile -->
    <div class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 flex items-center justify-around h-16 shadow-lg">
        <button id="mob-lookup" onclick="switchTab('lookup')" class="flex flex-col items-center justify-center w-full h-full text-xs transition-colors cursor-pointer">
            <i data-lucide="calendar-check" class="w-5 h-5 mb-0.5"></i>
            <span>예약 조회</span>
        </button>
        <button id="mob-tracker" onclick="switchTab('tracker')" class="flex flex-col items-center justify-center w-full h-full text-xs transition-colors cursor-pointer">
            <i data-lucide="file-text" class="w-5 h-5 mb-0.5"></i>
            <span>처리 상태</span>
        </button>
        <button id="mob-help" onclick="switchTab('help')" class="flex flex-col items-center justify-center w-full h-full text-xs transition-colors cursor-pointer">
            <i data-lucide="headphones" class="w-5 h-5 mb-0.5"></i>
            <span>직원 도움</span>
        </button>
    </div>

    <!-- Toast elements overlay container -->
    <div id="toast-wrapper" class="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"></div>

    <!-- Modal dialogue layer -->
    <div id="modal-wrapper" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs hidden items-center justify-center p-4 z-50 animate-fade-in"></div>

    <!-- Footer -->
    <footer class="bg-white border-t border-slate-200 mt-auto pb-24 md:pb-8 pt-8 text-xs text-slate-400">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div class="flex flex-col items-center md:items-start gap-0.5">
                <span class="font-bold text-slate-700 text-sm">SkyCare Portal</span>
                <span>© 2026 SkyCare Airlines Co., Ltd. All rights reserved.</span>
            </div>
            <div class="flex flex-wrap justify-center gap-4 text-slate-500 font-medium">
                <a href="#" onclick="event.preventDefault()" class="hover:text-blue-600">이용약관</a>
                <a href="#" class="hover:text-blue-600">개인정보처리방침</a>
                <a href="#" class="hover:text-blue-600">고객센터</a>
            </div>
        </div>
    </footer>

    <!-- App Engine JavaScript -->
    <script>
        // Data Structures consistent with React Models
        const mockFlights = [
            { reservationNo: 'ABL2026', passengerName: '김지훈', phoneLast4: '2026', flightNo: 'LCC728', routeFrom: '김포', routeTo: '제주', originalDeparture: '14:30', newDeparture: '17:10', status: 'DELAYED', reason: '항공기 연결 지연', refundAmount: 89000 },
            { reservationNo: 'JEJU1004', passengerName: '박민서', phoneLast4: '1004', flightNo: 'LCC305', routeFrom: '김포', routeTo: '제주', originalDeparture: '11:15', newDeparture: '15:40', status: 'DELAYED', reason: '상대공항 기상 악화', refundAmount: 72000 },
            { reservationNo: 'LCC7788', passengerName: '이도윤', phoneLast4: '7788', flightNo: 'LCC402', routeFrom: '인천', routeTo: '후쿠오카', originalDeparture: '09:10', status: 'CANCELLED', reason: '기상 악화 (태풍 영향)', refundAmount: 145000 }
        ];

        const fallbackAlternatives = {
            'ABL2026': [
                { flightNo: 'LCC912', departureTime: '18:20', arrivalTime: '19:30', remainingSeats: 4, delayHours: '3시간 50분' },
                { flightNo: 'LCC934', departureTime: '19:10', arrivalTime: '20:20', remainingSeats: 8, delayHours: '4시간 40분' },
                { flightNo: 'LCC958', departureTime: '21:00', arrivalTime: '22:10', remainingSeats: 12, delayHours: '6시간 30분' }
            ],
            'JEJU1004': [
                { flightNo: 'LCC831', departureTime: '16:50', arrivalTime: '17:55', remainingSeats: 2, delayHours: '5시간 35분' },
                { flightNo: 'LCC855', departureTime: '18:30', arrivalTime: '19:35', remainingSeats: 7, delayHours: '7시간 15분' }
            ],
            'LCC7788': [
                { flightNo: 'LCC501', departureTime: '내일 08:30', arrivalTime: '내일 09:50', remainingSeats: 3, delayHours: '다음날 출발 (23시간 20분 지연)' },
                { flightNo: 'LCC515', departureTime: '내일 10:45', arrivalTime: '내일 12:05', remainingSeats: 9, delayHours: '다음날 출발 (25시간 35분 지연)' }
            ]
        };

        const initialUserActions = [
            { id: 'REQ-001', reservationNo: 'ABL2026', type: 'REBOOK', requestedAt: '2026-06-10 14:10', status: 'BOOKED', details: { flightNo: 'LCC912', routeFrom: '김포', routeTo: '제주', departureTime: '18:20', arrivalTime: '19:30', nextSteps: '변경 항공편 출발 60분 전까지 공항에 도착해 주세요.' } },
            { id: 'REQ-002', reservationNo: 'ABL2026', type: 'CANCEL_REBOOK', requestedAt: '2026-06-10 14:10', status: 'CANCELLED', details: { flightNo: 'LCC934', routeFrom: '김포', routeTo: '제주', cancelledAt: '2026-06-10 15:20', nextSteps: '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.' } },
            { id: 'REQ-003', reservationNo: 'ABL2026', type: 'REFUND', requestedAt: '2026-06-10 15:00', status: 'REFUNDED', details: { flightNo: 'LCC728', routeFrom: '김포', routeTo: '제주', amount: 89000, processedAt: '2026-06-10 16:00', nextSteps: '환불은 기존 결제 수단으로 처리되었습니다.' } },
            { id: 'REQ-004', reservationNo: 'ABL2026', type: 'WHEELCHAIR', requestedAt: '2026-06-10 16:30', status: 'WHEELCHAIR_REQUESTED', details: { flightNo: 'LCC912', routeFrom: '김포', routeTo: '제주', wheelchairOption: '공항 휠체어가 필요합니다', assistanceScopes: ['체크인 카운터까지 이동 지원', '보안검색대 이동 지원'], nextSteps: '공항 도착 후 체크인 카운터에서 직원에게 신청 사실을 말씀해 주세요.' } },
            { id: 'REQ-8302', reservationNo: 'JEJU1004', type: 'CANCEL_REBOOK', requestedAt: '2026-06-10 14:05', status: 'CANCELLED', details: { flightNo: 'LCC934', routeFrom: '김포', routeTo: '제주', cancelledAt: '2026-06-10 15:20', nextSteps: '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.' } },
            { id: 'REQ-9944', reservationNo: 'LCC7788', type: 'REFUND', requestedAt: '2026-06-10 09:15', status: 'REFUND_PROCESSING', details: { flightNo: 'LCC402', routeFrom: '인천', routeTo: '후쿠오카', amount: 145000, nextSteps: '환불 요청 접수 상태입니다.' } }
        ];

        // State Store
        const state = {
            activeTab: 'lookup', // 'lookup' | 'tracker' | 'help'
            currentFlight: null,
            selectedOption: 'none', // 'none' | 'REBOOK' | 'REFUND' | 'WAITLIST' | 'WHEELCHAIR' | 'STAFF_HELP'
            userActions: [],
            alternatives: {}, // From backend APIs or fallback
            lastSearchInfo: null,
            
            // Search criteria inside Tracker
            trackerResNo: '',
            trackerPhone: '',
            trackerHasSearched: false,

            // Rebooking interactive parameters
            rebookingSelected: null,
            
            // Wheelchair form values
            wheelchairData: {
                target: '본인',
                reason: '장거리 보행 어려움',
                scopes: ['체크인 카운터까지 이동 지원', '보안검색대 이동 지원'],
                option: '공항 휠체어가 필요합니다',
                hasCompanion: false,
                companionName: '',
                companionPhone: '',
                consent: false
            }
        };

        // Initialize actions
        function loadActions() {
            const saved = localStorage.getItem('skycare_user_actions');
            if (saved) {
                try { state.userActions = JSON.parse(saved); } catch (e) { state.userActions = [...initialUserActions]; }
            } else {
                state.userActions = [...initialUserActions];
                saveActions();
            }
            const info = localStorage.getItem('skycare_search_info');
            if (info) {
                try {
                    state.lastSearchInfo = JSON.parse(info);
                    state.trackerResNo = state.lastSearchInfo.resNo;
                    state.trackerPhone = state.lastSearchInfo.phoneLast4;
                    state.trackerHasSearched = true;
                } catch(e) {}
            }
        }

        function saveActions() {
            localStorage.setItem('skycare_user_actions', JSON.stringify(state.userActions));
        }

        // Global Toast engine
        function showToast(message, type = 'success') {
            const container = document.getElementById('toast-wrapper');
            if (!container) return;
            const id = 'toast-' + Date.now();
            let bg = 'bg-slate-900';
            let icon = 'shield-check';
            if (type === 'error') {
                bg = 'bg-rose-650 bg-rose-600';
                icon = 'alert-circle';
            } else if (type === 'info') {
                bg = 'bg-blue-600';
                icon = 'clock';
            }
            const html = `
                <div id="${id}" class="flex items-center gap-3 px-4 py-3.5 ${bg} text-white rounded-xl shadow-lg pointer-events-auto animate-fade-in text-xs font-semibold relative overflow-hidden">
                    <i data-lucide="${icon}" class="w-4 h-4 shrink-0"></i>
                    <span>${message}</span>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', html);
            lucide.createIcons();
            setTimeout(() => {
                const el = document.getElementById(id);
                if (el) {
                    el.classList.add('opacity-0', 'transition-opacity', 'duration-300');
                    setTimeout(() => el.remove(), 300);
                }
            }, 3500);
        }

        function navigateHome() {
            state.currentFlight = null;
            state.selectedOption = 'none';
            state.activeTab = 'lookup';
            render();
        }

        function switchTab(tab) {
            state.activeTab = tab;
            state.selectedOption = 'none';
            if (tab === 'help') {
                if (state.currentFlight) {
                    state.selectedOption = 'STAFF_HELP';
                }
            }
            render();
        }

        function fillDemo(resNo) {
            const fl = mockFlights.find(f => f.reservationNo === resNo);
            if (fl) {
                document.getElementById('resNo').value = fl.reservationNo;
                document.getElementById('passName').value = fl.passengerName;
                document.getElementById('phoneLast').value = fl.phoneLast4;
                showToast("탑승객 시연용 데이터 입력 완료", "info");
            }
        }

        function submitLookupForm(e) {
            e.preventDefault();
            const resNo = document.getElementById('resNo').value.toUpperCase().trim();
            const passName = document.getElementById('passName').value.trim();
            const phoneLast = document.getElementById('phoneLast').value.trim();

            const match = mockFlights.find(f => f.reservationNo === resNo && f.passengerName === passName && f.phoneLast4 === phoneLast);
            if (match) {
                state.currentFlight = match;
                state.selectedOption = 'none';
                state.lastSearchInfo = { resNo, phoneLast4: phoneLast };
                localStorage.setItem('skycare_search_info', JSON.stringify(state.lastSearchInfo));
                state.trackerResNo = resNo;
                state.trackerPhone = phoneLast;
                state.trackerHasSearched = true;
                showToast(`${passName} 승객님, 항공권 정보 확인 완료.`, 'success');
                render();
            } else {
                showToast("지연/결항 처리 대상 예약 정보가 없습니다.", 'error');
            }
        }

        function selectOption(opt) {
            state.selectedOption = opt;
            render();
        }

        // Fetch API Alternatives integration (GET /alternatives)
        async function fetchAlternatives() {
            try {
                const res = await fetch('/alternatives');
                if (res.ok) {
                    const data = await res.json();
                    state.alternatives = data;
                } else {
                    state.alternatives = fallbackAlternatives;
                }
            } catch (e) {
                state.alternatives = fallbackAlternatives;
            }
        }

        // API reservation queue integration (POST /queue/reservations)
        async function rebookSubmit(flightNo) {
            const list = state.alternatives[state.currentFlight.reservationNo] || [];
            const alt = list.find(a => a.flightNo === flightNo);
            if (!alt) return;

            state.rebookingSelected = alt;

            try {
                const response = await fetch('/queue/reservations', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        flight_id: alt.flightNo,
                        passenger_name: state.currentFlight.passengerName,
                        passenger_phone: state.currentFlight.phoneLast4,
                        force_fail: false
                    })
                });

                if (response.ok) {
                    showToast("예약 요청이 접수되었습니다.", "success");
                    showToast("대체편 예약 처리가 진행 중입니다.", "info");

                    // Dec seat in local state visually
                    alt.remainingSeats = Math.max(0, alt.remainingSeats - 1);

                    // Launch timeline progress
                    startSimulatedRebooking();
                } else {
                    throw new Error();
                }
            } catch (e) {
                showToast("예약에 실패했습니다.", "error");
                showToast("잔여 좌석이 부족하거나 일시적인 처리 오류가 발생했습니다.", "error");
            }
        }

        function startSimulatedRebooking() {
            const modal = document.getElementById('modal-wrapper');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            
            let currentStep = 1;
            const steps = [
                '예약 요청 접수 완료',
                '좌석 확인 중',
                '중복 예약 여부 확인 중',
                '대체편 예약 확정 중',
                '예약 완료',
                '예약 완료 알림 발송'
            ];

            function renderModalSteps() {
                let html = `
                    <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-fade-in text-slate-850">
                        <div class="flex items-center gap-3 justify-center mb-6">
                            <i data-lucide="refresh-cw" class="w-5 h-5 text-blue-600 animate-spin"></i>
                            <h3 class="text-base font-bold text-slate-800">대체편 예약 변경 수속 중</h3>
                        </div>
                        <div class="flex flex-col gap-4">
                `;
                steps.forEach((st, idx) => {
                    const stepNum = idx + 1;
                    const isDone = currentStep > stepNum;
                    const isCur = currentStep === stepNum;
                    html += `
                        <div class="flex items-start gap-3 text-xs leading-normal">
                            <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0 border mt-0.5 ${
                                isDone ? 'bg-emerald-500 border-emerald-500 text-white' : 
                                isCur ? 'bg-blue-600 border-blue-600 text-white animate-pulse' : 
                                'bg-slate-50 border-slate-200 text-slate-400 font-bold'
                            }">
                                ${isDone ? '✓' : stepNum}
                            </div>
                            <div>
                                <h4 class="font-bold ${isCur ? 'text-blue-600' : isDone ? 'text-slate-800' : 'text-slate-400'}">${st}</h4>
                            </div>
                        </div>
                    `;
                });
                html += `</div></div>`;
                modal.innerHTML = html;
                lucide.createIcons();
            }

            renderModalSteps();
            const interval = setInterval(() => {
                currentStep++;
                if (currentStep <= steps.length) {
                    renderModalSteps();
                } else {
                    clearInterval(interval);
                    setTimeout(() => {
                        modal.classList.add('hidden');
                        modal.classList.remove('flex');

                        // Save rebooking item into Actions state
                        const newAct = {
                            id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
                            reservationNo: state.currentFlight.reservationNo,
                            type: 'REBOOK',
                            requestedAt: new Date().toLocaleString('ko-KR'),
                            status: 'BOOKED',
                            details: {
                                flightNo: state.rebookingSelected.flightNo,
                                routeFrom: state.currentFlight.routeFrom,
                                routeTo: state.currentFlight.routeTo,
                                departureTime: state.rebookingSelected.departureTime,
                                arrivalTime: state.rebookingSelected.arrivalTime,
                                nextSteps: '변경 항공편 출발 60분 전까지 공항에 도착해 주세요.'
                            }
                        };
                        state.userActions.unshift(newAct);
                        saveActions();
                        showToast(`대체편(${state.rebookingSelected.flightNo}) 예약 완료!`, 'success');
                        
                        state.selectedOption = 'none';
                        state.currentFlight = null;
                        state.activeTab = 'tracker';
                        render();
                    }, 500);
                }
            }, 850);
        }

        // Cancel rebooking action workflow from tracker list
        function cancelRebooking(actionId) {
            const modal = document.getElementById('modal-wrapper');
            modal.classList.remove('hidden');
            modal.classList.add('flex');

            const action = state.userActions.find(a => a.id === actionId);

            modal.innerHTML = `
                <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl relative animate-fade-in text-slate-850">
                    <h3 class="text-base font-bold text-slate-800">대체편 예약을 취소하시겠습니까?</h3>
                    <p class="text-xs text-slate-500 mt-1 pb-3 border-b border-slate-100">취소 확정 시 지정하신 대체 좌석 배정이 즉시 해제되며 새로운 정산 또는 선택이 필요합니다.</p>
                    
                    <div class="my-4 flex flex-col gap-2">
                        <label class="flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer hover:bg-slate-50">
                            <input type="radio" name="cancel-reason" value="시간이 맞지 않아요" checked class="text-blue-600">
                            <span>시간이 맞지 않아요</span>
                        </label>
                        <label class="flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer hover:bg-slate-50">
                            <input type="radio" name="cancel-reason" value="더 빠른 대체편을 선택하고 싶어요" class="text-blue-600">
                            <span>더 빠른 대체편을 선택하고 싶어요</span>
                        </label>
                        <label class="flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer hover:bg-slate-50">
                            <input type="radio" name="cancel-reason" value="일정이 전면 취소됐어요" class="text-blue-600">
                            <span>일정이 전면 취소됐어요</span>
                        </label>
                    </div>

                    <div class="flex gap-2 text-xs mt-4">
                        <button onclick="closeModal()" class="flex-1 h-10 rounded-lg bg-slate-100 font-bold hover:bg-slate-200">아니요, 유지</button>
                        <button onclick="executeCancelProcess('${actionId}')" class="flex-1 h-10 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold">네, 예약 취소</button>
                    </div>
                </div>
            `;
        }

        function executeCancelProcess(actionId) {
            const action = state.userActions.find(a => a.id === actionId);
            if (!action) return;

            let currentStep = 1;
            const steps = [
                '취소 요청 접수 완료',
                '예약 정보 확인 중',
                '대체편 예약 해제 중',
                '취소 확정 중',
                '취소 완료',
                '취소 완료 알림 발송'
            ];

            const modal = document.getElementById('modal-wrapper');

            function renderCancelSteps() {
                let html = `
                    <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-fade-in text-slate-850">
                        <div class="flex items-center gap-3 justify-center mb-6">
                            <i data-lucide="refresh-cw" class="w-5 h-5 text-rose-500 animate-spin"></i>
                            <h3 class="text-base font-bold text-slate-800">예약 취소 해제 절차 이행 중</h3>
                        </div>
                        <div class="flex flex-col gap-4">
                `;
                steps.forEach((st, idx) => {
                    const stepNum = idx + 1;
                    const isDone = currentStep > stepNum;
                    const isCur = currentStep === stepNum;
                    html += `
                        <div class="flex items-start gap-3 text-xs leading-normal">
                            <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0 border mt-0.5 ${
                                isDone ? 'bg-emerald-500 border-emerald-500 text-white' : 
                                isCur ? 'bg-rose-500 border-rose-500 text-white animate-pulse' : 
                                'bg-slate-50 border-slate-200 text-slate-400 font-bold'
                            }">
                                ${isDone ? '✓' : stepNum}
                            </div>
                            <div>
                                <h4 class="font-bold ${isCur ? 'text-rose-600' : isDone ? 'text-slate-800' : 'text-slate-400'}">${st}</h4>
                            </div>
                        </div>
                    `;
                });
                html += `</div></div>`;
                modal.innerHTML = html;
                lucide.createIcons();
            }

            renderCancelSteps();
            const timer = setInterval(() => {
                currentStep++;
                if (currentStep <= steps.length) {
                    renderCancelSteps();
                } else {
                    clearInterval(timer);
                    setTimeout(() => {
                        modal.classList.add('hidden');
                        modal.classList.remove('flex');
                        
                        // Update to CANCELLED state
                        action.status = 'CANCELLED';
                        action.type = 'CANCEL_REBOOK';
                        action.details = {
                            ...action.details,
                            cancelledAt: new Date().toLocaleString('ko-KR'),
                            nextSteps: '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.'
                        };
                        saveActions();
                        showToast("대체편 배정이 완전 취소되었습니다.", "success");
                        render();
                    }, 500);
                }
            }, 850);
        }

        function closeModal() {
            document.getElementById('modal-wrapper').classList.add('hidden');
        }

        // Delete completed actions history from tracker table
        function confirmTrashAction(actionId) {
            const action = state.userActions.find(a => a.id === actionId);
            if (!action) return;

            const modal = document.getElementById('modal-wrapper');
            modal.classList.remove('hidden');
            modal.classList.add('flex');

            modal.innerHTML = `
                <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl relative animate-fade-in text-slate-850">
                    <h3 class="text-base font-bold text-slate-800">처리 내역을 삭제하시겠습니까?</h3>
                    <p class="text-xs text-slate-400 mt-1">삭제 시 목록에서 지워지며, 완료 기록은 항공사 보안 시스템에 조치되어 유지 보장됩니다.</p>
                    
                    <div class="flex gap-2 text-xs mt-5">
                        <button onclick="closeModal()" class="flex-1 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold">취소</button>
                        <button onclick="executeTrashAction('${actionId}')" class="flex-1 h-10 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold">내역 삭제</button>
                    </div>
                </div>
            `;
        }

        function executeTrashAction(actionId) {
            state.userActions = state.userActions.filter(a => a.id !== actionId);
            saveActions();
            closeModal();
            showToast("처리 내역이 삭제되었습니다.", "success");
            render();
        }

        // Refund request action
        function triggerRefundSubmit() {
            const newAct = {
                id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
                reservationNo: state.currentFlight.reservationNo,
                type: 'REFUND',
                requestedAt: new Date().toLocaleString('ko-KR'),
                status: 'REFUNDED',
                details: {
                    flightNo: state.currentFlight.flightNo,
                    amount: state.currentFlight.refundAmount,
                    processedAt: new Date().toLocaleString('ko-KR'),
                    nextSteps: '환불은 기존 수취 하신 카드 결제 계좌로 면제 적용되어 귀속 지급 완료됩니다.'
                }
            };
            state.userActions.unshift(newAct);
            saveActions();
            showToast(`${state.currentFlight.refundAmount.toLocaleString()}원 수수료 제외 환불 처리 완료!`, 'success');
            
            state.selectedOption = 'none';
            state.currentFlight = null;
            state.activeTab = 'tracker';
            render();
        }

        // Waitlist action
        function triggerWaitlistSubmit() {
            const timeVal = document.querySelector('input[name="w-time"]:checked').value;
            const newAct = {
                id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
                reservationNo: state.currentFlight.reservationNo,
                type: 'WAITLIST',
                requestedAt: new Date().toLocaleString('ko-KR'),
                status: 'WAITLIST_REGISTERED',
                details: {
                    flightNo: state.currentFlight.flightNo,
                    timePreference: timeVal,
                    nextSteps: '좌석 매칭 검거 시 카카오 안내 카드로 보장 전송 우선 기각 배포합니다.'
                }
            };
            state.userActions.unshift(newAct);
            saveActions();
            showToast("선배정 시간대 대기열 등록 완료", "success");

            state.selectedOption = 'none';
            state.currentFlight = null;
            state.activeTab = 'tracker';
            render();
        }

        // Wheelchair action
        function triggerWheelchairSubmit(e) {
            e.preventDefault();
            const modal = document.getElementById('modal-wrapper');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            modal.innerHTML = `
                <div class="bg-white rounded-2xl p-6 max-w-xs text-center animate-fade-in shadow-xl text-slate-850">
                    <i data-lucide="refresh-cw" class="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4"></i>
                    <h3 class="font-bold text-sm">휠체어 전문 인솔 도우미 매치 중</h3>
                </div>
            `;
            lucide.createIcons();

            setTimeout(() => {
                const newAct = {
                    id: 'WHL-' + Math.floor(1000 + Math.random() * 9000),
                    reservationNo: state.currentFlight.reservationNo,
                    type: 'WHEELCHAIR',
                    requestedAt: new Date().toLocaleString('ko-KR'),
                    status: 'WHEELCHAIR_COMPLETED',
                    details: {
                        flightNo: state.currentFlight.flightNo,
                        wheelchairOption: state.wheelchairData.option,
                        nextSteps: '공항 현장 카운터 안내원 접수 완료 상태로 체크인 시 맞춤 요양 개시됩니다.'
                    }
                };
                state.userActions.unshift(newAct);
                saveActions();
                closeModal();
                showToast("보행 편의 휠체어 신청 접수 완료되었습니다.", "success");

                state.selectedOption = 'none';
                state.currentFlight = null;
                state.activeTab = 'tracker';
                render();
            }, 1200);
        }

        // Staff help SOS trigger
        function triggerStaffSubmit(e) {
            e.preventDefault();
            const cat = document.getElementById('staff-cat').value;
            const text = document.getElementById('staff-text').value;

            const newAct = {
                id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
                reservationNo: state.currentFlight.reservationNo,
                type: 'STAFF_HELP',
                requestedAt: new Date().toLocaleString('ko-KR'),
                status: 'SUPPORT_COMPLETED',
                details: {
                    category: cat,
                    message: text,
                    nextSteps: '도움 접수 검토 완료 상태로 역추적이 진행됩니다.'
                }
            };
            state.userActions.unshift(newAct);
            saveActions();
            showToast("맞춤 도우미 요청 접수 성공!", "success");

            state.selectedOption = 'none';
            state.currentFlight = null;
            state.activeTab = 'tracker';
            render();
        }

        // Render Master Screen Dynamic Router
        function render() {
            const container = document.getElementById('app-view-container');
            if (!container) return;

            // Update Tab Class State Visual Highlighting
            const tabs = ['lookup', 'tracker', 'help'];
            tabs.forEach(t => {
                const el = document.getElementById('nav-' + t);
                const mobEl = document.getElementById('mob-' + t);
                if (el) {
                    el.className = state.activeTab === t 
                        ? 'px-4 py-2 rounded-xl text-sm font-semibold bg-blue-650 bg-blue-600 text-white shadow-sm'
                        : 'px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer';
                }
                if (mobEl) {
                    mobEl.className = state.activeTab === t
                        ? 'flex flex-col items-center justify-center w-full h-full text-xs text-blue-600 font-bold'
                        : 'flex flex-col items-center justify-center w-full h-full text-xs text-slate-400 font-medium';
                }
            });

            // Tab 1: Lookup or Step flow selection router
            if (state.activeTab === 'lookup') {
                if (!state.currentFlight) {
                    // Search form
                    container.innerHTML = `
                        <div class="w-full max-w-lg mx-auto font-sans animate-fade-in">
                            <div class="text-center mb-6">
                                <h1 class="text-3xl font-extrabold font-display tracking-tight text-slate-800 mb-2">지연·결항 셀프 통제 케어</h1>
                                <p class="text-xs md:text-sm text-slate-450 text-slate-500">지원이 잡힌 스케줄의 대책 마련 수속을 비대면 셀프 수행하세요.</p>
                            </div>

                            <div class="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs">
                                <form onsubmit="submitLookupForm(event)" class="flex flex-col gap-4.5">
                                    <div class="flex flex-col gap-1.5">
                                        <label class="text-xs font-bold text-slate-600">예약번호 (6~8자리)</label>
                                        <input type="text" id="resNo" required placeholder="예: ABL2026, JEJU1004" class="h-11 px-3.5 rounded-xl border border-slate-202 border-slate-200 bg-slate-50/20 focus:bg-white text-sm font-semibold outline-none focus:border-blue-600 transition-colors uppercase">
                                    </div>
                                    <div class="flex flex-col gap-1.5">
                                        <label class="text-xs font-bold text-slate-600">탑승객 성함</label>
                                        <input type="text" id="passName" required placeholder="예: 김지훈" class="h-11 px-3.5 rounded-xl border border-slate-202 border-slate-200 bg-slate-50/20 focus:bg-white text-sm font-semibold outline-none focus:border-blue-600 transition-colors">
                                    </div>
                                    <div class="flex flex-col gap-1.5">
                                        <label class="text-xs font-bold text-slate-600">연락처 뒤 4자리</label>
                                        <input type="text" maxlength="4" id="phoneLast" required placeholder="예: 2026" class="h-11 px-3.5 rounded-xl border border-slate-202 border-slate-200 bg-slate-50/20 focus:bg-white text-sm font-mono outline-none focus:border-blue-600 transition-colors">
                                    </div>

                                    <button type="submit" class="h-12 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-sm">
                                        내 항공편 확인하기 <i data-lucide="arrow-right" class="w-4 h-4 ml-0.5"></i>
                                    </button>
                                </form>
                            </div>

                            <!-- Click helper for 시연 -->
                            <div class="bg-blue-50/40 border border-blue-100 p-4 rounded-xl mt-6">
                                <span class="text-xs font-bold text-blue-900 block mb-2.5">💡 발표 시연을 위한 원클릭 간편 입력 패널</span>
                                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    ${mockFlights.map(flight => `
                                        <button onclick="fillDemo('${flight.reservationNo}')" class="bg-white hover:bg-blue-50 p-2.5 rounded-xl border border-slate-200 text-left text-[11px] transition-colors cursor-pointer leading-tight">
                                            <span class="font-extrabold text-blue-600">${flight.reservationNo}</span>
                                            <span class="block text-slate-500 font-bold mt-0.5">${flight.passengerName} (${flight.phoneLast4})</span>
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    const fl = state.currentFlight;
                    if (state.selectedOption === 'none') {
                        // Choice Panel
                        container.innerHTML = `
                            <div class="w-full max-w-2xl mx-auto font-sans animate-fade-in text-slate-800">
                                <div class="flex items-center justify-between gap-4 mb-6">
                                    <h2 class="text-xl font-black text-slate-800 tracking-tight leading-none">예약 세역 정보 및 전격 조치 선택</h2>
                                    <button onclick="navigateHome()" class="px-3.5 h-9 border border-slate-200 bg-white rounded-xl text-xs font-semibold hover:bg-slate-50 cursor-pointer">이전 조회</button>
                                </div>

                                <div class="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 mb-5 flex flex-col gap-4 shadow-xs relative">
                                    <div class="flex justify-between items-center pb-3 border-b">
                                        <div>
                                            <span class="text-[10px] text-slate-400 block font-bold">FLIGHT NUMBER</span>
                                            <span class="font-extrabold text-blue-600 text-base">${fl.flightNo} (${fl.routeFrom} ✈️ ${fl.routeTo})</span>
                                        </div>
                                        <span class="px-2.5 py-1 text-[10px] font-black uppercase rounded ${
                                            fl.status === 'DELAYED' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-rose-50 text-rose-700 border border-rose-250'
                                        }">
                                            ${fl.status === 'DELAYED' ? '지연 지체' : '스케줄 결항'}
                                        </span>
                                    </div>

                                    <div class="grid grid-cols-2 gap-4 text-xs font-medium">
                                        <div>
                                            <span class="text-[10px] text-slate-450 text-slate-400 block mb-0.5">기존 출발 예정</span>
                                            <span class="text-sm font-extrabold text-slate-400 line-through">${fl.originalDeparture}</span>
                                        </div>
                                        <div>
                                            <span class="text-[10px] text-blue-600 block mb-0.5">변경 적용 출발</span>
                                            <span class="text-sm font-black text-blue-600">${fl.newDeparture || '출발 취소 (결항)'}</span>
                                        </div>
                                        <div class="col-span-2 bg-slate-50/50 p-3 rounded-lg border text-slate-505">
                                            <span class="font-bold">변경 원인 사유:</span> <span class="text-rose-600 font-extrabold">${fl.reason}</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <button onclick="selectOption('REBOOK')" class="bg-white p-5 rounded-xl border border-slate-200 text-left hover:border-blue-600 hover:shadow-sm cursor-pointer transition-all flex flex-col gap-2.5">
                                        <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><i data-lucide="refresh-cw" class="w-4.5 h-4.5"></i></div>
                                        <h3 class="text-xs font-extrabold text-slate-800">대체편 셀프 조치 예약</h3>
                                        <p class="text-[10.5px] text-slate-400 leading-normal">인근 편도 대체 스케줄의 빈 자리를 골라 무수수료 배정 예약 확정을 취합니다.</p>
                                    </button>

                                    <button onclick="selectOption('REFUND')" class="bg-white p-5 rounded-xl border border-slate-200 text-left hover:border-rose-600 hover:shadow-sm cursor-pointer transition-all flex flex-col gap-2.5">
                                        <div class="w-8 h-8 rounded-lg bg-rose-50 text-rose-650 text-rose-600 flex items-center justify-center"><i data-lucide="undo" class="w-4.5 h-4.5"></i></div>
                                        <h3 class="text-xs font-extrabold text-slate-800">전액 환불 신청</h3>
                                        <p class="text-[10.5px] text-slate-400 leading-normal">지연 배상에 따른 가용 구간 수수료 일체 면제 취소 정산서를 등록합니다.</p>
                                    </button>

                                    <button onclick="selectOption('WAITLIST')" class="bg-white p-5 rounded-xl border border-slate-200 text-left hover:border-emerald-600 hover:shadow-sm cursor-pointer transition-all flex flex-col gap-2.5">
                                        <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="calendar-check" class="w-4.5 h-4.5"></i></div>
                                        <h3 class="text-xs font-extrabold text-slate-800">차선 시간대 대기 등재</h3>
                                        <p class="text-[10.5px] text-slate-400 leading-normal">차선 스케줄에 잔여 좌석이 도출 시 실시간 자동 문자 선배정 기각을 예약합니다.</p>
                                    </button>

                                    <button onclick="selectOption('WHEELCHAIR')" class="bg-white p-5 rounded-xl border border-slate-200 text-left hover:border-blue-500 hover:shadow-sm cursor-pointer transition-all flex flex-col gap-2.5">
                                        <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><i data-lucide="accessibility" class="w-4.5 h-4.5"></i></div>
                                        <h3 class="text-xs font-extrabold text-slate-800">보행 도우미 휠체어 신청</h3>
                                        <p class="text-[10.5px] text-slate-400 leading-normal">공항 내 이동을 겪는 보살핌 수속을 위해 이동 인솔 휠체어를 전담 세팅 선조치합니다.</p>
                                    </button>
                                </div>
                            </div>
                        `;
                    } else if (state.selectedOption === 'REBOOK') {
                        // Alternative Listing (GET Alternatives integration)
                        const list = state.alternatives[fl.reservationNo] || [];
                        container.innerHTML = `
                            <div class="w-full max-w-2xl mx-auto font-sans animate-fade-in text-slate-800">
                                <div class="flex items-center justify-between mb-6">
                                    <div>
                                        <h3 class="text-lg font-black">실시간 대체 항공편 예약 조치</h3>
                                        <p class="text-xs text-slate-450 text-slate-400">대응 가능한 무료 스케줄 중 하나를 골라 변경하십시오.</p>
                                    </div>
                                    <button onclick="selectOption('none')" class="h-9 px-3.5 text-xs font-semibold rounded-xl bg-white border border-slate-200 cursor-pointer">이전</button>
                                </div>

                                <div class="flex flex-col gap-3">
                                    ${list.map(alt => `
                                        <div class="bg-white rounded-xl border border-slate-200 p-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                            <div>
                                                <div class="flex items-center gap-2">
                                                    <span class="text-xs font-extrabold text-slate-800">${alt.flightNo}</span>
                                                    <span class="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">지연 ${alt.delayHours}</span>
                                                </div>
                                                <div class="mt-2 text-xs flex gap-4 font-semibold text-slate-650 text-slate-600">
                                                    <span>출발: <b class="text-slate-800 font-bold">${alt.departureTime}</b></span>
                                                    <span>도착: <b class="text-slate-800 font-bold">${alt.arrivalTime}</b></span>
                                                </div>
                                            </div>
                                            <div class="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 border-t sm:border-0 pt-3 sm:pt-0">
                                                <span class="text-xs font-bold text-rose-600">${alt.remainingSeats}석 남음</span>
                                                <button onclick="rebookSubmit('${alt.flightNo}')" class="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer">예약 신청</button>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `;
                    } else if (state.selectedOption === 'REFUND') {
                        container.innerHTML = `
                            <div class="w-full max-w-lg mx-auto font-sans animate-fade-in text-slate-800">
                                <div class="flex items-center justify-between mb-5">
                                    <h3 class="text-base font-extrabold">전액 위약금 제외 환불 진행</h3>
                                    <button onclick="selectOption('none')" class="h-8 px-3 rounded-lg border text-xs cursor-pointer bg-white">이전</button>
                                </div>

                                <div class="bg-white border rounded-2xl p-6 flex flex-col gap-4">
                                    <div class="bg-slate-50 border p-4 rounded-xl text-xs flex flex-col gap-2.5">
                                        <div class="flex justify-between">
                                            <span>해약 대상기</span> <span class="font-extrabold text-slate-800">${fl.flightNo} (${fl.routeFrom}→${fl.routeTo})</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span>환불 한도 영수금액</span> <span class="font-black text-rose-600">${fl.refundAmount.toLocaleString()}원</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span>패널티 수수료 일체</span> <span class="font-extrabold text-emerald-600">0원 무수수료 면제</span>
                                        </div>
                                    </div>

                                    <button onclick="triggerRefundSubmit()" class="h-12 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold rounded-xl cursor-pointer">환불 요청서 전송 보장하기</button>
                                </div>
                            </div>
                        `;
                    } else if (state.selectedOption === 'WAITLIST') {
                        container.innerHTML = `
                            <div class="w-full max-w-lg mx-auto font-sans animate-fade-in text-slate-800">
                                <div class="flex items-center justify-between mb-5">
                                    <h3 class="text-base font-extrabold">차선대안 대기등록 수립</h3>
                                    <button onclick="selectOption('none')" class="h-8 px-3 rounded-lg border text-xs cursor-pointer bg-white">이전</button>
                                </div>

                                <div class="bg-white border rounded-2xl p-6 flex flex-col gap-5">
                                    <div>
                                        <span class="text-xs font-bold text-slate-650 block mb-2.5">희망 보장 시간대 선택</span>
                                        <div class="flex flex-col gap-2">
                                            <label class="flex items-center gap-2 text-xs p-3 rounded-lg border cursor-pointer hover:bg-slate-50">
                                                <input type="radio" name="w-time" value="오전 (06:00 ~ 12:00)" checked class="text-blue-600">
                                                오전 (06시 ~ 12시)
                                            </label>
                                            <label class="flex items-center gap-2 text-xs p-3 rounded-lg border cursor-pointer hover:bg-slate-50">
                                                <input type="radio" name="w-time" value="오후 (12:00 ~ 18:00)" class="text-blue-600">
                                                오후 (12시 ~ 18시)
                                            </label>
                                        </div>
                                    </div>

                                    <button onclick="triggerWaitlistSubmit()" class="h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl cursor-pointer">대기 명부 등재</button>
                                </div>
                            </div>
                        `;
                    } else if (state.selectedOption === 'WHEELCHAIR') {
                        // Wheelchair template
                        container.innerHTML = `
                            <div class="w-full max-w-lg mx-auto font-sans animate-fade-in text-slate-800">
                                <div class="flex items-center justify-between mb-5">
                                    <h3 class="text-base font-extrabold">보행 에스코트 도우미 이동 편의</h3>
                                    <button onclick="selectOption('none')" class="h-8 px-3 rounded-lg border text-xs cursor-pointer bg-white">이전</button>
                                </div>

                                <form onsubmit="triggerWheelchairSubmit(event)" class="bg-white border rounded-2xl p-6 flex flex-col gap-5">
                                    <div>
                                        <label class="text-xs font-bold text-slate-700 block mb-2">동행 연락 수단</label>
                                        <input type="tel" required value="010-****-${fl.phoneLast4}" class="w-full h-11 px-3 border rounded-lg text-sm bg-slate-50 outline-none">
                                    </div>

                                    <div>
                                        <label class="text-xs font-bold text-slate-700 block mb-2">도우미 및 카트 사유</label>
                                        <select id="wh-reason" onchange="state.wheelchairData.reason=this.value" class="w-full h-11 border rounded-lg px-2 text-xs bg-white">
                                            <option>장거리 보행 어려움</option>
                                            <option>일시적 다리 부상</option>
                                            <option>노약자 편의 조치</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label class="text-xs font-bold text-slate-700 block mb-2">원하시는 휠체어 종류</label>
                                        <select id="wh-opt" onchange="state.wheelchairData.option=this.value" class="w-full h-11 border rounded-lg px-2 text-xs bg-white">
                                            <option>공항 휠체어가 필요합니다</option>
                                            <option>개인 유모차 형식 휠체어를 이용합니다</option>
                                        </select>
                                    </div>

                                    <div class="bg-slate-50 p-3.5 rounded-lg border">
                                        <label class="flex items-start gap-2.5 text-xs text-slate-500 cursor-pointer select-none leading-relaxed">
                                            <input type="checkbox" required onchange="state.wheelchairData.consent=this.checked" class="w-4 h-4 text-blue-600 rounded mt-0.5">
                                            <span>개인정보 위탁조치 및 비대면 게이트 전달 연계 처리에 전격 동의합니다.</span>
                                        </label>
                                    </div>

                                    <button type="submit" class="h-12 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl cursor-pointer">도우미 서비스 접수 열기</button>
                                </form>
                            </div>
                        `;
                    } else if (state.selectedOption === 'STAFF_HELP') {
                        container.innerHTML = `
                            <div class="w-full max-w-lg mx-auto font-sans animate-fade-in text-slate-800">
                                <div class="flex items-center justify-between mb-5">
                                    <h3 class="text-base font-extrabold">현장 지원 SOS 수동 접수</h3>
                                    <button onclick="selectOption('none')" class="h-8 px-3 rounded-lg border text-xs cursor-pointer bg-white">이전</button>
                                </div>

                                <form onsubmit="triggerStaffSubmit(event)" class="bg-white border rounded-2xl p-6 flex flex-col gap-4">
                                    <div>
                                        <label class="text-xs font-bold block mb-1.5 text-slate-650">대응 요망 범주</label>
                                        <select id="staff-cat" class="w-full h-11 border rounded-lg px-2 text-xs bg-white">
                                            <option>유아 동반 케어</option>
                                            <option>단체 예약 티케팅</option>
                                            <option>환승 항공 수속 충돌</option>
                                            <option>기타 서면 문의 접수</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label class="text-xs font-bold block mb-1.5 text-slate-650">세부 사유 정보 기술</label>
                                        <textarea id="staff-text" required placeholder="조치 도우미에게 사전 확인 시킬 세부 사유를 적어주십시오." rows="4" class="w-full p-3.5 border rounded-lg text-xs leading-relaxed resize-none bg-slate-50/50 outline-none focus:bg-white"></textarea>
                                    </div>

                                    <button type="submit" class="h-12 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl cursor-pointer">카운터 우선 확인 SOS 송출</button>
                                </form>
                            </div>
                        `;
                    }
                }
            } 

            // Tab 2: Status tracker panel
            else if (state.activeTab === 'tracker') {
                const getActions = () => {
                    if (!state.trackerHasSearched) return [];
                    return state.userActions.filter(act => {
                        const mRes = act.reservationNo.toUpperCase() === state.trackerResNo.toUpperCase().trim();
                        const fl = mockFlights.find(f => f.reservationNo === act.reservationNo);
                        const mPhone = fl ? fl.phoneLast4 === state.trackerPhone.trim() : true;
                        return mRes && mPhone;
                    });
                };

                const actions = getActions();

                const getTypeStyle = (type) => {
                    switch (type) {
                        case 'REBOOK': return { label: '대체편 예약 완료', badge: 'bg-[#edeef0] text-[#031635] border border-slate-205' };
                        case 'CANCEL_REBOOK': return { label: '대체편 예약 취소', badge: 'bg-rose-50 text-rose-700 border border-rose-201' };
                        case 'REFUND': return { label: '환불 수속', badge: 'bg-rose-50 text-rose-700 border border-rose-105' };
                        case 'WAITLIST': return { label: '대기 등록', badge: 'bg-emerald-50 text-emerald-700 border border-emerald-100' };
                        case 'WHECHAIR':
                        case 'WHEELCHAIR': return { label: '휠체어 지원 신청', badge: 'bg-blue-50 text-blue-700 border border-blue-100' };
                        default: return { label: '현장 지원', badge: 'bg-slate-100 border text-slate-600' };
                    }
                };

                const isDeletable = (status) => {
                    const ok = ['CANCELLED', 'REFUNDED', 'WAITLIST_CANCELLED', 'SUPPORT_COMPLETED', 'WHEELCHAIR_COMPLETED', '취소 완료', '환불 완료', '대기 등록 취소 완료', '도움 요청 완료', '휠체어 지원 완료'];
                    return ok.includes(status);
                };

                const translateStatus = (st) => {
                    const map = {
                        'BOOKED': '예약 완료',
                        'CANCELLED': '취소 완료',
                        'REFUND_REQUESTED': '환불 요청 접수',
                        'REFUND_PROCESSING': '환불 처리중',
                        'REFUNDED': '환불 완료',
                        'WAITLIST_REGISTERED': '대기 등록 완료',
                        'WHEELCHAIR_COMPLETED': '휠체어 지원 완료',
                        'WHEELCHAIR_REQUESTED': '휠체어 지원 접수 완료',
                        'SUPPORT_COMPLETED': '도움 요청 완료',
                    };
                    return map[st] || st;
                };

                container.innerHTML = `
                    <div class="w-full max-w-4xl mx-auto font-sans text-slate-800 animate-fade-in">
                        <div class="text-center md:text-left mb-6">
                            <h2 class="text-2xl font-black text-slate-808 tracking-tight mb-1">인프라 요청 처리 상태 현황판</h2>
                            <p class="text-xs text-slate-400 font-semibold text-slate-500">대체 수급 및 환불 절차 등의 기 처리 상태를 지속 트래킹하십시오.</p>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                            <div class="bg-white border rounded-2xl p-5 shadow-xs flex flex-col gap-4">
                                <h3 class="text-xs font-bold text-slate-800 pb-2 border-b flex items-center gap-1.5">조회 조건</h3>
                                
                                <form onsubmit="event.preventDefault(); state.trackerHasSearched=true; render();" class="flex flex-col gap-3.5">
                                    <div>
                                        <label class="text-[10px] uppercase font-bold text-slate-400 block mb-1">예약번호 (6~8자리)</label>
                                        <input type="text" value="${state.trackerResNo}" oninput="state.trackerResNo=this.value.toUpperCase()" placeholder="예: ABL2026" required class="w-full h-10 px-3 text-xs border rounded-lg uppercase">
                                    </div>
                                    <div>
                                        <label class="text-[10px] uppercase font-bold text-slate-400 block mb-1">연락처 뒤 4자리</label>
                                        <input type="text" maxlength="4" value="${state.trackerPhone}" oninput="state.trackerPhone=this.value" placeholder="예: 2026" required class="w-full h-10 px-3 text-xs border rounded-lg">
                                    </div>

                                    <button type="submit" class="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer">기록 조회하기</button>
                                </form>

                                <div class="bg-slate-50 border p-3.5 rounded-xl text-[11px] text-slate-500 flex flex-col gap-1.5 leading-relaxed">
                                    <span class="font-bold text-slate-700">💡 보장 처리삭제 안내</span>
                                    <p class="text-slate-500">• 완료된 세역(과정완료 등)에 속한 카드만 안전하게 지울 수 있습니다.</p>
                                    <p class="text-slate-500">• 현재 진행 대기 중인 상태는 기각 취소 이행 전까지 보증 삭제할 수 없습니다.</p>
                                </div>
                            </div>

                            <div class="md:col-span-2 flex flex-col gap-4">
                                ${!state.trackerHasSearched ? `
                                    <div class="bg-white border text-center p-8 rounded-2xl text-slate-450 text-slate-400">
                                        조회 대상 예약정보와 고유 연락처를 넣고 시작하십시오.
                                    </div>
                                ` : actions.length === 0 ? `
                                    <div class="bg-white border text-center p-8 rounded-2xl text-slate-450 py-12 text-slate-400 flex flex-col items-center">
                                        <span class="text-base font-bold text-slate-705 block mb-1.5">일치하는 처리 내역이 비어 있습니다.</span>
                                        <p class="text-xs text-slate-400 mb-4">새로운 대체편 셀프 처리 또는 신청 요청을 등록하십시오.</p>
                                        <button onclick="navigateHome()" class="px-5 h-9 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer">예약 조회하러 가기</button>
                                    </div>
                                ` : actions.map(act => {
                                    const style = getTypeStyle(act.type);
                                    const deletable = isDeletable(act.status);
                                    return `
                                        <div class="bg-white rounded-xl border border-slate-202 border-slate-200 p-5 shadow-xs relative overflow-hidden">
                                            <div class="absolute left-0 top-0 bottom-0 w-1 ${act.status === 'CANCELLED' ? 'bg-rose-500' : 'bg-blue-600'}" />
                                            <div class="flex justify-between items-start mb-3">
                                                <div>
                                                    <span class="${style.badge} inline-block text-[9px] font-bold px-2 py-0.5 rounded-lg mb-1">${style.label}</span>
                                                    <h4 class="text-sm font-black text-slate-805">${translateStatus(act.status)}</h4>
                                                </div>
                                                <span class="text-[10px] font-mono text-slate-400">요청ID: ${act.id}</span>
                                            </div>

                                            <div class="bg-slate-50 border rounded-xl p-3 flex flex-col gap-2 text-xs font-semibold text-slate-600">
                                                <div class="flex justify-between">
                                                    <span>고객 기 수립지</span> <span>${act.reservationNo}</span>
                                                </div>
                                                <div class="flex justify-between">
                                                    <span>수시 접수 일자</span> <span class="font-mono">${act.requestedAt}</span>
                                                </div>
                                                ${act.details?.flightNo ? `
                                                    <div class="flex justify-between border-t border-dashed pt-2">
                                                        <span>조치 대상기명</span> <span class="text-blue-600">${act.details.flightNo}</span>
                                                    </div>
                                                ` : ''}
                                                ${act.details?.amount ? `
                                                    <div class="flex justify-between border-t border-dashed pt-2">
                                                        <span>환불 실 처리액</span> <span class="text-rose-600 font-extrabold">${act.details.amount.toLocaleString()}원</span>
                                                    </div>
                                                ` : ''}
                                                ${act.details?.cancelledAt ? `
                                                    <div class="flex justify-between border-t border-dashed pt-2">
                                                        <span>취소 승인 시각</span> <span class="font-mono text-slate-500">${act.details.cancelledAt}</span>
                                                    </div>
                                                ` : ''}
                                            </div>

                                            <div class="bg-blue-50/20 p-3 rounded-lg border border-blue-100/60 text-[10.5px] text-slate-500 mt-3.5 leading-relaxed">
                                                <span><b>행동 권고사항:</b> ${act.details?.nextSteps || '담당 부속 확인 절차가 배정되어 확인 수속을 행하고 있습니다.'}</span>
                                            </div>

                                            <!-- Cancel Alternative button (Only for active booking) -->
                                            ${act.type === 'REBOOK' && act.status === 'BOOKED' ? `
                                                <button onclick="cancelRebooking('${act.id}')" class="mt-4 w-full h-10 border border-rose-200 hover:border-rose-350 bg-white hover:bg-rose-50 text-rose-600 text-xs font-extrabold rounded-xl cursor-pointer">대체편 예약 취소하기</button>
                                            ` : ''}

                                            <!-- Deletion Trigger -->
                                            ${deletable ? `
                                                <button onclick="confirmTrashAction('${act.id}')" class="mt-3 w-full h-10 border border-slate-200 text-slate-505 font-bold text-xs rounded-xl bg-white hover:bg-slate-50 transition-all flex items-center justify-center gap-1 cursor-pointer">
                                                    🗑️ 기록 목록 내역 삭제
                                                </button>
                                            ` : ''}
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    </div>
                `;
            } 

            // Tab 3: Help static portal
            else if (state.activeTab === 'help') {
                container.innerHTML = `
                    <div class="w-full max-w-lg mx-auto font-sans animate-fade-in text-slate-800">
                        <div class="text-center mb-6">
                            <h2 class="text-2xl font-black">고객 수동 대응 SOS 접수</h2>
                            <p class="text-xs text-slate-500">도움이 필요하신 내용을 적어서 당사 지원 카운터로 SOS 전송하실 수 있습니다.</p>
                        </div>

                        <div class="bg-white border rounded-2xl p-6 text-center shadow-xs flex flex-col justify-center items-center py-10">
                            <div class="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                                <i data-lucide="headphones" class="w-7 h-7"></i>
                            </div>
                            <h3 class="text-base font-extrabold mb-1">인프라 대책 지원</h3>
                            <p class="text-xs text-slate-400 max-w-xs leading-normal">미리 예약 정보 및 실시간 지연·결항 조회 이력을 기반으로 도움 접수 처리를 개방합니다. 먼저 예약을 열어주십시오.</p>
                            
                            <button onclick="switchTab('lookup')" class="mt-5 px-6 h-10 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer">예약 조회 바로가기</button>
                        </div>
                    </div>
                `;
            }

            // Bind icons cleanly inside HTML elements dynamically
            lucide.createIcons();
        }

        // Global Event bindings
        window.addEventListener('DOMContentLoaded', () => {
            loadActions();
            initApp();
        });
    </script>
</body>
</html>
"""
