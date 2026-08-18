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
  Addon,
  AttendeeRef,
  CostSummary,
  Attendance,
  EventDetail,
  EventSummary,
  PlanningAddonRow,
  PlanningTierRow,
  PlanningView,
  Payment,
  StaffingView,
  Tier,
  User,
} from './types';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// ---------------------------------------------------------------------------
// Mock controls — flip these from a debug menu to demo Loading/Empty/Error
// states without a server. Not exported through ApiClient; import directly:
//   import { mockControls } from '@/lib/api/mock';
//   mockControls.forceError = true;
// ---------------------------------------------------------------------------
export const mockControls = {
  forceError: false,
  forceEmpty: false,
  latencyMs: 400,
  reset() {
    this.forceError = false;
    this.forceEmpty = false;
    this.latencyMs = 400;
  },
};

// ---------------------------------------------------------------------------
// Fixtures (verbatim from the foundation brief)
// ---------------------------------------------------------------------------

const FIXTURE_USER: User = { id: 'u1', email: 'aarav@bethere.app', name: 'Aarav', phone: '+919000000001', accountType: 'attendee' };

const EVENT_ROOFTOP_DIWALI_ID = 'e1';
const EVENT_CRICKET_ID = 'e2';
const EVENT_DUNE_ID = 'e3';
const EVENT_POTLUCK_ID = 'e4';

const TIER_STANDING_ID = 't_standing';
const TIER_SEATED_ID = 't_seated';
const ADDON_BUFFET_ID = 'a_buffet';
const ADDON_BAR_ID = 'a_bar';

const FIXTURE_EVENTS: EventSummary[] = [
  {
    id: EVENT_ROOFTOP_DIWALI_ID,
    title: "Aarav's Rooftop Diwali",
    category: 'party',
    venue: 'Bandra rooftop',
    startsAt: '2026-08-08T19:30:00+05:30',
    goingCount: 48,
    fromPaise: 50000,
    visibility: 'public',
  },
  {
    id: EVENT_CRICKET_ID,
    title: 'Sunday Box Cricket',
    category: 'turf',
    venue: 'TurfXI Powai',
    startsAt: '2026-08-09T06:00:00+05:30',
    goingCount: 9,
    fromPaise: 25000,
    visibility: 'public',
    spots: { taken: 9, total: 12 },
  },
  {
    id: EVENT_DUNE_ID,
    title: 'Dune: Part Two IMAX',
    category: 'movie',
    venue: 'PVR Icon',
    startsAt: '2026-08-08T21:00:00+05:30',
    goingCount: 5,
    fromPaise: 70000,
    visibility: 'public',
  },
  {
    id: EVENT_POTLUCK_ID,
    title: 'Potluck & Poker',
    category: 'private',
    venue: "Someone's place",
    startsAt: '2026-08-14T20:00:00+05:30',
    goingCount: 0,
    fromPaise: 0,
    visibility: 'code_only',
  },
];

const TIERS_ROOFTOP_DIWALI: Tier[] = [
  {
    id: TIER_STANDING_ID,
    name: 'Standing',
    pricePaise: 0,
    stock: 40,
    remaining: 12,
    includedAddonIds: [],
  },
  {
    id: TIER_SEATED_ID,
    name: 'Seated',
    pricePaise: 50000,
    stock: 80,
    remaining: 32,
    includedAddonIds: [],
  },
];

const ADDONS_ROOFTOP_DIWALI: Addon[] = [
  {
    id: ADDON_BUFFET_ID,
    name: 'Diwali Buffet',
    type: 'food',
    pricePaise: 20000,
    unitCostPaise: 15000,
    stock: 100,
    remaining: 38,
  },
  {
    id: ADDON_BAR_ID,
    name: 'Open Bar',
    type: 'drink',
    pricePaise: 15000,
    unitCostPaise: 9000,
    stock: 100,
    remaining: 60,
  },
];

