# FOUNDATION.md — BeThere Mobile

> **Current-state note (2026-08-09):** This document predates the account-type split and should not be treated as a complete route inventory. `accountType` is fixed (`host` or `attendee`); there is no `useMode` or mode toggle. The Staffing V2 contract below is current.

This is the contract for building screens. It documents every exported
primitive, hook, store, and API method. **Screen-builders should read only
this file** — not the source — to know what's available and how to call it.

No feature screens exist yet; every route under `app/` is a placeholder
(`<PlaceholderScreen title="..." />`). Build real screens by replacing the
contents of the route file, keeping the file path unchanged so navigation
keeps working.

---

## 1. Design tokens — `src/theme/tokens.ts`

```ts
type SkinName = 'attendee' | 'host';
skins: Record<SkinName, Skin>            // Skin = { name, canvas, surface, surfaceAlt, ink, muted, line, accent, accentInk, chip, bar, barGhost }
semantic: { good, warn, crit, critChip, warnChip, bezel }
radii: { sm:12, md:15, lg:18, xl:20, pill:999 }
space: { xs:4, sm:8, md:12, lg:16, xl:20, xxl:24 }
fonts.sans: { r, m, sb, b, xb }           // PlusJakartaSans_* family names
fonts.mono: { r, m, b }                   // JetBrainsMono_* family names
```

Never hardcode a hex color anywhere else in the app — import tokens via
`useTokens()` / `useSkin()` (below).

**Attendee skin**: canvas `#FFFBF8`, accent `#FB4E28` (warm ember).
**Host skin**: canvas `#F3F5F8`, accent `#0FA968` (data green), bar `#2D6CDF`.

---

## 2. Theme — `src/theme/ThemeProvider.tsx`

```ts
<ThemeProvider>{children}</ThemeProvider>   // wrap the app once, in app/_layout.tsx
useSkin(): Skin                             // current skin's colors, follows useMode().mode
useTokens(): { skin, radii, space, fonts, semantic }
```

Usage: `const { skin, space } = useTokens();` inside any component under `ThemeProvider`.

---

## 3. UI primitives — `src/components/ui/` (barrel: `src/components/ui/index.ts`)

Import everything from `@/components/ui`, e.g. `import { AppText, Button, Card } from '@/components/ui';`

### `AppText` (`Text.tsx`)
```ts
<AppText variant="h1" tone="ink" weight="b" mono={false}>Title</AppText>
```
- `variant`: `display(26/xb) | h1(20/b) | h2(17/b) | title(15/sb) | body(13.5/m) | label(11/m) | micro(9.5, mono, b, uppercase, +letterSpacing)`. Default `body`.
- `weight`: `r|m|sb|b|xb` — overrides the variant's default weight.
- `tone`: `ink|muted|accent|good|warn|crit|inverse`. Default `ink`. `inverse` = `skin.accentInk` (for text on an accent-colored bg).
- `mono`: force JetBrains Mono + tabular figures. `micro` variant is mono by default. Mono only ships r/m/b — sb/xb fall back to b.
- All other `Text` props pass through (`numberOfLines`, `onPress`, etc).

### `Screen` (`Screen.tsx`)
```ts
<Screen scroll pad>{children}</Screen>
```
SafeAreaView with `skin.canvas` background. `scroll` (default false) wraps content in a ScrollView. `pad` (default true) applies `space.lg` padding.

### `Button` (`Button.tsx`)
```ts
<Button variant="primary" size="md" loading={false} iconRight={<Icon name="arrowRight"/>} fullWidth onPress={...} style={{marginTop:8}}>
  Continue
</Button>
```
- `variant`: `primary` (accent bg / accentInk text) | `secondary` (surface bg, ink text, line border) | `ghost` (transparent, accent text). Default `primary`.
- `size`: `sm(40) | md(48)`. Default `md`. Min tap height is always 44.
- `loading`: replaces label with a spinner, disables the button.
- `iconRight`: node rendered after the label.
- `fullWidth`: stretches to the parent's width.
- `style`: outer layout style (e.g. `marginTop`), merged after the button's own styling.
- Extends `PressableProps` (minus `style`/`children`) — `onPress`, `disabled`, etc. work as normal.

