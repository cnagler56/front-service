/**
 * API client for Team Exchange (the /teamexchange pages). Kept separate from src/lib/api.ts
 * on purpose: this section has its own players and its own session cookie
 * (nfl_session, scoped to /playoffs on the backend), and it should be easy to
 * lift into its own site later.
 */
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8081';

export interface Player {
  id: number;
  displayName: string;
  email: string;
  /** Commissioner: can change settings, sync data and set results. */
  admin: boolean;
  /** Hasn't closed the first-visit "how it works" popup yet. */
  showWelcome: boolean;
}

export interface SignUpBody {
  email: string;
  displayName: string;
  password: string;
}

export interface Rules {
  startingPoints: number;
  payoutPlayoffs: number;
  payoutWildCard: number;
  payoutDivisional: number;
  payoutConference: number;
  payoutSuperBowl: number;
  /** The most one share can pay: a champion's total. */
  maxValue: number;
  byeCountsAsWin: boolean;
  tradingOpen: boolean;
  season: number;
  fieldSet: boolean;
  lastSyncAt: string | null;
  lastSyncMessage: string | null;
}

export interface Account {
  /** Balance, including proceeds from short sales. */
  points: number;
  reservedForShorts: number;
  heldForOrders: number;
  /** What's left to place new orders with. */
  available: number;
  /** Points plus every position at its current price. */
  estimatedValue: number;
}

/** Which playoffs: the NFL or the College Football Playoff. Both share one points balance. */
export type League = 'NFL' | 'CFB';

export type TeamStatus = 'REGULAR_SEASON' | 'IN_PLAYOFFS' | 'ELIMINATED' | 'MISSED_PLAYOFFS' | 'CHAMPION';

export interface TeamRow {
  id: number;
  abbreviation: string;
  name: string;
  shortName: string;
  conference: string;
  record: string;
  seed: number | null;
  status: TeamStatus;
  madePlayoffs: boolean;
  wonWildCard: boolean;
  wonDivisional: boolean;
  wonConference: boolean;
  wonSuperBowl: boolean;
  /** Points per share locked in so far. */
  earned: number;
  /** The most one share can still pay. */
  maxPossible: number;
  bestBid: number | null;
  bestBidQuantity: number | null;
  bestAsk: number | null;
  bestAskQuantity: number | null;
  lastPrice: number | null;
  /** Price used for estimated values. */
  mark: number;
  /** Your shares: negative means short. */
  myPosition: number;
  settledValue: number | null;
  /** What a share is worth on average going by the betting odds. Null when no odds are loaded. */
  expectedValue: number | null;
  /** Chance (0 to 1) of earning each level's payout, from the same odds. */
  chancePlayoffs: number | null;
  chanceWildCard: number | null;
  chanceDivisional: number | null;
  chanceConference: number | null;
  chanceSuperBowl: number | null;
  /** Shares of your own orders at the best bid / best offer. */
  myBestBidQuantity: number;
  myBestAskQuantity: number;
  league: League;
}

/** Where expected values come from. Both null until odds have loaded. */
export interface OddsInfo {
  source: string | null;
  updatedAt: string | null;
}

export interface MarketView {
  rules: Rules;
  account: Account;
  odds: OddsInfo;
  teams: TeamRow[];
}

export interface BookLevel {
  price: number;
  quantity: number;
  orders: number;
}

export interface TradeView {
  price: number;
  quantity: number;
  time: string;
}

export type Side = 'BUY' | 'SELL';

export interface OrderView {
  id: number;
  teamId: number;
  teamAbbreviation: string;
  teamName: string;
  /** "S" for shares, or an option such as "C4000" / "P2000". */
  instrument: string;
  /** "Shares", "4000 Call", "2000 Put". */
  instrumentLabel: string;
  side: Side;
  price: number;
  quantity: number;
  remaining: number;
  status: string;
  createdAt: string;
}