const EVENT_DETAILS: Record<string, EventDetail> = {
  [EVENT_ROOFTOP_DIWALI_ID]: {
    id: EVENT_ROOFTOP_DIWALI_ID,
    title: "Aarav's Rooftop Diwali",
    category: 'party',
    venue: 'Bandra rooftop',
    startsAt: '2026-08-08T19:30:00+05:30',
    visibility: 'public',
    status: 'published',
    description: 'Rooftop Diwali party — deck seating, dance floor standing, buffet + open bar add-ons.',
    tiers: TIERS_ROOFTOP_DIWALI,
    addons: ADDONS_ROOFTOP_DIWALI,
    fixedCosts: 1100000, // ₹11,000 (venue/DJ etc.) — plannedCost(38,000) - addon unit costs at planned volume
    budgetPaise: 4500000, // ₹45,000
  },
  [EVENT_CRICKET_ID]: {
    id: EVENT_CRICKET_ID,
    title: 'Sunday Box Cricket',
    category: 'turf',
    venue: 'TurfXI, Powai',
    startsAt: '2026-08-09T06:00:00+05:30',
    visibility: 'public',
    status: 'published',
    description: 'Early-morning box cricket — 12 spots, split the turf cost.',
    tiers: [
      { id: 'e2t1', name: 'Player spot', pricePaise: 25000, stock: 12, remaining: 3, includedAddonIds: [] },
    ],
    addons: [
      { id: 'e2a1', name: 'Bat & ball kit', type: 'merch', pricePaise: 10000, unitCostPaise: 6000, stock: 6, remaining: 4 },
    ],
    fixedCosts: 240000, // ₹2,400 turf slot
    budgetPaise: 300000,
  },
  [EVENT_DUNE_ID]: {
    id: EVENT_DUNE_ID,
    title: 'Dune: Part Two — IMAX',
    category: 'movie',
    venue: 'PVR Icon',
    startsAt: '2026-08-15T21:00:00+05:30',
    visibility: 'public',
    status: 'published',
    description: 'Group booking for the 9 PM IMAX show.',
    tiers: [
      { id: 'e3t1', name: 'IMAX seat', pricePaise: 70000, stock: 20, remaining: 15, includedAddonIds: [] },
    ],
    addons: [
      { id: 'e3a1', name: 'Popcorn combo', type: 'food', pricePaise: 45000, unitCostPaise: 28000, stock: 20, remaining: 16 },
    ],
    fixedCosts: 0,
    budgetPaise: 0,
  },
  [EVENT_POTLUCK_ID]: {
    id: EVENT_POTLUCK_ID,
    title: 'Potluck & Poker',
    category: 'private',
    venue: 'Aarav’s place',
    startsAt: '2026-08-14T20:00:00+05:30',
    visibility: 'code_only',
    status: 'published',
    description: 'Invite-only. Bring a dish, buy in for poker.',
    tiers: [
      { id: 'e4t1', name: 'Entry', pricePaise: 0, stock: 16, remaining: 8, includedAddonIds: [] },
    ],
    addons: [
      { id: 'e4a1', name: 'Poker buy-in', type: 'service', pricePaise: 50000, unitCostPaise: 0, stock: 16, remaining: 10 },
    ],
    fixedCosts: 0,
    budgetPaise: 0,
  },
};

// PlanningView for Aarav's Rooftop Diwali (verbatim from brief).
function buildPlanningView(): PlanningView {
  const tiers: PlanningTierRow[] = TIERS_ROOFTOP_DIWALI.map((t) => ({
    ...t,
    claimed: t.stock - t.remaining,
  }));
  const addons: PlanningAddonRow[] = [
    { ...ADDONS_ROOFTOP_DIWALI[0], claimed: 62, claimants: 62 },
    { ...ADDONS_ROOFTOP_DIWALI[1], claimed: 40, claimants: 40 },
  ];

  return {
    estimate: {
      plannedRevenue: 7500000, // ₹75,000
      committedRevenue: 4240000, // ₹42,400
      projectedRevenue: 7500000, // ₹75,000
      plannedCost: 3800000, // ₹38,000
      committedCost: 2690000, // ₹26,900
      projectedCost: 3800000, // ₹38,000
      coverage: 3700000, // +₹37,000
    },
    budgetPaise: 4500000, // ₹45,000
    budgetRemaining: 700000, // ₹7,000
    withinBudget: true,
    tiers,
    addons,
  };
}