### `Pill` (`Pill.tsx`)
```ts
<Pill tone="good">COVERED</Pill>
```
`tone`: `neutral|accent|good|warn|crit`. Default `neutral`. Renders a chip background + mono micro-variant colored text.
Note: there's no dedicated "good" chip token in the brief (only `critChip`/`warnChip` exist) — `good`/`accent` tones both reuse `skin.chip`, which is a green tint in host mode (`#EAF6F0`, matching the design) and an ember tint in attendee mode.

### `Card` (`Card.tsx`)
```ts
<Card row={false}>{children}</Card>
```
`skin.surface` bg, `radii.xl` corners, 1px `skin.line` border, `space.lg` padding. `row` switches to horizontal flex.

### `Bar` (`Bar.tsx`)
```ts
<Bar ratio={0.62} tone="good" height={8} />
```
Horizontal progress track. `ratio` is clamped to `[0,1]`. `tone`: `bar (skin.bar) | accent | good | warn`. Default `bar`.

### `Money` (`Money.tsx`)
```ts
<Money paise={50000} />   // → "₹500"
<Money paise={70050} />   // → "₹700.50"
```
**The only way to render currency.** Takes integer paise, divides by 100, formats with `toLocaleString('en-IN')`, shows decimals only when the amount isn't a whole rupee. Always mono/tabular. Accepts all `AppText` props except `mono`/`children`.

### `Divider` (`Divider.tsx`)
```ts
<Divider />
```
1px `skin.line` rule.

### `Field` (`Field.tsx`)
```ts
<Field label="Email" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.email?.message}
  keyboardType="email-address" autoCapitalize="none" secureTextEntry placeholder="you@example.com" />
```
Labeled themed text input for forms — added in S1 (auth screens) since no such primitive existed yet.
`label` renders as a `label`-variant caption above the input. The `TextInput` itself: `skin.surface`
background, `radii.md` corners, 1px border (`skin.line` normally, `skin.accent` while focused, `semantic.crit`
when `error` is set — error wins over focus), `skin.ink` text, `skin.muted` placeholder, 44 min height,
`fonts.sans.m` at 13.5. When `error` is passed, renders an `InlineError` below the input. Extends
`TextInputProps` (minus `style`) — all standard `TextInput` props (`secureTextEntry`, `keyboardType`,
`autoCapitalize`, `placeholder`, etc.) pass through. Forwards `ref` to the underlying `TextInput`.
Typical usage is inside a `react-hook-form` `Controller` render-prop, as shown above.

### `Icon` (`Icon.tsx`)
```ts
<Icon name="box" color={skin.accent} size={20} strokeWidth={2} />
```
24x24 stroke-based SVG icon set, traced from `docs/design/mobile/host-*.svg`'s glyph language. `color` defaults to `skin.ink`. Available `name`s:
`plan, box, users, scan, search, ticket, user, chevronLeft, arrowRight, check, plus, minus, party, ball, film, cards, arrowUp, bang`.
(`plan`/`box`/`users`/`scan` are traced directly from the SVGs — bar-chart, isometric cube, two-person, and door/viewfinder-corners glyphs respectively. `search, ticket, user, arrowRight, party, ball, film, cards` are original glyphs in the same stroke style since their screens live in Figma, not the provided SVGs — re-trace them from Figma if the exact shape matters.)

### State views — `src/components/ui/states/` (also re-exported from `@/components/ui`)

```ts
<LoadingView label="Loading events…" />
<Skeleton width="100%" height={80} />              // animated pulse block, for card placeholders
<EmptyView icon="search" title="No events yet" message="Pull to refresh" actionLabel="Refresh" onAction={refetch} />
<ErrorView title="Couldn't load events" message="Check your connection and try again." onRetry={refetch} />
<InlineError message="Enter a valid email" />        // small crit text row, for form fields
<Banner tone="crit" message="Payment failed" />       // toast-style row; caller owns positioning/dismissal
```

**Every list/detail screen should follow this pattern with `useQuery`:**
```ts
const { data, isPending, isError, refetch } = useQuery({ queryKey: [...], queryFn: () => api.listOpenEvents() });
if (isPending) return <LoadingView label="Loading events…" />;
if (isError) return <ErrorView onRetry={refetch} />;
if (data.length === 0) return <EmptyView icon="search" title="No events yet" message="Pull to refresh" />;
```

---

## 4. Stores — `src/store/` (zustand)

