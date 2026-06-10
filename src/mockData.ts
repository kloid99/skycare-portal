import { FlightInfo, AlternativeFlight, UserActionState } from './types';

export const mockFlights: FlightInfo[] = [
  {
    reservationNo: 'ABL2026',
    passengerName: '김지훈',
    phoneLast4: '2026',
    flightNo: 'LCC728',
    routeFrom: '김포',
    routeTo: '제주',
    originalDeparture: '14:30',
    newDeparture: '17:10',
    status: 'DELAYED',
    reason: '항공기 연결 지연',
    refundAmount: 89000
  },
  {
    reservationNo: 'JEJU1004',
    passengerName: '박민서',
    phoneLast4: '1004',
    flightNo: 'LCC305',
    routeFrom: '김포',
    routeTo: '제주',
    originalDeparture: '11:15',
    newDeparture: '15:40',
    status: 'DELAYED',
    reason: '상대공항 기상 악화',
    refundAmount: 72000
  },
  {
    reservationNo: 'LCC7788',
    passengerName: '이도윤',
    phoneLast4: '7788',
    flightNo: 'LCC402',
    routeFrom: '인천',
    routeTo: '후쿠오카',
    originalDeparture: '09:10',
    status: 'CANCELLED',
    reason: '기상 악화 (태풍 영향)',
    refundAmount: 145000
  }
];

export const mockAlternatives: Record<string, AlternativeFlight[]> = {
  'ABL2026': [
    {
      flightNo: 'LCC912',
      departureTime: '18:20',
      arrivalTime: '19:30',
      remainingSeats: 4,
      delayHours: '3시간 50분'
    },
    {
      flightNo: 'LCC934',
      departureTime: '19:10',
      arrivalTime: '20:20',
      remainingSeats: 8,
      delayHours: '4시간 40분'
    },
    {
      flightNo: 'LCC958',
      departureTime: '21:00',
      arrivalTime: '22:10',
      remainingSeats: 12,
      delayHours: '6시간 30분'
    }
  ],
  'JEJU1004': [
    {
      flightNo: 'LCC831',
      departureTime: '16:50',
      arrivalTime: '17:55',
      remainingSeats: 2,
      delayHours: '5시간 35분'
    },
    {
      flightNo: 'LCC855',
      departureTime: '18:30',
      arrivalTime: '19:35',
      remainingSeats: 7,
      delayHours: '7시간 15분'
    }
  ],
  'LCC7788': [
    {
      flightNo: 'LCC501',
      departureTime: '내일 08:30',
      arrivalTime: '내일 09:50',
      remainingSeats: 3,
      delayHours: '다음날 출발 (23시간 20분 지연)'
    },
    {
      flightNo: 'LCC515',
      departureTime: '내일 10:45',
      arrivalTime: '내일 12:05',
      remainingSeats: 9,
      delayHours: '다음날 출발 (25시간 35분 지연)'
    }
  ]
};

