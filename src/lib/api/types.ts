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
  doorGranted: boolean;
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
  target: number;
  assigned: number;
  short: number;
}

export interface StaffMember {
  userId: string;
  name: string;
  role: string;
}

export interface StaffingView {
  roles: StaffingRole[];
  totalShort: number;
  fullyStaffed: boolean;
  rsvped: number;
  arrived: number;
  members: StaffMember[];
  doorGrants: string[]; // userIds granted door-scan access
}

export interface AttendeeRef {
  userId: string;
  name: string;
  phone: string | null;
  checkedIn: boolean;
  paidOrFree: boolean;
}

export interface CostBlock {
  revenue: number;
  cost: number;
  net: number;
}

export interface CostSummary {
  rightNow: CostBlock;
  ifFull: CostBlock;
  planned: CostBlock;
  budget: number | null;
  coveredBy: number | null; // budget (cost ceiling) minus projected cost; >=0 = within budget
}

export type PaymentStatus = 'created' | 'paid' | 'failed';

export interface Payment {
  id: string;
  status: PaymentStatus;
  razorpayOrderId: string;
  amountPaise: number;
}