/** One call or put on a team. */
export interface OptionQuote {
  /** e.g. "C4000". */
  instrument: string;
  /** e.g. "4000 Call". */
  label: string;
  type: 'CALL' | 'PUT';
  strike: number;
  bestBid: number | null;
  bestBidQuantity: number | null;
  bestAsk: number | null;
  bestAskQuantity: number | null;
  lastPrice: number | null;
  /** What one contract is worth on average by our model. Null until it has loaded. */
  fairValue: number | null;
  /** The least and most one contract can still pay. */
  low: number;
  high: number;
  /** The most one contract could ever pay: the highest price allowed. */
  cap: number;
  /** Your contracts: negative means short. */
  myPosition: number;
  myBestBidQuantity: number;
  myBestAskQuantity: number;
}

/** One strike of a team's option chain. */
export interface OptionRow {
  strike: number;
  call: OptionQuote;
  put: OptionQuote;
}

export interface TeamView {
  team: TeamRow;
  rules: Rules;
  account: Account;
  odds: OddsInfo;
  /** What bids, asks and recentTrades are for: "S" (shares) or an option code. */
  instrument: string;
  instrumentLabel: string;
  bids: BookLevel[];
  asks: BookLevel[];
  recentTrades: TradeView[];
  /** Your open orders in this team, shares and options. */
  myOrders: OrderView[];
  options: OptionRow[];
}

export interface PositionView {
  /** team.myPosition is your shares in the team, whatever this position is in. */
  team: TeamRow;
  instrument: string;
  instrumentLabel: string;
  quantity: number;
  /** Per unit. */
  mark: number;
  value: number;
  /** Per unit: our model's fair value, and the least and most it can still pay. */
  fairValue: number | null;
  low: number;
  high: number;
  /** Per unit: the average price paid (long) or received (short) for what's held now. Null if unknown. */
  avgPrice: number | null;
}

export interface SettlementView {
  teamAbbreviation: string;
  teamName: string;
  instrumentLabel: string;
  quantity: number;
  valuePerShare: number;
  amount: number;
  time: string;
}

export interface PortfolioView {
  account: Account;
  positions: PositionView[];
  openOrders: OrderView[];
  settlements: SettlementView[];
}

/** A player's portfolio, for the commissioner. */
export interface PlayerPortfolio {
  playerId: number;
  displayName: string;
  portfolio: PortfolioView;
}

export interface LeaderRow {
  rank: number;
  playerId: number;
  displayName: string;
  estimatedValue: number;
  points: number;
  you: boolean;
}

export interface PlaceResult {
  orderId: number;
  status: string;
  remaining: number;
  fills: { price: number; quantity: number }[];
}

/** A group of friends with its own leaderboard. joinCode lets anyone join. */
export interface GroupSummary {
  id: number;
  name: string;
  joinCode: string;
  /** Whether you own it (you can add and remove players, or delete it). */
  owner: boolean;
  ownerName: string;
  memberCount: number;
  /** It's your default leaderboard (the one that opens first). */
  defaultBoard: boolean;
}

/** An invitation to a group, waiting for your answer. */
export interface GroupInvite {
  id: number;
  groupId: number;
  groupName: string;
  invitedByName: string;
  memberCount: number;
  createdAt: string | null;
}

export interface GroupMember {
  playerId: number;
  displayName: string;
  owner: boolean;
  you: boolean;
}

export interface GroupDetail {
  group: GroupSummary;
  members: GroupMember[];
  /** Players invited who haven't answered yet. */
  invited: PlayerResult[];
  leaderboard: LeaderRow[];
}

export interface PlayerResult {
  playerId: number;
  displayName: string;
}

/** A suggestion from a player, as the commissioner sees it. */
export interface FeedbackItem {
  id: number;
  playerName: string;
  playerEmail: string;
  message: string;
  sentAt: string | null;
  handled: boolean;
}

/** Result of posting a quote. A side that wasn't part of it is null. */
export interface QuoteResult {
  bid: PlaceResult | null;
  offer: PlaceResult | null;
}

/** A bid, an offer, or both. Leave a side's fields undefined to skip it. */
export interface QuoteRequest {
  teamId: number;
  /** "S" or omitted for shares, or an option code such as "C4000". */
  instrument?: string;
  bidPrice?: number;
  bidQuantity?: number;
  offerPrice?: number;
  offerQuantity?: number;
}

