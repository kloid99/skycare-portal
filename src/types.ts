/**
 * Types definition for Flight Self-Service Portal
 */

export type FlightStatus = 'DELAYED' | 'CANCELLED';

export interface FlightInfo {
  reservationNo: string;
  passengerName: string;
  phoneLast4: string;
  flightNo: string;
  routeFrom: string;
  routeTo: string;
  originalDeparture: string;
  newDeparture?: string;
  status: FlightStatus;
  reason: string;
  refundAmount: number;
}

export interface AlternativeFlight {
  flightNo: string;
  departureTime: string;
  arrivalTime: string;
  remainingSeats: number;
  delayHours: string;
}

export type ProcessingStatus = 
  | 'RESERVATION_RECEIVED' // 예약 요청 접수 완료
  | 'SEAT_CHECKING'        // 좌석 확인 중
  | 'CHECKING_DUPLICATES'  // 중복 예약 여부 확인 중
  | 'CONFIRMING'           // 대체편 예약 확정 중
  | 'COMPLETED'            // 예약 완료
  | 'NOTIFIED';            // 예약 완료 알림 발송

export type UserActionType = 'REBOOK' | 'REFUND' | 'WAITLIST' | 'STAFF_HELP' | 'CANCEL_REBOOK' | 'WHEELCHAIR';

export interface UserActionState {
  id: string;
  reservationNo: string;
  type: UserActionType;
  requestedAt: string;
  status: string; // "처리 완료", "환불 처리중", "대기 등록 완료", "직원 확인 대기중"
  details: any; // Dynamic info based on type
}
