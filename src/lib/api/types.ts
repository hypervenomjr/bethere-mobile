/**
 * Domain types mirroring the backend. All money fields are integer paise
 * (1 rupee = 100 paise). Never use floats for money — render with <Money>.
 */

export type AccountType = 'host' | 'attendee';

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  accountType: AccountType;
}

export type EventCategory = 'party' | 'turf' | 'movie' | 'private' | string;
export type EventVisibility = 'public' | 'code_only';
export type EventStatus = 'draft' | 'published' | 'closed' | 'cancelled';

export interface EventSummary {
  id: string;
  title: string;
  category: EventCategory;
  venue: string;
  startsAt: string; // ISO 8601
  goingCount: number;
  fromPaise: number;
  visibility: EventVisibility;
  spots?: { taken: number; total: number };
}

export interface Tier {
  id: string;
  name: string;
  pricePaise: number;
  stock: number;
  remaining: number;
  includedAddonIds: string[];
}

export type AddonType = 'food' | 'drink' | 'merch' | 'service' | string;

export interface Addon {
  id: string;
  name: string;
  type: AddonType;
  pricePaise: number;
  unitCostPaise: number;
  stock: number;
  remaining: number;
}

export interface EventDetail {
  id: string;
  title: string;
  category: EventCategory;
  venue: string;
  startsAt: string;
  visibility: EventVisibility;
  status: EventStatus;
  description?: string;
  tiers: Tier[];
  addons: Addon[];
  fixedCosts: number;
  budgetPaise: number;
}

export type AttendanceStatus = 'reserved' | 'paid' | 'checked_in' | 'cancelled';

export interface AttendanceSelection {
  tierId: string;
  addonIds: string[];
}

export interface Attendance {
  id: string;
  eventId: string;
  status: AttendanceStatus;
  selection: AttendanceSelection;
  tokenSecret: string;
  checkedInAt: string | null;
}

export interface EventGuest {
  attendanceId: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  status: 'going' | 'waitlisted' | 'cancelled';
  checkedInAt: string | null;
  selectionLabel: string;
}

export interface EstimateBreakdown {
  plannedRevenue: number;
  committedRevenue: number;
  projectedRevenue: number;
  plannedCost: number;
  committedCost: number;
  projectedCost: number;
  coverage: number;
}

export interface PlanningTierRow extends Tier {
  claimed: number;
}

export interface PlanningAddonRow extends Addon {
  claimed: number;
  claimants: number;
}

export interface PlanningView {
  estimate: EstimateBreakdown;
  budgetPaise: number;
  budgetRemaining: number;
  withinBudget: boolean;
  tiers: PlanningTierRow[];
  addons: PlanningAddonRow[];
}

export interface StaffingRole {
  role: string;
  oneStaffPerGuests: number;
  required: number;
  assigned: number;
  shortfall: number;
}

export interface StaffMember {
  userId: string;
  name: string;
  role: string;
}

export interface StaffingView {
  committedGuests: number;
  roles: StaffingRole[];
  totalShortfall: number;
  fullyStaffed: boolean;
  members: StaffMember[];
}

export type PaymentStatus = 'created' | 'paid' | 'failed';

export interface Payment {
  id: string;
  status: PaymentStatus;
  razorpayOrderId: string;
  amountPaise: number;
}