export interface TeamScore {
  abbreviation: string;
  name: string;
  score: string;
  winner: boolean;
}

export interface GameView {
  id: string;
  date: string;
  /** "pre", "in" or "post". */
  state: string;
  detail: string;
  away: TeamScore;
  home: TeamScore;
}

export interface ScoresView {
  label: string;
  games: GameView[];
}

export interface AdminView {
  rules: Rules;
  teams: TeamRow[];
  house: HouseView;
  /** Player accounts (not counting the House) and the limit. */
  players: { count: number; maxPlayers: number };
}

/** The House: the automatic market maker. points/estimatedValue are null until it has run. */
export interface HouseView {
  enabled: boolean;
  spreadPercent: number;
  minShares: number;
  maxShares: number;
  maxPosition: number;
  bankroll: number;
  points: number | null;
  estimatedValue: number | null;
  openQuotes: number;
  teamsHeld: number;
}

/** A player's open order, as the commissioner sees it. fairValue: one unit's worth by our model. */
export interface AdminOrder {
  orderId: number;
  playerId: number;
  playerName: string;
  playerEmail: string;
  teamId: number;
  teamAbbreviation: string;
  teamName: string;
  league: League;
  instrument: string;
  instrumentLabel: string;
  side: Side;
  price: number;
  quantity: number;
  remaining: number;
  createdAt: string | null;
  fairValue: number | null;
}

/** Every player's open orders, and what the House has free to trade with (null until it has first run). */
export interface AdminOrders {
  housePoints: number | null;
  houseAvailable: number | null;
  orders: AdminOrder[];
}

export interface SettingsUpdate {
  startingPoints?: number;
  payoutPlayoffs?: number;
  payoutWildCard?: number;
  payoutDivisional?: number;
  payoutConference?: number;
  payoutSuperBowl?: number;
  byeCountsAsWin?: boolean;
  tradingOpen?: boolean;
  season?: number;
  fieldSet?: boolean;
  houseEnabled?: boolean;
  houseSpreadPercent?: number;
  houseMinShares?: number;
  houseMaxShares?: number;
  houseMaxPosition?: number;
  /** Most player accounts allowed; sign-up closes once reached. */
  maxPlayers?: number;
}

/** An FBS team the commissioner can add to the CFP field. */
export interface FbsTeam {
  espnId: number;
  abbreviation: string;
  displayName: string;
  shortName: string;
}

export interface ResultsUpdate {
  madePlayoffs: boolean;
  wonWildCard: boolean;
  wonDivisional: boolean;
  wonConference: boolean;
  wonSuperBowl: boolean;
  eliminated: boolean;
}

export type NotificationEvent = 'TRADE' | 'PAYOUT' | 'RESULT' | 'PRICE' | 'DIRECT' | 'TEST';

export interface NotificationItem {
  id: number;
  event: NotificationEvent;
  title: string;
  body: string;
  /** Page to open, e.g. a team page. */
  link: string | null;
  time: string | null;
  read: boolean;
}

export interface NotificationList {
  unread: number;
  items: NotificationItem[];
}

/** Per event: show it in the list (App) and send it as a push alert (Push). */
export interface NotificationPrefs {
  tradeApp: boolean; tradePush: boolean;
  payoutApp: boolean; payoutPush: boolean;
  resultApp: boolean; resultPush: boolean;
  priceApp: boolean; pricePush: boolean;
  directApp: boolean; directPush: boolean;
  groupApp: boolean; groupPush: boolean;
  /** Points a team's price has to move before a price alert. */
  priceMove: number;
  /** Devices with push alerts on. */
  pushDevices: number;
}

