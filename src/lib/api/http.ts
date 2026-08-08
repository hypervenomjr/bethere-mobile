import type { ApiClient, AuthResult, DoorScanResult, RsvpSelection, VerifyCheckoutParams } from './client';
import type {
  Attendance,
  EventDetail,
  EventSummary,
  PlanningView,
  StaffingView,
  Payment,
} from './types';

/**
 * HttpApiClient — real backend adapter. NOT wired up yet; every method
 * throws. Selected automatically once EXPO_PUBLIC_API_URL is set (see
 * client.ts). Fill in with fetch() calls against `baseUrl` when the
 * backend exists.
 */
export class HttpApiClient implements ApiClient {
  constructor(private readonly baseUrl: string) {}

  private notConfigured(): never {
    throw new Error(`HttpApiClient not configured yet (baseUrl=${this.baseUrl})`);
  }

  signIn(_email: string, _password: string): Promise<AuthResult> {
    return this.notConfigured();
  }
  signUp(_email: string, _password: string, _name: string): Promise<AuthResult> {
    return this.notConfigured();
  }
  listOpenEvents(): Promise<EventSummary[]> {
    return this.notConfigured();
  }
  getEvent(_id: string): Promise<EventDetail> {
    return this.notConfigured();
  }
  rsvp(_eventId: string, _selection: RsvpSelection): Promise<Attendance> {
    return this.notConfigured();
  }
  myTickets(): Promise<Attendance[]> {
    return this.notConfigured();
  }
  getTicket(_attendanceId: string): Promise<Attendance> {
    return this.notConfigured();
  }
  myHostedEvents(): Promise<EventSummary[]> {
    return this.notConfigured();
  }
  getPlanningView(_eventId: string): Promise<PlanningView> {
    return this.notConfigured();
  }
  setAddonUnitCost(_eventId: string, _addonId: string, _unitCostPaise: number): Promise<PlanningView> {
    return this.notConfigured();
  }
  getStaffing(_eventId: string): Promise<StaffingView> {
    return this.notConfigured();
  }
  scanDoor(_eventId: string, _token: string): Promise<DoorScanResult> {
    return this.notConfigured();
  }
  createPaymentOrder(_attendanceId: string): Promise<Payment> {
    return this.notConfigured();
  }
  verifyCheckout(_params: VerifyCheckoutParams): Promise<Attendance> {
    return this.notConfigured();
  }
}
