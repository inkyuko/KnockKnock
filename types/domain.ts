export type Role = "parent" | "kid";
export type MissionStatus = "draft" | "open" | "submitted" | "approved" | "rejected" | "expired";
export type Frequency = "daily" | "weekly" | "once";
export type SubmissionReviewStatus = "pending" | "approved" | "rejected";
export type RedemptionStatus = "requested" | "confirmed";
export type TransactionType = "spend" | "earn" | "refund";
export type DayOfWeek = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type AcademyCategory = "art" | "music" | "sports" | "study" | "etc";
export type ScheduleEventType = "school" | "afterschool" | "academy" | "activity" | "transit" | "pickup" | "routine";
export type EventExceptionKind = "time_change" | "added" | "cancelled";
export type CheckStatus = "done" | "missed";
export type ConflictType = "pickup_overlap" | "tight_transition";

export interface UserProfile {
  id: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  pointsReward: number;
  dueAt: string;
  frequency: Frequency;
  status: MissionStatus;
  createdBy: string;
  assignedTo?: string[];
}

export interface MissionSubmission {
  id: string;
  missionId: string;
  kidId: string;
  evidenceUri: string;
  note?: string;
  status: SubmissionReviewStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewerId?: string;
  reviewNote?: string;
}

export interface RewardCoupon {
  id: string;
  title: string;
  description: string;
  costPoints: number;
  stock: number;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
}

export interface RewardRedemption {
  id: string;
  couponId: string;
  kidId: string;
  status: RedemptionStatus;
  requestedAt: string;
  approvedAt?: string;
  reviewedBy?: string;
}

export interface PointTransaction {
  id: string;
  kidId: string;
  type: TransactionType;
  amount: number;
  description: string;
  missionId?: string;
  submissionId?: string;
  redemptionId?: string;
  createdAt: string;
}

export interface Child {
  id: string;
  name: string;
  grade?: string;
  birthYear?: number;
  defaultDropoffTime?: string;
  defaultDismissalByDay?: Partial<Record<DayOfWeek, string>>;
}

export interface Place {
  id: string;
  name: string;
  locationMemo?: string;
}

export interface Academy {
  id: string;
  name: string;
  category: AcademyCategory;
  address?: string;
  contact?: string;
  memo?: string;
  defaultTransitMinutes?: number;
  shuttleEnabled?: boolean;
  defaultPickupPlaceId?: string;
}

export interface RepeatRule {
  type: "weekly";
  daysOfWeek: DayOfWeek[];
}

export interface EventException {
  date: string;
  kind: EventExceptionKind;
  startTime?: string;
  endTime?: string;
  note?: string;
}

export interface ScheduleEvent {
  id: string;
  childId: string;
  type: ScheduleEventType;
  title: string;
  startTime: string;
  endTime?: string;
  dayOfWeek?: DayOfWeek;
  date?: string;
  repeatRule?: RepeatRule;
  exceptions?: EventException[];
  academyId?: string;
  placeId?: string;
  linkedEventId?: string;
  constraints?: string;
  color?: string;
}

export type RoutineRule =
  | { kind: "daily" }
  | { kind: "daysOfWeek"; days: DayOfWeek[] }
  | { kind: "timesPerWeek"; times: number };

export interface RoutineItem {
  id: string;
  childId: string;
  title: string;
  rule: RoutineRule;
  pausedDuringVacation?: boolean;
}

export interface ScheduleCheckLog {
  id: string;
  targetType: "event" | "routine";
  targetId: string;
  date: string;
  status: CheckStatus;
  actor: Role;
}

export interface ScheduleConflict {
  id: string;
  type: ConflictType;
  day: DayOfWeek;
  message: string;
  childIds: string[];
}
