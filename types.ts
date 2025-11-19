export enum MemberType {
  MONTHLY = 'MONTHLY',
  PER_SESSION = 'PER_SESSION'
}

export enum VenueFeeType {
  ONE_TIME_30 = 'ONE_TIME_30', // 30% deduction upfront
  PER_10_SESSIONS = 'PER_10_SESSIONS' // Settle every 10 sessions globally
}

export interface Member {
  id: string;
  name: string;
  avatar: string; // URL or base64
  phone: string;
  type: MemberType;
  venueFeeType: VenueFeeType;
  totalSessions: number;
  remainingSessions: number;
  price: number; // Total payment amount
  paymentDate: string;
  notes: string;
  createdAt: number;
  currentCycleId: string; // To track renewals for summary reports
}

export interface TrainingRecord {
  id: string;
  memberId: string;
  memberName: string; // Denormalized for easier display
  memberAvatar: string;
  date: string;
  durationMinutes: number;
  muscleGroup: string;
  exercises: string[]; // List of exercise names
  photos: string[]; // URLs
  comment: string;
  venueFeeSettled: boolean; // 1 if settled, 0 if not
  venueFeeSettledDate?: string;
  cycleId: string; // Links to the member's cycle when this training happened
}

export interface MuscleCategory {
  name: string;
  exercises: string[];
}

export type ViewState = 'MEMBERS' | 'TRAINING' | 'FINANCE' | 'SHARE';