export type NotificationPrefsUpdate = Partial<Omit<NotificationPrefs, 'pushDevices'>>;

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}/playoffs${path}`, {
    ...init,
    credentials: 'include',
    headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const j = await res.json();
      if (j?.message) msg = j.message;
    } catch { /* no JSON body */ }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const post = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });
const put = (body: unknown): RequestInit => ({ method: 'PUT', body: JSON.stringify(body) });

export interface DirectPerson { playerId: number; displayName: string; groups: string }

export interface DirectTeam { teamId: number; abbreviation: string; displayName: string; league: League }

export type DirectStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'CLOSED' | 'EXPIRED';

/** A direct bid or offer as you see it. sent: you sent it. youBuy: if it trades, you buy (otherwise you sell). */
export interface DirectOffer {
  id: number;
  sent: boolean;
  otherId: number;
  otherName: string;
  teamId: number;
  abbreviation: string;
  teamName: string;
  instrument: string;
  instrumentLabel: string;
  youBuy: boolean;
  price: number;
  quantity: number;
  status: DirectStatus;
  note: string | null;
  createdAt: string | null;
  expiresAt: string | null;
  respondedAt: string | null;
  fairValue: number | null;
}

export interface DirectView {
  people: DirectPerson[];
  teams: DirectTeam[];
  strikes: number[];
  maxValue: number;
  expiryHours: number[];
  tradingOpen: boolean;
  incoming: DirectOffer[];
  sent: DirectOffer[];
  history: DirectOffer[];
}

/** side is yours: BUY sends a bid, SELL an offer. */
export interface DirectSendBody {
  toPlayerId: number;
  teamId: number;
  instrument: string;
  side: Side;
  price: number;
  quantity: number;
  hours: number;
  note?: string;
}

export const playoffsApi = {
  me: () => call<Player>('/auth/me'),
  signupStatus: () => call<{ open: boolean; message: string | null }>('/auth/signup-status'),
  login: (email: string, password: string) => call<Player>('/auth/login', post({ email, password })),
  welcomeSeen: () => call<void>('/auth/welcome-seen', { method: 'POST' }),
  forgotPassword: (email: string) => call<void>('/auth/forgot-password', post({ email })),
  resetPassword: (token: string, password: string) => call<void>('/auth/reset-password', post({ token, password })),
  register: (body: SignUpBody) => call<Player>('/auth/register', post(body)),
  logout: () => call<void>('/auth/logout', { method: 'POST' }),

  market: () => call<MarketView>('/market'),
  /** instrument picks which book (shares or one option) the bids, asks and trades are for. */
  team: (teamId: number, instrument = 'S') =>
    call<TeamView>(`/teams/${teamId}?instrument=${encodeURIComponent(instrument)}`),
  placeOrder: (teamId: number, side: Side, price: number, quantity: number) =>
    call<PlaceResult>('/orders', post({ teamId, side, price, quantity })),
  /** Trade against the book right now at this price; anything that can't fill is cancelled, never left resting. */
  takeNow: (teamId: number, side: Side, price: number, quantity: number) =>
    call<PlaceResult>('/orders', post({ teamId, side, price, quantity, immediateOnly: true })),
  /** Post a bid, an offer, or both in one go. Either both sides are placed or neither is. */
  placeQuote: (q: QuoteRequest) => call<QuoteResult>('/quotes', post(q)),
  cancelOrder: (orderId: number) => call<void>(`/orders/${orderId}`, { method: 'DELETE' }),
  portfolio: () => call<PortfolioView>('/portfolio'),
  leaderboard: () => call<LeaderRow[]>('/leaderboard'),
  myGroups: () => call<GroupSummary[]>('/groups'),
  createGroup: (name: string) => call<GroupSummary>('/groups', post({ name })),
  joinGroup: (code: string) => call<GroupSummary>('/groups/join', post({ code })),
  group: (id: number) => call<GroupDetail>(`/groups/${id}`),
  addToGroup: (id: number, playerId: number) => call<GroupDetail>(`/groups/${id}/members`, post({ playerId })),
  /** Remove someone (owner), or pass your own id to leave. */
  removeFromGroup: (id: number, playerId: number) => call<void>(`/groups/${id}/members/${playerId}`, { method: 'DELETE' }),
  deleteGroup: (id: number) => call<void>(`/groups/${id}`, { method: 'DELETE' }),
  cancelInvite: (id: number, playerId: number) => call<GroupDetail>(`/groups/${id}/invites/${playerId}`, { method: 'DELETE' }),
  groupInvites: () => call<GroupInvite[]>('/groups/invites'),
  acceptInvite: (inviteId: number) => call<{ group: GroupSummary }>(`/groups/invites/${inviteId}/accept`, { method: 'POST' }),
  declineInvite: (inviteId: number) => call<void>(`/groups/invites/${inviteId}/decline`, { method: 'POST' }),
  /** null: the Everyone leaderboard. */
  setDefaultGroup: (groupId: number | null) => call<GroupSummary[]>('/groups/default', put({ groupId })),
  searchPlayers: (q: string) => call<PlayerResult[]>(`/players/search?q=${encodeURIComponent(q)}`),
  scores: (league: League) => call<ScoresView>(`/scores?league=${league}`),
  rules: () => call<Rules>('/rules'),

  notifications: () => call<NotificationList>('/notifications'),
  unreadNotifications: () => call<{ unread: number }>('/notifications/unread'),
  readAllNotifications: () => call<void>('/notifications/read-all', { method: 'POST' }),
  readNotification: (id: number) => call<void>(`/notifications/${id}/read`, { method: 'POST' }),
  notificationPrefs: () => call<NotificationPrefs>('/notifications/prefs'),
  saveNotificationPrefs: (u: NotificationPrefsUpdate) => call<NotificationPrefs>('/notifications/prefs', put(u)),
  pushKey: () => call<{ publicKey: string }>('/notifications/push/key'),
  pushSubscribe: (sub: PushSubscriptionJSON) => call<NotificationPrefs>('/notifications/push/subscribe', post(sub)),
  pushUnsubscribe: (endpoint: string) => call<NotificationPrefs>('/notifications/push/unsubscribe', post({ endpoint })),
  pushTest: () => call<{ sent: number }>('/notifications/push/test', { method: 'POST' }),
  direct: () => call<DirectView>('/direct'),
  directSend: (body: DirectSendBody) => call<DirectOffer>('/direct', post(body)),
  directAccept: (id: number) => call<{ message: string }>(`/direct/${id}/accept`, { method: 'POST' }),
  directDecline: (id: number) => call<void>(`/direct/${id}/decline`, { method: 'POST' }),
  directCancel: (id: number) => call<void>(`/direct/${id}/cancel`, { method: 'POST' }),

  admin: () => call<AdminView>('/admin'),
  updateSettings: (u: SettingsUpdate) => call<AdminView>('/admin/settings', put(u)),
  sync: () => call<{ message: string }>('/admin/sync', { method: 'POST' }),
  playerOrders: () => call<AdminOrders>('/admin/orders'),
  playerPortfolio: (playerId: number) => call<PlayerPortfolio>(`/admin/players/${playerId}/portfolio`),
  /** The House trades against one order at its price; quantity left out means all that's left. */
  houseFill: (orderId: number, quantity?: number) =>
    call<{ message: string; orders: AdminOrders }>(`/admin/orders/${orderId}/fill`, post({ quantity })),
  refreshHouse: () => call<AdminView>('/admin/house/refresh', { method: 'POST' }),
  sendFeedback: (message: string) => call<{ message: string }>('/feedback', post({ message })),
  feedbackInbox: () => call<FeedbackItem[]>('/admin/feedback'),
  setFeedbackHandled: (id: number, handled: boolean) => call<void>(`/admin/feedback/${id}`, put({ handled })),
  deleteFeedback: (id: number) => call<void>(`/admin/feedback/${id}`, { method: 'DELETE' }),
  setResults: (teamId: number, r: ResultsUpdate) => call<AdminView>(`/admin/teams/${teamId}/results`, put(r)),
  fbsTeams: () => call<FbsTeam[]>('/admin/cfb/fbs-teams'),
  addCfbTeam: (espnId: number, seed: number) => call<AdminView>('/admin/cfb/teams', post({ espnId, seed })),
  removeCfbTeam: (teamId: number) => call<AdminView>(`/admin/cfb/teams/${teamId}`, { method: 'DELETE' }),
};