function buildStaffingView(): StaffingView {
  return {
    roles: [
      { role: 'Server', target: 3, assigned: 2, short: 1 },
      { role: 'Guard', target: 1, assigned: 1, short: 0 },
      { role: 'Bartender', target: 2, assigned: 2, short: 0 },
    ],
    totalShort: 1,
    fullyStaffed: false,
    rsvped: 48,
    arrived: 12,
    doorGrants: [],
    members: [
      { userId: 'staff1', name: 'Server One', role: 'Server' },
      { userId: 'staff2', name: 'Server Two', role: 'Server' },
      { userId: 'staff3', name: 'Guard One', role: 'Guard' },
      { userId: 'staff4', name: 'Bartender One', role: 'Bartender' },
      { userId: 'staff5', name: 'Bartender Two', role: 'Bartender' },
    ],
  };
}

const FIXTURE_TICKET: Attendance = {
  id: 'att1',
  eventId: EVENT_ROOFTOP_DIWALI_ID,
  status: 'paid',
  selection: { tierId: TIER_SEATED_ID, addonIds: [ADDON_BUFFET_ID] },
  tokenSecret: 'demo-rotating-token-att1',
  checkedInAt: null,
  doorGranted: false,
};

// ---------------------------------------------------------------------------
// MockApiClient
// ---------------------------------------------------------------------------

/**
 * MockApiClient — in-memory ApiClient with realistic latency, backed by the
 * fixtures above. This is the default adapter (see client.ts) so every
 * screen renders with no server. Use `mockControls` to force error/empty
 * states while building/demoing a screen.
 */
export class MockApiClient implements ApiClient {
  private planningView: PlanningView = buildPlanningView();
  private readonly scannedTokens = new Set<string>();
  private readonly manualCheckedIn = new Set<string>();
  private readonly attendances: Attendance[] = [FIXTURE_TICKET];
  private currentUser: User = { ...FIXTURE_USER };
  private staffingView: StaffingView = buildStaffingView();
  private attendees: AttendeeRef[] = [
    { userId: 'staff1', name: 'Server One', phone: '+919000000001', checkedIn: true, paidOrFree: true },
    { userId: 'staff2', name: 'Server Two', phone: '+919000000002', checkedIn: true, paidOrFree: false },
    { userId: 'staff3', name: 'Guard One', phone: '+919000000003', checkedIn: true, paidOrFree: true },
    { userId: 'staff4', name: 'Bartender One', phone: '+919000000004', checkedIn: false, paidOrFree: true },
    { userId: 'staff5', name: 'Bartender Two', phone: '+919000000005', checkedIn: false, paidOrFree: false },
  ];
  private readonly myCreatedEventIds: string[] = [];

  private async latency() {
    await sleep(mockControls.latencyMs);
  }

  private throwIfForcedError() {
    if (mockControls.forceError) {
      throw new Error('Mock: forced error (mockControls.forceError = true)');
    }
  }

  async signIn(email: string, _password: string): Promise<AuthResult> {
    await this.latency();
    this.throwIfForcedError();
    this.currentUser = { ...FIXTURE_USER, email };
    return { token: `mock-token-${id('tok')}`, user: this.currentUser };
  }

  async signUp(email: string, _password: string, name: string, phone: string, accountType: AccountType): Promise<AuthResult> {
    await this.latency();
    this.throwIfForcedError();
    this.currentUser = { id: id('u'), email, name, phone, accountType };
    return { token: `mock-token-${id('tok')}`, user: this.currentUser };
  }

  async updateProfile(patch: { name?: string; email?: string; phone?: string }): Promise<User> {
    await this.latency();
    this.throwIfForcedError();
    if (patch.name !== undefined) this.currentUser = { ...this.currentUser, name: patch.name };
    if (patch.email !== undefined) this.currentUser = { ...this.currentUser, email: patch.email };
    if (patch.phone !== undefined) this.currentUser = { ...this.currentUser, phone: patch.phone };
    return this.currentUser;
  }

