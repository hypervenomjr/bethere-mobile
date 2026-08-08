import type {
  AccountType,
  Attendance,
  EventDetail,
  EventSummary,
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

/**
 * ApiClient — the single surface every screen talks to. Two adapters
 * implement it: MockApiClient (default, in-memory fixtures) and
 * HttpApiClient (stub, throws until a backend exists). Never call an
 * adapter directly from a screen — always import { api } from this file.
 */
export interface ApiClient {
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(email: string, password: string, name: string, accountType: AccountType): Promise<AuthResult>;
  updateProfile(patch: { name?: string; email?: string }): Promise<User>;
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
  addStaff(eventId: string, email: string, role: string): Promise<StaffingView>;
  removeStaff(eventId: string, userId: string, role: string): Promise<StaffingView>;
  scanDoor(eventId: string, token: string): Promise<DoorScanResult>;

  createPaymentOrder(attendanceId: string): Promise<Payment>;
  verifyCheckout(params: VerifyCheckoutParams): Promise<Attendance>;
}

// Adapter selection: use the mock unless EXPO_PUBLIC_API_URL is set.
// (EXPO_PUBLIC_* env vars are inlined at build time by Expo/Metro.)
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

/** api — the bound ApiClient instance every screen/hook should import. */
export const api: ApiClient = apiUrl ? new HttpApiClient(apiUrl) : new MockApiClient();