// Initial state for processing status check
export const initialUserActions: UserActionState[] = [
  {
    id: 'REQ-001',
    reservationNo: 'ABL2026',
    type: 'REBOOK',
    requestedAt: '2026-06-10 14:10',
    status: 'BOOKED',
    details: {
      flightNo: 'LCC912',
      routeFrom: '김포',
      routeTo: '제주',
      departureTime: '18:20',
      arrivalTime: '19:30',
      nextSteps: '변경 항공편 출발 60분 전까지 공항에 도착해 주세요.'
    }
  },
  {
    id: 'REQ-002',
    reservationNo: 'ABL2026',
    type: 'CANCEL_REBOOK',
    requestedAt: '2026-06-10 14:10',
    status: 'CANCELLED',
    details: {
      flightNo: 'LCC934',
      routeFrom: '김포',
      routeTo: '제주',
      cancelledAt: '2026-06-10 15:20',
      nextSteps: '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.'
    }
  },
  {
    id: 'REQ-003',
    reservationNo: 'ABL2026',
    type: 'REFUND',
    requestedAt: '2026-06-10 15:00',
    status: 'REFUNDED',
    details: {
      flightNo: 'LCC728',
      routeFrom: '김포',
      routeTo: '제주',
      amount: 89000,
      processedAt: '2026-06-10 16:00',
      nextSteps: '환불은 기존 결제 수단으로 처리되었습니다.'
    }
  },
  {
    id: 'REQ-004',
    reservationNo: 'ABL2026',
    type: 'WHEELCHAIR',
    requestedAt: '2026-06-10 16:30',
    status: 'WHEELCHAIR_REQUESTED',
    details: {
      flightNo: 'LCC912',
      routeFrom: '김포',
      routeTo: '제주',
      wheelchairOption: '공항 휠체어가 필요합니다',
      assistanceScopes: ['체크인 카운터까지 이동 지원', '보안검색대 이동 지원'],
      nextSteps: '공항 도착 후 체크인 카운터에서 직원에게 신청 사실을 말씀해 주세요.'
    }
  },
  {
    id: 'REQ-8302',
    reservationNo: 'JEJU1004',
    type: 'CANCEL_REBOOK',
    requestedAt: '2026-06-10 14:05',
    status: 'CANCELLED',
    details: {
      flightNo: 'LCC934',
      routeFrom: '김포',
      routeTo: '제주',
      cancelledAt: '2026-06-10 15:20',
      nextSteps: '다른 대체편을 선택하거나 환불 요청을 진행할 수 있습니다.'
    }
  },
  {
    id: 'REQ-9944',
    reservationNo: 'LCC7788',
    type: 'REFUND',
    requestedAt: '2026-06-10 09:15',
    status: 'REFUND_PROCESSING',
    details: {
      flightNo: 'LCC402',
      routeFrom: '인천',
      routeTo: '후쿠오카',
      amount: 145000,
      nextSteps: '환불 요청 접수 상태입니다.'
    }
  }
];

export const cancelledReservations: string[] = ['JEJU1004'];

export const cancellationRequests: any[] = [
  {
    id: 'CAN-8021',
    reservationNo: 'JEJU1004',
    flightNo: 'LCC831',
    requestedAt: '2026-06-10 14:05',
    status: 'CANCELLED',
    reason: '시간이 맞지 않아요'
  }
];

export const cancellationReasons: string[] = [
  '더 빠른 항공편을 다시 선택하고 싶어요',
  '여행 일정을 취소했어요',
  '환불을 요청하고 싶어요',
  '시간이 맞지 않아요',
  '기타'
];

export const supportReasons: string[] = [
  '휠체어 이용 승객',
  '노약자',
  '일시적 부상',
  '장거리 보행 어려움',
  '기타'
];

export const assistanceScopes: string[] = [
  '체크인 카운터까지 이동 지원',
  '보안검색대 이동 지원',
  '탑승구까지 이동 지원',
  '항공기 탑승 지원',
  '도착 후 수하물 수취 구역까지 이동 지원',
  '환승 구간 이동 지원'
];

export const wheelchairOptions: string[] = [
  '공항 휠체어가 필요합니다',
  '개인 휠체어를 이용합니다',
  '직원의 보행 보조만 필요합니다'
];

export const wheelchairSupportRequests: any[] = [
  {
    id: 'WHL-5092',
    reservationNo: 'LCC7788',
    passengerName: '최승우',
    flightNo: 'LCC402',
    routeFrom: '인천',
    routeTo: '후쿠오카',
    originalDeparture: '09:10',
    supportTarget: '본인',
    supportReason: '일시적 부상',
    assistanceScopes: ['체크인 카운터까지 이동 지원', '보안검색대 이동 지원', '탑승구까지 이동 지원'],
    wheelchairOption: '공항 휠체어가 필요합니다',
    hasCompanion: false,
    requestedAt: '2026-06-10 10:15',
    status: 'SUPPORT_READY' // 지원 준비 완료
  }
];