  async changePassword(_currentPassword: string, _newPassword: string): Promise<void> {
    await this.latency();
    this.throwIfForcedError();
  }

  async listOpenEvents(): Promise<EventSummary[]> {
    await this.latency();
    this.throwIfForcedError();
    if (mockControls.forceEmpty) return [];
    return FIXTURE_EVENTS;
  }

  async getEvent(eventId: string): Promise<EventDetail> {
    await this.latency();
    this.throwIfForcedError();
    const detail = EVENT_DETAILS[eventId];
    if (!detail) throw new Error(`Mock: no such event ${eventId}`);
    return detail;
  }

  async rsvp(eventId: string, selection: RsvpSelection): Promise<Attendance> {
    await this.latency();
    this.throwIfForcedError();
    const attendance: Attendance = {
      id: id('att'),
      eventId,
      status: 'reserved',
      selection,
      tokenSecret: `demo-rotating-token-${id('tok')}`,
      checkedInAt: null,
      doorGranted: false,
    };
    this.attendances.push(attendance);
    return attendance;
  }

  async myTickets(): Promise<Attendance[]> {
    await this.latency();
    this.throwIfForcedError();
    if (mockControls.forceEmpty) return [];
    return this.attendances;
  }

  async getBookingHistory(): Promise<Attendance[]> {
    await this.latency();
    this.throwIfForcedError();
    if (mockControls.forceEmpty) return [];
    return this.attendances;
  }

  async getTicket(attendanceId: string): Promise<Attendance> {
    await this.latency();
    this.throwIfForcedError();
    const found = this.attendances.find((a) => a.id === attendanceId);
    if (!found) throw new Error(`Mock: no such attendance ${attendanceId}`);
    return found;
  }

  async myHostedEvents(): Promise<EventSummary[]> {
    await this.latency();
    this.throwIfForcedError();
    if (mockControls.forceEmpty) return [];
    return FIXTURE_EVENTS.filter((e) => e.id === EVENT_ROOFTOP_DIWALI_ID || this.myCreatedEventIds.includes(e.id));
  }

  async getPlanningView(_eventId: string): Promise<PlanningView> {
    await this.latency();
    this.throwIfForcedError();
    return this.planningView;
  }

  async setAddonUnitCost(_eventId: string, addonId: string, unitCostPaise: number): Promise<PlanningView> {
    await this.latency();
    this.throwIfForcedError();
    const addons = this.planningView.addons.map((a) =>
      a.id === addonId ? { ...a, unitCostPaise } : a
    );
    const deltaPerUnit = addons.find((a) => a.id === addonId)!.unitCostPaise -
      this.planningView.addons.find((a) => a.id === addonId)!.unitCostPaise;
    const claimed = addons.find((a) => a.id === addonId)!.claimed;
    const committedDelta = deltaPerUnit * claimed;
    const stockRemaining = addons.find((a) => a.id === addonId)!.remaining;
    const projectedDelta = deltaPerUnit * (claimed + stockRemaining);

    this.planningView = {
      ...this.planningView,
      addons,
      estimate: {
        ...this.planningView.estimate,
        committedCost: this.planningView.estimate.committedCost + committedDelta,
        projectedCost: this.planningView.estimate.projectedCost + projectedDelta,
        coverage: this.planningView.estimate.coverage - projectedDelta,
      },
      budgetRemaining: this.planningView.budgetRemaining - projectedDelta,
      withinBudget:
        this.planningView.budgetPaise >= this.planningView.estimate.projectedCost + projectedDelta,
    };
    return this.planningView;
  }

  async getStaffing(_eventId: string): Promise<StaffingView> {
    await this.latency();
    this.throwIfForcedError();
    return this.staffingView;
  }

  private recomputeStaffing(): void {
    const roles = this.staffingView.roles.map((r) => {
      const assigned = this.staffingView.members.filter((m) => m.role === r.role).length;
      return { ...r, assigned, short: Math.max(0, r.target - assigned) };
    });
    const totalShort = roles.reduce((sum, role) => sum + role.short, 0);
    this.staffingView = { ...this.staffingView, roles, totalShort, fullyStaffed: totalShort === 0 };
  }