### `useSession` (`session.ts`)
```ts
const { token, user, status, signIn, signUp, signOut, hydrate } = useSession();
```
- `status`: `'loading' | 'authed' | 'anon'`. Starts `'loading'`; `app/_layout.tsx` calls `hydrate()` once on mount.
- `signIn(email, password)`, `signUp(email, password, name)`: call `api`, persist `{token,user}` as JSON to `expo-secure-store` under key `bethere.session`, set state to `authed`.
- `signOut()`: clears secure store + state → `anon`.
- `hydrate()`: reads the persisted session JSON; sets `authed`/`anon` accordingly. **Deviation from the brief**: the brief said "persist token"; the store persists `{token, user}` together (not just the token) because the `ApiClient` interface has no `getSessionUser(token)` method to re-fetch the user on boot, and the brief's method list is fixed. See §7.

### `useMode` (`mode.ts`)
```ts
const { mode, setMode, toggle } = useMode();   // mode: 'attendee' | 'host', default 'attendee'
```
Drives `ThemeProvider`'s active skin and `app/_layout.tsx`'s `Stack.Protected` route guards. **Not persisted** — brief said persistence is optional ("a plus"); every launch starts in `attendee` mode by design, matching "no persistence needed" wording. Flip it via `<ModeToggle />`.

### `useCart` (`cart.ts`)
```ts
const { eventId, tierId, addonIds, setTier, toggleAddon, clear, reset } = useCart();
reset(eventId)        // call when entering an event's checkout flow — wipes tierId/addonIds
setTier(tierId | null)
toggleAddon(addonId)  // add/remove from addonIds
clear()               // wipe eventId/tierId/addonIds

import { selectTotalPaise } from '@/store/cart';
const total = selectTotalPaise(event)(useCart());   // paise; tier price + addon prices, minus addons already included in the tier
```

---

## 5. Domain types — `src/lib/api/types.ts`

All money fields are **integer paise**. Key types: `User`, `EventSummary`, `Tier`, `Addon`, `EventDetail`, `Attendance`, `EstimateBreakdown`, `PlanningView` (`{estimate, budgetPaise, budgetRemaining, withinBudget, tiers: PlanningTierRow[], addons: PlanningAddonRow[]}`), `StaffingView` (`{committedGuests, roles: StaffingRole[], totalShortfall, fullyStaffed}`), `Payment`.

