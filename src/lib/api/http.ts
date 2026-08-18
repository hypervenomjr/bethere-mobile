import * as SecureStore from 'expo-secure-store';
import type {
  ApiClient,
  AuthResult,
  DoorScanResult,
  RsvpSelection,
  VerifyCheckoutParams,
  CreateEventInput,
  AddTierInput,
  AddAddonInput,
} from './client';
import type {
  AccountType,
  AttendeeRef,
  Attendance,
  CostSummary,
  EventDetail,
  EventGuest,
  EventSummary,
  PlanningView,
  StaffingView,
  Payment,
  User,
} from './types';

const SESSION_KEY = 'bethere.session';

/**
 * HttpApiClient — talks to the BeThere dev/real backend over JSON. The dev
 * server (src/server/dev-server.ts in the backend repo) returns exactly these
 * DTO shapes, so responses need no remapping. The bearer token is read from
 * expo-secure-store (written by useSession on sign-in).
 */
export class HttpApiClient implements ApiClient {
  constructor(private readonly baseUrl: string) {}

  private async token(): Promise<string | null> {
    try {
      const raw = await SecureStore.getItemAsync(SESSION_KEY);
      return raw ? (JSON.parse(raw).token as string) : null;
    } catch {
      return null;
    }
  }

  private async request<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const tok = await this.token();
    if (tok) headers.Authorization = `Bearer ${tok}`;
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, {
        method: init?.method ?? 'GET',
        headers,
        body: init?.body != null ? JSON.stringify(init.body) : undefined,
      });
    } catch {
      throw new Error('Network error — is the backend running?');
    }
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error(data?.error ?? `Request failed (${res.status})`);
    return data as T;
  }

  signIn(email: string, password: string): Promise<AuthResult> {
    return this.request('/auth/sign-in', { method: 'POST', body: { email, password } });
  }
  signUp(email: string, password: string, name: string, phone: string, accountType: AccountType): Promise<AuthResult> {
    return this.request('/auth/sign-up', { method: 'POST', body: { email, password, name, phone, accountType } });
  }
  updateProfile(patch: { name?: string; email?: string; phone?: string }): Promise<User> {
    return this.request('/me', { method: 'PATCH', body: patch });
  }
  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return this.request('/me/password', { method: 'POST', body: { currentPassword, newPassword } });
  }

  listOpenEvents(): Promise<EventSummary[]> {
    return this.request('/events');
  }
  getEvent(id: string): Promise<EventDetail> {
    return this.request(`/events/${id}`);
  }
  rsvp(eventId: string, selection: RsvpSelection): Promise<Attendance> {
    return this.request(`/events/${eventId}/rsvp`, { method: 'POST', body: selection });
  }
  myTickets(): Promise<Attendance[]> {
    return this.request('/tickets');
  }
  getTicket(attendanceId: string): Promise<Attendance> {
    return this.request(`/tickets/${attendanceId}`);
  }
  getBookingHistory(): Promise<Attendance[]> {
    return this.request('/tickets/history');
  }

  myHostedEvents(): Promise<EventSummary[]> {
    return this.request('/host/events');
  }
  getPlanningView(eventId: string): Promise<PlanningView> {
    return this.request(`/events/${eventId}/planning`);
  }
  setAddonUnitCost(eventId: string, addonId: string, unitCostPaise: number): Promise<PlanningView> {
    return this.request(`/events/${eventId}/addons/${addonId}/unit-cost`, { method: 'POST', body: { unitCostPaise } });
  }
  getStaffing(eventId: string): Promise<StaffingView> {
    return this.request(`/events/${eventId}/staffing`);
  }
  setStaffRole(eventId: string, role: string, target: number): Promise<StaffingView> {
    return this.request(`/events/${eventId}/staff-roles`, { method: 'PUT', body: { role, target } });
  }
  removeStaffRole(eventId: string, role: string): Promise<StaffingView> {
    return this.request(`/events/${eventId}/staff-roles/${encodeURIComponent(role)}`, { method: 'DELETE' });
  }
  addStaff(eventId: string, userId: string, role: string): Promise<StaffingView> {
    return this.request(`/events/${eventId}/staff`, { method: 'POST', body: { userId, role } });
  }
  removeStaff(eventId: string, userId: string, role: string): Promise<StaffingView> {
    return this.request(`/events/${eventId}/staff/remove`, { method: 'POST', body: { userId, role } });
  }
  compCrew(eventId: string, phone: string, role: string): Promise<StaffingView> {
    return this.request(`/events/${eventId}/crew/comp`, { method: 'POST', body: { phone, role } });
  }
  grantDoor(eventId: string, userId: string): Promise<StaffingView> {
    return this.request(`/events/${eventId}/door-grants`, { method: 'POST', body: { userId } });
  }
  revokeDoor(eventId: string, userId: string): Promise<StaffingView> {
    return this.request(`/events/${eventId}/door-grants/${userId}`, { method: 'DELETE' });
  }
  async getEventAttendees(eventId: string): Promise<AttendeeRef[]> {
    const response = await this.request<{ attendees: AttendeeRef[] }>(`/events/${eventId}/attendees`);
    return response.attendees;
  }
  getCostSummary(eventId: string): Promise<CostSummary> {
    return this.request(`/events/${eventId}/cost-summary`);
  }
  scanDoor(eventId: string, token: string): Promise<DoorScanResult> {
    return this.request(`/events/${eventId}/door/scan`, { method: 'POST', body: { payload: token } });
  }
  manualCheckIn(eventId: string, attendanceId: string): Promise<DoorScanResult> {
    return this.request(`/events/${eventId}/checkin/manual`, { method: 'POST', body: { attendanceId } });
  }
  getGuests(eventId: string): Promise<EventGuest[]> { return this.request(`/events/${eventId}/guests`); }
  getDoorToken(attendanceId: string): Promise<{ payload: string; expiresAt: string }> { return this.request(`/tickets/${attendanceId}/door-token`); }

  createPaymentOrder(attendanceId: string): Promise<Payment> {
    return this.request('/payments/order', { method: 'POST', body: { attendanceId } });
  }
  verifyCheckout(params: VerifyCheckoutParams): Promise<Attendance> {
    return this.request('/payments/verify', { method: 'POST', body: params });
  }

  createEvent(input: CreateEventInput): Promise<{ id: string }> {
    return this.request('/events', { method: 'POST', body: input });
  }
  addTier(eventId: string, input: AddTierInput): Promise<{ id: string }> {
    return this.request(`/events/${eventId}/tiers`, { method: 'POST', body: input });
  }
  addAddon(eventId: string, input: AddAddonInput): Promise<{ id: string }> {
    return this.request(`/events/${eventId}/addons`, { method: 'POST', body: input });
  }
  publishEvent(eventId: string): Promise<{ id: string; status: string }> {
    return this.request(`/events/${eventId}/publish`, { method: 'POST' });
  }
}
