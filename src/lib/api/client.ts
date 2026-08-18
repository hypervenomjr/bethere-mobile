import type {
  AccountType,
  AttendeeRef,
  Attendance,
  CostSummary,
  EventDetail,
  EventGuest,
  EventSummary,
  EventVisibility,
  PlanningView,
  StaffingView,
  Payment,
  User,
} from './types';
import { MockApiClient } from './mock';
import { HttpApiClient } from './http';

export interface AuthResult {
  token: string;
  user: User;
}

export interface RsvpSelection {
  tierId: string;
  addonIds: string[];
}

export type DoorScanStatus = 'admitted' | 'duplicate' | 'invalid';

export interface DoorScanResult {
  status: DoorScanStatus;
  guestName: string;
  selectionLabel?: string;
  scannedAt: string; // ISO 8601
  attendance?: Attendance;
}

export interface VerifyCheckoutParams {
  attendanceId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
}

export interface CreateEventInput {
  title: string;
  description: string;
  venue: string;
  startsAt: string; // ISO 8601
  endsAt: string; // ISO 8601
  visibility: EventVisibility;
  category?: string;
  currency?: string;
  budgetPaise?: number;
}
export interface AddTierInput {
  name: string;
  pricePaise: number;
  stock: number;
}
export interface AddAddonInput {
  name: string;
  type: string;
  pricePaise: number;
  unitCostPaise: number;
  stock: number;
}

/**
 * ApiClient — the single surface every screen talks to. Two adapters
 * implement it: MockApiClient (default, in-memory fixtures) and
 * HttpApiClient (stub, throws until a backend exists). Never call an
 * adapter directly from a screen — always import { api } from this file.
 */
export interface ApiClient {
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(email: string, password: string, name: string, phone: string, accountType: AccountType): Promise<AuthResult>;
  updateProfile(patch: { name?: string; email?: string; phone?: string }): Promise<User>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;

  listOpenEvents(): Promise<EventSummary[]>;
  getEvent(id: string): Promise<EventDetail>;
  rsvp(eventId: string, selection: RsvpSelection): Promise<Attendance>;
  myTickets(): Promise<Attendance[]>;
  getTicket(attendanceId: string): Promise<Attendance>;
  getBookingHistory(): Promise<Attendance[]>;

  myHostedEvents(): Promise<EventSummary[]>;
  getPlanningView(eventId: string): Promise<PlanningView>;
  setAddonUnitCost(eventId: string, addonId: string, unitCostPaise: number): Promise<PlanningView>;
  getStaffing(eventId: string): Promise<StaffingView>;
  setStaffRole(eventId: string, role: string, target: number): Promise<StaffingView>;
  removeStaffRole(eventId: string, role: string): Promise<StaffingView>;
  addStaff(eventId: string, userId: string, role: string): Promise<StaffingView>;
  removeStaff(eventId: string, userId: string, role: string): Promise<StaffingView>;
  compCrew(eventId: string, phone: string, role: string): Promise<StaffingView>;
  grantDoor(eventId: string, userId: string): Promise<StaffingView>;
  revokeDoor(eventId: string, userId: string): Promise<StaffingView>;
  getEventAttendees(eventId: string): Promise<AttendeeRef[]>;
  getCostSummary(eventId: string): Promise<CostSummary>;
  scanDoor(eventId: string, token: string): Promise<DoorScanResult>;
  manualCheckIn(eventId: string, attendanceId: string): Promise<DoorScanResult>;
  getGuests(eventId: string): Promise<EventGuest[]>;
  getDoorToken(attendanceId: string): Promise<{ payload: string; expiresAt: string }>;

  createPaymentOrder(attendanceId: string): Promise<Payment>;
  verifyCheckout(params: VerifyCheckoutParams): Promise<Attendance>;

  createEvent(input: CreateEventInput): Promise<{ id: string }>;
  addTier(eventId: string, input: AddTierInput): Promise<{ id: string }>;
  addAddon(eventId: string, input: AddAddonInput): Promise<{ id: string }>;
  publishEvent(eventId: string): Promise<{ id: string; status: string }>;
}

// Adapter selection: use the mock unless EXPO_PUBLIC_API_URL is set.
// (EXPO_PUBLIC_* env vars are inlined at build time by Expo/Metro.)
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

/** api — the bound ApiClient instance every screen/hook should import. */
export const api: ApiClient = apiUrl ? new HttpApiClient(apiUrl) : new MockApiClient();