`PlanningTierRow extends Tier { claimed }`, `PlanningAddonRow extends Addon { claimed, claimants }` — `claimed` is derived as `stock - remaining` in the mock (not a separate brief fixture value, but verified consistent: e.g. Diwali Buffet `stock100 - remaining38 = claimed62`, matching the brief's stated `claimants: 62`).

---

## 6. API client — `src/lib/api/client.ts`, `mock.ts`, `http.ts`

```ts
import { api } from '@/lib/api/client';   // the ONLY thing screens should import — never import MockApiClient/HttpApiClient directly
```

`api: ApiClient` — adapter is chosen once at module load: `MockApiClient` unless `process.env.EXPO_PUBLIC_API_URL` is set, in which case `HttpApiClient` (a stub that throws `"not configured"` on every call — not wired to a backend yet).

### `ApiClient` methods
```ts
signIn(email: string, password: string): Promise<{ token: string; user: User }>
signUp(email: string, password: string, name: string): Promise<{ token: string; user: User }>

listOpenEvents(): Promise<EventSummary[]>
getEvent(id: string): Promise<EventDetail>
rsvp(eventId: string, selection: { tierId: string; addonIds: string[] }): Promise<Attendance>
myTickets(): Promise<Attendance[]>
getTicket(attendanceId: string): Promise<Attendance>

myHostedEvents(): Promise<EventSummary[]>
getPlanningView(eventId: string): Promise<PlanningView>
setAddonUnitCost(eventId: string, addonId: string, unitCostPaise: number): Promise<PlanningView>
getStaffing(eventId: string): Promise<StaffingView>
scanDoor(eventId: string, token: string): Promise<DoorScanResult>
  // DoorScanResult = { status: 'admitted'|'duplicate'|'invalid'; guestName: string; selectionLabel?: string; scannedAt: string; attendance?: Attendance }

createPaymentOrder(attendanceId: string): Promise<Payment>
verifyCheckout(params: { attendanceId, razorpayPaymentId, razorpayOrderId, razorpaySignature }): Promise<Attendance>
```

All calls are `async` and take ~400ms (mock latency) — always render a `LoadingView` while pending.

### Mock fixtures (`mock.ts`) — verbatim from the brief
- User `u1` — `aarav@bethere.app` / Aarav.
- `listOpenEvents()` → 4 events: **Aarav's Rooftop Diwali** (`e1`, party, Bandra rooftop, tonight 19:30, 48 going, from ₹500), **Sunday Box Cricket** (`e2`, turf, TurfXI Powai, Sun 06:00, 9/12 spots, ₹250), **Dune: Part Two IMAX** (`e3`, movie, PVR Icon, Sat 21:00, 5 going, ₹700), **Potluck & Poker** (`e4`, private/code-only, Fri 20:00).
- `getEvent('e1')` → tiers Standing (free, stock 40, remaining 12) / Seated (₹500, stock 80, remaining 32); addons Diwali Buffet (₹200, unit cost ₹150, stock 100, remaining 38) / Open Bar (₹150, unit cost ₹90, stock 100, remaining 60); budget ₹45,000.
- `getPlanningView('e1')` → plannedRevenue ₹75,000, committedRevenue ₹42,400, projectedRevenue ₹75,000, plannedCost ₹38,000, committedCost ₹26,900, projectedCost ₹38,000, coverage +₹37,000; budget ₹45,000, budgetRemaining ₹7,000, withinBudget `true`; addon claimants: buffet 62, bar 40.
- `getStaffing('e1')` → committedGuests 48; roles Server (1/20, req 3, asgn 2, short 1), Guard (1/50, req 1, asgn 1, short 0), Bartender (1/40, req 2, asgn 2, short 0); totalShortfall 1.
- `myTickets()` / `getTicket()` → one ticket, `att1`: Seated + Diwali Buffet, ₹700, status `paid`.
- `setAddonUnitCost(eventId, addonId, paise)` recomputes `committedCost`/`projectedCost`/`coverage`/`budgetRemaining` live off the delta — mirrors the "Estimate moved — live" banner in `host-inventory.svg`.
- `scanDoor(eventId, token)` — first scan of a given token string → `admitted` (Priya Sharma, "Seated + Diwali Buffet"); scanning the **same token again** → `duplicate` (Rahul Nair), matching `host-door.svg`'s demo state.

### Demoing Loading/Empty/Error without a server
```ts
import { mockControls } from '@/lib/api/mock';
mockControls.forceError = true;   // every mock call throws
mockControls.forceEmpty = true;   // list endpoints return []
mockControls.latencyMs = 1500;    // slow down to see LoadingView longer
mockControls.reset();             // back to defaults
```

---

## 7. Router — `app/`

- `app/_layout.tsx` — `QueryClientProvider` → `SafeAreaProvider` → `ThemeProvider` → `RootNavigator`. Loads all 8 custom fonts via `useFonts`; shows a bare `ActivityIndicator` (no `expo-splash-screen` dependency was installed in the scaffold, so this is a plain in-app spinner, not the native splash) until fonts resolve. Calls `useSession().hydrate()` once on mount.
- **Auth/mode gating** uses `Stack.Protected` (expo-router's declarative guard API, SDK 52+) instead of imperative `<Redirect>` — this avoids a redirect loop, since a plain `<Redirect>` at the root would fire on every render of every route, including inside `(host)` itself. Guards: `status==='anon'` → `(auth)` only reachable; `status==='authed' && mode==='attendee'` → `(attendee)` only; `status==='authed' && mode==='host'` → `(host)` only. Flipping `useMode()` (via `<ModeToggle/>`) instantly swaps which group is reachable.
- `<ModeToggle />` (`src/components/ModeToggle.tsx`) — small pill, flips `useMode().toggle()`. Wired into every group's `headerRight`.

### Route groups (all placeholders — `<PlaceholderScreen title="..." subtitle="route/path · params"/>`)
```
(auth)/_layout.tsx           Stack
(auth)/sign-in.tsx
(auth)/sign-up.tsx

(attendee)/_layout.tsx       Tabs: Discover(index) | Tickets(tickets/index) | Profile(profile)
(attendee)/index.tsx                       — Discover
(attendee)/profile.tsx
(attendee)/tickets/index.tsx               — Tickets list
(attendee)/tickets/[id].tsx                — Ticket detail (hidden tab / pushed)
(attendee)/event/[id].tsx                  — Event detail (hidden tab / pushed)
(attendee)/event/[id]/checkout.tsx         — Checkout (hidden tab / pushed)

(host)/_layout.tsx           Tabs: Events(index) | Create(create) | Profile(profile)
(host)/index.tsx                           — host's events list
(host)/create.tsx                          — create event
(host)/profile.tsx
(host)/event/[id]/_layout.tsx  Tabs: Plan(index) | Inventory | Staffing | Door   (nested, per-event)
(host)/event/[id]/index.tsx                — Plan (planning/estimate view)
(host)/event/[id]/inventory.tsx
(host)/event/[id]/staffing.tsx
(host)/event/[id]/door.tsx
(host)/event/[id]/guests.tsx               — hidden tab (href:null); reached by pushing from Staffing, matching the design (no 5th tab in host-staffing.svg)
```

**Deviation/clarification vs. the brief's flat list** (`index.tsx, event/[id]/index.tsx (planning), inventory.tsx, staffing.tsx, door.tsx, guests.tsx`): the brief doesn't state whether `inventory.tsx`/`staffing.tsx`/`door.tsx`/`guests.tsx` sit at the top level of `(host)/` or nested per-event. All three SVGs (`host-inventory`, `host-staffing`, `host-door`) show the **same** 4-tab bottom nav (Plan/Inventory/Staffing/Door) scoped to one specific event ("Aarav's Rooftop Diwali · ..." subtitle on every screen), so this build nests them under `(host)/event/[id]/` with their own `Tabs` layout, and gives `(host)/_layout.tsx` its own separate top-level tab bar (Events/Create/Profile) for navigating between events. `guests.tsx` is registered but hidden (`href: null`) since none of the SVGs show a 5th tab.

### `PlaceholderScreen` (`src/components/PlaceholderScreen.tsx`)
```ts
<PlaceholderScreen title="Discover" subtitle="(attendee)/index" />
```
Used by every route file today. Replace the route file's contents with the real screen; keep the file path so the router config above still resolves.

---

## 8. Known gaps / follow-ups for screen-builders

- **`expo-splash-screen` is not installed** — the brief asked for "splash until loaded"; without that package, `app/_layout.tsx` shows a plain white `ActivityIndicator` screen instead of the native splash while fonts load. Add `expo-splash-screen` + `SplashScreen.preventAutoHideAsync()`/`hideAsync()` later if a native splash transition is wanted.
- `babel-preset-expo` was added as an explicit `devDependency` (`^57.0.6`) — it ships nested inside `expo`'s own `node_modules` in this scaffold and isn't resolvable from a root `babel.config.js` otherwise. `npx expo export --platform ios` was used to verify the router/babel/entry config end-to-end (1340 modules bundled successfully); `--platform web` was not run because `react-native-web` isn't installed in this scaffold.
- `mode` (attendee/host) is intentionally **not persisted** — every cold start begins in attendee mode. Flip with `<ModeToggle/>`.
- `Pill`'s `good`/`accent` tones share `skin.chip` (no separate "good chip" token exists in the brief's token list) — see §3.
- The mock's `verifyCheckout`/`createPaymentOrder` are not wired to real Razorpay — they return synthetic IDs/amounts for UI wiring only.

---

## 9. Staffing V2 API

Crew is optional and target-based. `StaffingView` exposes `roles: { role, target, assigned, short }[]`, `totalShort`, `fullyStaffed`, always-on `rsvped`/`arrived` arrival counts, existing `members`, and `doorGrants` user IDs.

```ts
api.getStaffing(eventId)
api.setStaffRole(eventId, role, target)
api.removeStaffRole(eventId, role)
api.getEventAttendees(eventId) // { userId, name, phone, checkedIn }[]
api.addStaff(eventId, attendeeUserId, role)
api.removeStaff(eventId, attendeeUserId, role)
api.compCrew(eventId, phone, role)
api.grantDoor(eventId, checkedInAttendeeUserId)
api.revokeDoor(eventId, attendeeUserId)
api.getCostSummary(eventId)
```

`getCostSummary` returns `rightNow`, `ifFull`, and `planned` money blocks (`revenue`, `cost`, `net`), plus `budget` and `coveredBy`. `coveredBy` is budget cost headroom: positive means projected spend fits the limit; negative means it exceeds it.

`AvatarMenu` (`src/components/AvatarMenu.tsx`) is a skin-aware circular initials avatar dropped inline into the top-right of the two landing screens' title rows — attendee Discover and host Events. Tapping it opens a quick menu (Profile / Sign out). There is no global header bar: both tab shells set `headerShown: false`, and the avatar appears only on the landing screens, not on Tickets/Profile or any pushed screen. It intentionally has no account-type switch.