  async setStaffRole(_eventId: string, role: string, target: number): Promise<StaffingView> {
    await this.latency();
    const roles = this.staffingView.roles.filter((item) => item.role !== role);
    this.staffingView = { ...this.staffingView, roles: [...roles, { role, target, assigned: 0, short: target }] };
    this.recomputeStaffing();
    return this.staffingView;
  }

  async removeStaffRole(_eventId: string, role: string): Promise<StaffingView> {
    await this.latency();
    this.staffingView = { ...this.staffingView, roles: this.staffingView.roles.filter((item) => item.role !== role) };
    this.recomputeStaffing();
    return this.staffingView;
  }

  async addStaff(_eventId: string, userId: string, role: string): Promise<StaffingView> {
    await this.latency();
    this.throwIfForcedError();
    const attendee = this.attendees.find((item) => item.userId === userId);
    if (!attendee) throw new Error('Attendee not found');
    this.staffingView = {
      ...this.staffingView,
      members: [...this.staffingView.members, { userId, name: attendee.name, role }],
    };
    this.recomputeStaffing();
    return this.staffingView;
  }

  async compCrew(_eventId: string, phone: string, role: string): Promise<StaffingView> {
    await this.latency();
    const attendee = { userId: id('crew'), name: 'Crew member', phone, checkedIn: false, paidOrFree: true };
    this.attendees = [...this.attendees, attendee];
    return this.addStaff(_eventId, attendee.userId, role);
  }

  async grantDoor(_eventId: string, userId: string): Promise<StaffingView> {
    await this.latency();
    if (!this.attendees.find((attendee) => attendee.userId === userId)?.checkedIn) throw new Error('Attendee must be checked in to man the door');
    this.staffingView = { ...this.staffingView, doorGrants: Array.from(new Set([...this.staffingView.doorGrants, userId])) };
    return this.staffingView;
  }

  async revokeDoor(_eventId: string, userId: string): Promise<StaffingView> {
    await this.latency();
    this.staffingView = { ...this.staffingView, doorGrants: this.staffingView.doorGrants.filter((id) => id !== userId) };
    return this.staffingView;
  }

  async getEventAttendees(_eventId: string): Promise<AttendeeRef[]> { await this.latency(); return this.attendees; }

  async getCostSummary(_eventId: string): Promise<CostSummary> {
    await this.latency();
    return {
      rightNow: { revenue: 4240000, cost: 2690000, net: 1550000 },
      ifFull: { revenue: 7500000, cost: 3800000, net: 3700000 },
      planned: { revenue: 7500000, cost: 3800000, net: 3700000 },
      budget: 4500000,
      coveredBy: 700000,
    };
  }

  async removeStaff(_eventId: string, userId: string, role: string): Promise<StaffingView> {
    await this.latency();
    this.throwIfForcedError();
    this.staffingView = {
      ...this.staffingView,
      members: this.staffingView.members.filter((m) => !(m.userId === userId && m.role === role)),
    };
    this.recomputeStaffing();
    return this.staffingView;
  }

  async scanDoor(_eventId: string, token: string): Promise<DoorScanResult> {
    await this.latency();
    this.throwIfForcedError();
    const scannedAt = new Date().toISOString();
    if (this.scannedTokens.has(token)) {
      return {
        status: 'duplicate',
        guestName: 'Rahul Nair',
        scannedAt,
      };
    }
    this.scannedTokens.add(token);
    return {
      status: 'admitted',
      guestName: 'Priya Sharma',
      selectionLabel: 'Seated + Diwali Buffet',
      scannedAt,
      attendance: { ...FIXTURE_TICKET, status: 'checked_in', checkedInAt: scannedAt },
    };
  }

  async manualCheckIn(_eventId: string, attendanceId: string): Promise<DoorScanResult> {
    await this.latency();
    this.throwIfForcedError();
    const scannedAt = new Date().toISOString();
    if (this.manualCheckedIn.has(attendanceId)) {
      return { status: 'duplicate', guestName: 'Rahul Nair', scannedAt };
    }
    this.manualCheckedIn.add(attendanceId);
    return { status: 'admitted', guestName: 'Priya Sharma', selectionLabel: 'Seated + Diwali Buffet', scannedAt };
  }

  async getGuests(_eventId: string) {
    await this.latency();
    return [{ attendanceId: 'att1', userId: 'u1', name: this.currentUser.name, email: this.currentUser.email, phone: this.currentUser.phone, status: 'going' as const, checkedInAt: null, selectionLabel: 'Seated + Diwali Buffet' }];
  }

  async getDoorToken(attendanceId: string): Promise<{ payload: string; expiresAt: string }> {
    await this.latency();
    return { payload: `mock.${attendanceId}.${Math.floor(Date.now() / 30_000)}`, expiresAt: new Date(Date.now() + 30_000).toISOString() };
  }

  async createPaymentOrder(attendanceId: string): Promise<Payment> {
    await this.latency();
    this.throwIfForcedError();
    return {
      id: id('pay'),
      status: 'created',
      razorpayOrderId: `order_mock_${attendanceId}`,
      amountPaise: 70000,
    };
  }

  async verifyCheckout(params: VerifyCheckoutParams): Promise<Attendance> {
    await this.latency();
    this.throwIfForcedError();
    const found = this.attendances.find((a) => a.id === params.attendanceId);
    if (!found) throw new Error(`Mock: no such attendance ${params.attendanceId}`);
    found.status = 'paid';
    return found;
  }

  async createEvent(input: CreateEventInput): Promise<{ id: string }> {
    await this.latency();
    this.throwIfForcedError();
    const newId = id('e');
    EVENT_DETAILS[newId] = {
      id: newId,
      title: input.title,
      category: input.category ?? 'party',
      venue: input.venue,
      startsAt: input.startsAt,
      visibility: input.visibility,
      status: 'draft',
      description: input.description,
      tiers: [],
      addons: [],
      fixedCosts: 0,
      budgetPaise: input.budgetPaise ?? 0,
    };
    this.myCreatedEventIds.push(newId);
    return { id: newId };
  }

  async addTier(eventId: string, input: AddTierInput): Promise<{ id: string }> {
    await this.latency();
    this.throwIfForcedError();
    const event = EVENT_DETAILS[eventId];
    if (!event) throw new Error(`Mock: no such event ${eventId}`);
    const newId = id('t');
    event.tiers.push({ id: newId, name: input.name, pricePaise: input.pricePaise, stock: input.stock, remaining: input.stock, includedAddonIds: [] });
    return { id: newId };
  }

  async addAddon(eventId: string, input: AddAddonInput): Promise<{ id: string }> {
    await this.latency();
    this.throwIfForcedError();
    const event = EVENT_DETAILS[eventId];
    if (!event) throw new Error(`Mock: no such event ${eventId}`);
    const newId = id('a');
    event.addons.push({
      id: newId,
      name: input.name,
      type: input.type,
      pricePaise: input.pricePaise,
      unitCostPaise: input.unitCostPaise,
      stock: input.stock,
      remaining: input.stock,
    });
    return { id: newId };
  }

  async publishEvent(eventId: string): Promise<{ id: string; status: string }> {
    await this.latency();
    this.throwIfForcedError();
    const event = EVENT_DETAILS[eventId];
    if (!event) throw new Error(`Mock: no such event ${eventId}`);
    if (event.tiers.length < 1) throw new Error('cannot publish: needs at least one tier');
    event.status = 'published';
    FIXTURE_EVENTS.push({
      id: event.id,
      title: event.title,
      category: event.category,
      venue: event.venue,
      startsAt: event.startsAt,
      goingCount: 0,
      fromPaise: event.tiers.length ? Math.min(...event.tiers.map((t) => t.pricePaise)) : 0,
      visibility: event.visibility,
    });
    return { id: event.id, status: event.status };
  }

}
