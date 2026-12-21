import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type {
  AdminOverviewStats,
  GuestReview,
  MenuItem,
  OrderRecord,
  OrderStatus,
  Reservation,
  ReservationStatus,
} from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface AdminDashboardProps {
  open: boolean;
  onClose: () => void;
  onMenuUpdated: () => void;
}

type AdminTab = 'overview' | 'orders' | 'reservations' | 'menu' | 'reviews' | 'security';

const IDLE_LOCK_MS = 10 * 60 * 1000; // Auto-lock after 10 minutes of inactivity
const HIDDEN_LOCK_MS = 2 * 60 * 1000; // Auto-lock if tab stays hidden/minimized for 2 minutes

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Pending Payment',
  'Confirmed',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

const RES_STATUS_OPTIONS: ReservationStatus[] = ['Confirmed', 'Seated', 'Completed', 'Cancelled'];

export default function AdminDashboard({ open, onClose, onMenuUpdated }: AdminDashboardProps) {
  // Auth state held strictly in JS/React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string>('');
  const [authLoading, setAuthLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [envControlled, setEnvControlled] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Dashboard state
  const [tab, setTab] = useState<AdminTab>('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<GuestReview[]>([]);
  const [actionMsg, setActionMsg] = useState('');

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<string>('All');
  const [resSearch, setResSearch] = useState('');
  const [menuSearch, setMenuSearch] = useState('');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, number>>({});
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');

  // Auto-lock timers & security state
  const [idleRemainingSec, setIdleRemainingSec] = useState<number>(IDLE_LOCK_MS / 1000);
  const lastActivityRef = useRef<number>(Date.now());
  const hiddenAtRef = useRef<number | null>(null);

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  // Check admin configuration status when portal opens
  useEffect(() => {
    if (!open) return;
    let active = true;
    setAuthLoading(true);
    setAuthError('');
    fetch('/api/admin/auth/status', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then((r) => r.json())
      .then((data: { configured: boolean; envControlled: boolean; authenticated: boolean }) => {
        if (!active) return;
        setConfigured(Boolean(data.configured));
        setEnvControlled(Boolean(data.envControlled));
        if (!data.authenticated && token) setToken('');
      })
      .catch(() => {
        if (active) setAuthError('Could not connect to server.');
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, token]);

  const loadAllData = useCallback(async (isManual = false) => {
    if (!token) return;
    setRefreshing(true);
    try {
      const ts = Date.now();
      const opts: RequestInit = { headers: authHeaders, cache: 'no-store' };
      const [ovRes, ordRes, resRes, menuRes, revRes] = await Promise.all([
        fetch(`/api/admin/overview?_t=${ts}`, opts),
        fetch(`/api/admin/orders?_t=${ts}`, opts),
        fetch(`/api/admin/reservations?_t=${ts}`, opts),
        fetch(`/api/admin/menu?_t=${ts}`, opts),
        fetch(`/api/admin/reviews?_t=${ts}`, opts),
      ]);
      if (ovRes.status === 401 || ordRes.status === 401 || resRes.status === 401) {
        setToken('');
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const [ovData, ordData, resData, menuData, revData] = await Promise.all([
        ovRes.ok ? ovRes.json() : Promise.resolve({}),
        ordRes.ok ? ordRes.json() : Promise.resolve({}),
        resRes.ok ? resRes.json() : Promise.resolve({}),
        menuRes.ok ? menuRes.json() : Promise.resolve({}),
        revRes.ok ? revRes.json() : Promise.resolve({}),
      ]);
      if (ovData.stats) setStats(ovData.stats);
      if (Array.isArray(ordData.orders)) setOrders(ordData.orders);
      if (Array.isArray(resData.reservations)) setReservations(resData.reservations);
      if (Array.isArray(menuData.menu)) setMenuItems(menuData.menu);
      if (Array.isArray(revData.reviews)) setReviews(revData.reviews);
      const timeStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastSyncedAt(timeStr);
      if (isManual) {
        setActionMsg(`Refreshed at ${timeStr} · ${(ordData.orders || []).length} orders, ${(resData.reservations || []).length} reservations`);
      }
    } catch {
      setActionMsg('Network error loading latest dashboard records.');
    } finally {
      setRefreshing(false);
    }
  }, [token, authHeaders]);

  useEffect(() => {
    if (!open || !token) return;
    loadAllData(false);
    const id = window.setInterval(() => {
      loadAllData(false);
    }, 15000);
    return () => window.clearInterval(id);
  }, [open, token, loadAllData]);

  useEffect(() => {
    if (!actionMsg) return;
    const id = window.setTimeout(() => setActionMsg(''), 2800);
    return () => window.clearTimeout(id);
  }, [actionMsg]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.trim().length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not claim admin password.');
        return;
      }
      setToken(data.token);
      setConfigured(true);
      setPasswordInput('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid password.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
    } catch {
      setAuthError('Network error signing in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const lockSession = useCallback(
    async (reason?: string, keepalive = false) => {
      const currentToken = token;
      setToken('');
      setStats(null);
      setOrders([]);
      setReservations([]);
      setReviews([]);
      if (reason) setAuthError(reason);
      if (currentToken) {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${currentToken}`,
          },
          keepalive,
        }).catch(() => {});
      }
    },
    [token]
  );

  const handleLogout = async () => {
    await lockSession('Dashboard locked securely.');
  };

  const handleCloseAndLock = () => {
    if (token) {
      void lockSession(undefined, true);
    }
    onClose();
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');
    if (newPassword.trim().length < 8) {
      setPwdError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdError('New passwords do not match.');
      return;
    }
    setPwdBusy(true);
    try {
      const res = await fetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdError(data.error || 'Could not update password.');
        return;
      }
      if (data.token) setToken(data.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwdSuccess('Password updated! All older sessions have been signed out immediately.');
      setActionMsg('Admin password rotated & older sessions revoked');
    } catch {
      setPwdError('Network error updating password.');
    } finally {
      setPwdBusy(false);
    }
  };

  // Auto-lock on 10 min inactivity, 2 min hidden tab, and revoke on browser unload
  useEffect(() => {
    if (!open || !token) return;
    lastActivityRef.current = Date.now();
    hiddenAtRef.current = null;
    setIdleRemainingSec(Math.ceil(IDLE_LOCK_MS / 1000));

    const resetIdle = () => {
      lastActivityRef.current = Date.now();
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
    ];
    for (const ev of activityEvents) {
      window.addEventListener(ev, resetIdle, { passive: true });
    }

    const onVisibility = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current) {
        const awayMs = Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
        if (awayMs >= HIDDEN_LOCK_MS) {
          void lockSession('Auto-locked after switching away for more than 2 minutes.');
        } else {
          lastActivityRef.current = Date.now();
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onBeforeUnload = () => {
      fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        keepalive: true,
      }).catch(() => {});
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    const tick = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const remain = Math.max(0, Math.ceil((IDLE_LOCK_MS - elapsed) / 1000));
      setIdleRemainingSec(remain);
      if (elapsed >= IDLE_LOCK_MS) {
        void lockSession('Auto-locked after 10 minutes of inactivity for your security.');
      }
    }, 1000);

    return () => {
      for (const ev of activityEvents) {
        window.removeEventListener(ev, resetIdle);
      }
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.clearInterval(tick);
    };
  }, [open, token, lockSession]);

  const updateOrder = async (
    orderCode: string,
    patch: { orderStatus?: OrderStatus; markPaid?: boolean; paymentMethod?: string }
  ) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderCode)}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok && data.order) {
      setOrders((prev) => prev.map((o) => (o.orderCode === orderCode ? data.order : o)));
      if (data.stats) setStats(data.stats);
      setActionMsg(`Updated ${orderCode}`);
    }
  };

  const updateReservationStatus = async (code: string, status: ReservationStatus) => {
    const res = await fetch(`/api/admin/reservations/${encodeURIComponent(code)}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok && data.reservation) {
      setReservations((prev) => prev.map((r) => (r.code === code ? data.reservation : r)));
      if (data.stats) setStats(data.stats);
      setActionMsg(`Reservation ${code} marked ${status}`);
    }
  };

  const toggleMenuAvailability = async (item: MenuItem) => {
    const nextAvail = item.available === false;
    const res = await fetch(`/api/admin/menu/${encodeURIComponent(item.id)}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ available: nextAvail }),
    });
    const data = await res.json();
    if (res.ok && data.item) {
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? data.item : m)));
      onMenuUpdated();
      setActionMsg(`${item.name} is now ${nextAvail ? 'Available' : 'Sold Out'}`);
    }
  };

  const startPriceEdit = (item: MenuItem) => {
    setEditingPriceId(item.id);
    const drafts: Record<string, number> = {};
    for (const opt of item.options) drafts[opt.label] = opt.price;
    setPriceDrafts(drafts);
  };

  const savePriceEdit = async (item: MenuItem) => {
    const updatedOptions = item.options.map((opt) => ({
      label: opt.label,
      price: Number(priceDrafts[opt.label] ?? opt.price),
    }));
    const res = await fetch(`/api/admin/menu/${encodeURIComponent(item.id)}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ options: updatedOptions }),
    });
    const data = await res.json();
    if (res.ok && data.item) {
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? data.item : m)));
      setEditingPriceId(null);
      onMenuUpdated();
      setActionMsg(`Updated prices for ${item.name}`);
    }
  };

  const deleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const data = await res.json();
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      if (data.stats) setStats(data.stats);
      setActionMsg('Review removed');
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (paymentFilter !== 'All' && o.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        (o.razorpayPaymentId || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, paymentFilter]);

  const filteredReservations = useMemo(() => {
    const q = resSearch.trim().toLowerCase();
    if (!q) return reservations;
    return reservations.filter(
      (r) =>
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q)
    );
  }, [reservations, resSearch]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (m) => m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
    );
  }, [menuItems, menuSearch]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#140407] text-[#FBF3E4] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="The Nawaabs Admin Dashboard"
    >
      {/* Top Bar */}
      <header className="px-4 sm:px-6 h-16 border-b border-[#D4AF37]/25 bg-[#1D070B] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-sm border border-[#D4AF37]/50 bg-[#2D0C12] grid place-items-center text-[#F6E29C] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-royal text-xl sm:text-2xl font-bold text-[#F6E29C] leading-none truncate">
              {RESTAURANT_INFO.name} · Admin Portal
            </h2>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#E5C358]/75 mt-1 truncate">
              Orders · Razorpay Payments · Reservations · Menu Control
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {token && (
            <>
              {lastSyncedAt && (
                <span className="hidden lg:inline text-[10px] text-[#F2E5CF]/60 tabular-nums mr-1">
                  Synced {lastSyncedAt}
                </span>
              )}
              <span
                title="Automatically locks after 10 minutes of inactivity"
                className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 text-[10px] font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/35 rounded-sm tabular-nums"
              >
                <Lock className="w-3 h-3" />
                Auto-lock {Math.floor(idleRemainingSec / 60)}:
                {String(idleRemainingSec % 60).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => loadAllData(true)}
                disabled={refreshing}
                title="Refresh records"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#D4AF37]/30 hover:bg-[#D4AF37]/10 rounded-sm cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{refreshing ? 'Syncing...' : 'Refresh'}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#D4AF37]/30 hover:bg-red-950/60 hover:border-red-400/50 rounded-sm cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lock</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleCloseAndLock}
            aria-label="Close and lock Admin Portal"
            title="Close & lock dashboard"
            className="w-9 h-9 grid place-items-center border border-[#D4AF37]/30 hover:bg-[#D4AF37]/15 rounded-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Auth Gate */}
      {!token ? (
        <div className="flex-1 grid place-items-center p-5 mughal-jaali overflow-y-auto">
          <div className="w-full max-w-md bg-[#22090D] border border-[#D4AF37]/40 rounded-sm p-7 sm:p-8 shadow-2xl">
            <div className="w-12 h-12 rounded-sm bg-[#330E15] border border-[#D4AF37]/40 grid place-items-center text-[#F6E29C] mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>

            {authLoading ? (
              <p className="text-center text-sm text-[#F2E5CF]/75 py-6">Checking security status...</p>
            ) : !configured ? (
              <form onSubmit={handleSetup} className="space-y-4">
                <div className="text-center">
                  <h3 className="font-royal text-3xl font-bold text-[#F6E29C]">
                    Set Admin Password
                  </h3>
                  <p className="text-xs text-[#F2E5CF]/75 mt-1.5 leading-relaxed">
                    First-run setup: create a strong admin password (stored securely hashed on the
                    server). This setup locks permanently once claimed.
                  </p>
                </div>

                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Create password (min 8 characters)"
                  className="w-full px-4 py-3 bg-[#140407] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-sm rounded-sm"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full px-4 py-3 bg-[#140407] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-sm rounded-sm"
                />
                {authError && <p className="text-xs text-red-300">{authError}</p>}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer disabled:opacity-60"
                >
                  {authBusy ? 'Securing Account...' : 'Create Admin Password & Enter'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="text-center">
                  <h3 className="font-royal text-3xl font-bold text-[#F6E29C]">Admin Sign In</h3>
                  <p className="text-xs text-[#F2E5CF]/75 mt-1.5">
                    {envControlled
                      ? 'Enter the ADMIN_PASSCODE configured in your server environment.'
                      : 'Enter your administrator password to manage orders, payments & menu.'}
                  </p>
                </div>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Admin password"
                  className="w-full px-4 py-3 bg-[#140407] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-sm rounded-sm"
                />
                {authError && <p className="text-xs text-red-300">{authError}</p>}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer disabled:opacity-60"
                >
                  {authBusy ? 'Verifying...' : 'Unlock Dashboard'}
                </button>
              </form>
            )}

            <div className="mt-5 pt-4 border-t border-[#D4AF37]/20 flex items-start gap-2 text-[11px] text-[#F2E5CF]/65 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Device-only session: unlocking on one device never unlocks the dashboard on any
                other phone or browser. Auto-locks after 10 min idle or when closed.
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Authenticated Dashboard Shell */
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* Sidebar Navigation */}
          <nav
            aria-label="Admin sections"
            className="md:w-56 shrink-0 bg-[#1A060A] border-b md:border-b-0 md:border-r border-[#D4AF37]/20 p-3 flex md:flex-col gap-1.5 overflow-x-auto no-scrollbar"
          >
            {(
              [
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'orders', label: 'Orders & Pay', icon: ShoppingBag },
                { id: 'reservations', label: 'Reservations', icon: CalendarCheck },
                { id: 'menu', label: 'Menu Control', icon: UtensilsCrossed },
                { id: 'reviews', label: 'Reviews', icon: Star },
                { id: 'security', label: 'Security', icon: KeyRound },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-sm text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#D4AF37] text-[#1A0709]'
                      : 'text-[#F2E5CF]/80 hover:bg-[#2D0C12] hover:text-[#F6E29C]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'orders' && orders.length > 0 && (
                    <span
                      className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-sm tabular-nums ${
                        active ? 'bg-[#1A0709]/20' : 'bg-[#D4AF37]/20 text-[#F6E29C]'
                      }`}
                    >
                      {orders.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
            {actionMsg && (
              <div className="px-4 py-2.5 bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs rounded-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {actionMsg}
              </div>
            )}

            {/* Razorpay Status Banner */}
            {stats && (
              <div
                className={`px-4 py-3 rounded-sm border text-xs flex flex-wrap items-center justify-between gap-2 ${
                  stats.paymentMode === 'live'
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                    : 'bg-amber-950/50 border-amber-400/40 text-amber-200'
                }`}
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Razorpay Gateway:{' '}
                  <strong>
                    {stats.paymentMode === 'live'
                      ? 'LIVE KEYS CONNECTED'
                      : 'TEST SANDBOX MODE (₹0 real charge · HMAC Verified)'}
                  </strong>
                </span>
                <span className="opacity-85">
                  {stats.paymentMode === 'live'
                    ? 'Accepting live UPI, Cards & Netbanking'
                    : 'Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Secrets for live payments'}
                </span>
              </div>
            )}

            {/* ===== TAB 1: OVERVIEW ===== */}
            {tab === 'overview' && stats && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="p-5 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C358]/80 font-semibold">
                      Verified Paid Revenue
                    </p>
                    <p className="font-royal text-4xl font-bold text-[#F6E29C] mt-2 tabular-nums">
                      ₹{stats.totalRevenuePaid.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-[#F2E5CF]/65 mt-1 tabular-nums">
                      {stats.paidOrdersCount} paid orders
                    </p>
                  </div>

                  <div className="p-5 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C358]/80 font-semibold">
                      Active Kitchen Orders
                    </p>
                    <p className="font-royal text-4xl font-bold text-[#F6E29C] mt-2 tabular-nums">
                      {stats.activeKitchenOrders}
                    </p>
                    <p className="text-xs text-[#F2E5CF]/65 mt-1 tabular-nums">
                      {stats.totalOrders} total orders placed
                    </p>
                  </div>

                  <div className="p-5 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C358]/80 font-semibold">
                      UPI vs Card Payments
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-[#F6E29C] font-semibold tabular-nums">
                        <Smartphone className="w-4 h-4 text-[#D4AF37]" />
                        {stats.upiOrdersCount} UPI
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#F6E29C] font-semibold tabular-nums">
                        <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                        {stats.cardOrdersCount} Card
                      </span>
                    </div>
                    <p className="text-xs text-[#F2E5CF]/65 mt-2 tabular-nums">
                      ₹{stats.pendingPaymentAmount.toLocaleString('en-IN')} pending online
                    </p>
                  </div>

                  <div className="p-5 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C358]/80 font-semibold">
                      Reservations &amp; Rating
                    </p>
                    <p className="font-royal text-4xl font-bold text-[#F6E29C] mt-2 tabular-nums">
                      {stats.confirmedReservations}
                    </p>
                    <p className="text-xs text-[#F2E5CF]/65 mt-1 tabular-nums">
                      Active tables · {stats.averageRating}★ ({stats.totalReviews.toLocaleString('en-IN')})
                    </p>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  <div className="bg-[#22090D] border border-[#D4AF37]/25 rounded-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-royal text-2xl text-[#F6E29C]">Recent Orders</h3>
                      <button
                        type="button"
                        onClick={() => setTab('orders')}
                        className="text-xs font-semibold text-[#E5C358] hover:underline cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>
                    {orders.length === 0 ? (
                      <p className="text-xs text-[#F2E5CF]/60 py-6 text-center">
                        No orders yet. Place a test order from the menu to verify payment tracking!
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {orders.slice(0, 5).map((o) => (
                          <div
                            key={o.orderCode}
                            className="p-3 bg-[#170508] border border-[#D4AF37]/15 rounded-sm flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#FCF7EC] truncate">
                                {o.orderCode} · {o.customerName}
                              </p>
                              <p className="text-[#F2E5CF]/65 truncate mt-0.5">
                                {o.paymentMethod} · {o.orderStatus}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-bold text-[#F6E29C] tabular-nums">₹{o.total}</p>
                              <span
                                className={`text-[10px] font-semibold ${
                                  o.paymentStatus === 'Paid'
                                    ? 'text-emerald-400'
                                    : o.paymentStatus === 'Failed'
                                    ? 'text-red-300'
                                    : 'text-amber-300'
                                }`}
                              >
                                {o.paymentStatus}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-[#22090D] border border-[#D4AF37]/25 rounded-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-royal text-2xl text-[#F6E29C]">Recent Table Bookings</h3>
                      <button
                        type="button"
                        onClick={() => setTab('reservations')}
                        className="text-xs font-semibold text-[#E5C358] hover:underline cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>
                    {reservations.length === 0 ? (
                      <p className="text-xs text-[#F2E5CF]/60 py-6 text-center">
                        No reservations booked yet.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {reservations.slice(0, 5).map((r) => (
                          <div
                            key={r.code}
                            className="p-3 bg-[#170508] border border-[#D4AF37]/15 rounded-sm flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#FCF7EC] truncate">
                                {r.code} · {r.name} ({r.guests} guests)
                              </p>
                              <p className="text-[#F2E5CF]/65 truncate mt-0.5">
                                {r.date} at {r.time} · {r.seating}
                              </p>
                            </div>
                            <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#D4AF37]/15 text-[#F6E29C] rounded-sm shrink-0">
                              {r.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ===== TAB 2: ORDERS & PAYMENTS ===== */}
            {tab === 'orders' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-[#E5C358]/60 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search order code, guest, phone, payment ID..."
                      className="w-full pl-9 pr-3 py-2.5 bg-[#22090D] border border-[#D4AF37]/25 focus:border-[#E5C358] focus:outline-none text-xs rounded-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['All', 'Paid', 'Pending', 'Failed', 'Pay at Restaurant'].map((pf) => (
                      <button
                        key={pf}
                        type="button"
                        onClick={() => setPaymentFilter(pf)}
                        className={`px-3 py-1.5 text-[11px] font-semibold rounded-sm border cursor-pointer ${
                          paymentFilter === pf
                            ? 'bg-[#D4AF37] text-[#1A0709] border-[#D4AF37]'
                            : 'bg-[#22090D] text-[#F2E5CF]/80 border-[#D4AF37]/25'
                        }`}
                      >
                        {pf}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="p-12 text-center bg-[#22090D] border border-dashed border-[#D4AF37]/25 rounded-sm text-sm text-[#F2E5CF]/70">
                    No matching orders found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((o) => (
                      <div
                        key={o.orderCode}
                        className="p-5 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-sm text-[#F6E29C]">
                                {o.orderCode}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-sm ${
                                  o.paymentStatus === 'Paid'
                                    ? 'bg-emerald-700/80 text-emerald-50'
                                    : o.paymentStatus === 'Failed'
                                    ? 'bg-red-800/80 text-red-100'
                                    : 'bg-amber-700/70 text-amber-50'
                                }`}
                              >
                                {o.paymentStatus}
                              </span>
                              {o.signatureVerified && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Signature Verified
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-[#FCF7EC] mt-1">
                              {o.customerName} · <span className="tabular-nums font-normal">{o.phone}</span> · {o.orderType}
                            </p>
                            <p className="text-xs text-[#F2E5CF]/70 mt-0.5">
                              {o.paymentMethod}
                              {o.paymentDetail ? ` (${o.paymentDetail})` : ''}
                              {o.razorpayPaymentId ? ` · ID: ${o.razorpayPaymentId}` : ''}
                            </p>
                            {o.failureReason && (
                              <p className="text-xs text-red-300 mt-1">Note: {o.failureReason}</p>
                            )}
                          </div>

                          <div className="text-right">
                            <p className="font-royal text-2xl font-bold text-[#F6E29C] tabular-nums">
                              ₹{o.total.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[10px] text-[#F2E5CF]/55">
                              {new Date(o.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="text-xs text-[#F2E5CF]/80 pt-2 border-t border-[#D4AF37]/15">
                          {o.items.map((it) => `${it.quantity}× ${it.name} (${it.variant})`).join(' · ')}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D4AF37]/15">
                          <label className="inline-flex items-center gap-2 text-xs text-[#E5C358]">
                            <span>Kitchen Status:</span>
                            <select
                              value={o.orderStatus}
                              onChange={(e) =>
                                updateOrder(o.orderCode, { orderStatus: e.target.value as OrderStatus })
                              }
                              className="px-2.5 py-1.5 bg-[#140407] border border-[#D4AF37]/35 rounded-sm text-xs text-[#FBF3E4]"
                            >
                              {ORDER_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </label>

                          {o.paymentStatus !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateOrder(o.orderCode, {
                                  markPaid: true,
                                  paymentMethod: 'Cash / Counter UPI',
                                })
                              }
                              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-sm cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ===== TAB 3: RESERVATIONS ===== */}
            {tab === 'reservations' && (
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-[#E5C358]/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={resSearch}
                    onChange={(e) => setResSearch(e.target.value)}
                    placeholder="Search reservation code, guest name, phone..."
                    className="w-full pl-9 pr-3 py-2.5 bg-[#22090D] border border-[#D4AF37]/25 focus:border-[#E5C358] focus:outline-none text-xs rounded-sm"
                  />
                </div>

                {filteredReservations.length === 0 ? (
                  <div className="p-12 text-center bg-[#22090D] border border-dashed border-[#D4AF37]/25 rounded-sm text-sm text-[#F2E5CF]/70">
                    No reservations found.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filteredReservations.map((r) => (
                      <div
                        key={r.code}
                        className="p-5 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono font-bold text-sm text-[#F6E29C]">{r.code}</p>
                            <p className="text-sm font-semibold text-[#FCF7EC] mt-0.5">{r.name}</p>
                            <p className="text-xs text-[#F2E5CF]/75 tabular-nums">{r.phone}</p>
                          </div>
                          <select
                            value={r.status}
                            onChange={(e) =>
                              updateReservationStatus(r.code, e.target.value as ReservationStatus)
                            }
                            className="px-2.5 py-1.5 bg-[#140407] border border-[#D4AF37]/35 rounded-sm text-xs text-[#F6E29C]"
                          >
                            {RES_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <p className="text-xs text-[#F2E5CF]/80">
                          {r.date} · {r.time} · <strong>{r.guests} guests</strong> · {r.seating}
                        </p>
                        {r.occasion && r.occasion !== 'None' && (
                          <p className="text-xs text-[#E5C358]">Occasion: {r.occasion}</p>
                        )}
                        {r.notes && <p className="text-xs text-[#F2E5CF]/65 italic">&ldquo;{r.notes}&rdquo;</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ===== TAB 4: MENU CONTROL (Live Price & Stock Editor) ===== */}
            {tab === 'menu' && (
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-[#E5C358]/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder="Search any dish or category to edit price / availability..."
                    className="w-full pl-9 pr-3 py-2.5 bg-[#22090D] border border-[#D4AF37]/25 focus:border-[#E5C358] focus:outline-none text-xs rounded-sm"
                  />
                </div>

                <div className="divide-y divide-[#D4AF37]/15 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm">
                  {filteredMenu.slice(0, 60).map((item) => {
                    const isEditing = editingPriceId === item.id;
                    const available = item.available !== false;
                    return (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-[#FCF7EC]">{item.name}</span>
                            <span className="text-[10px] uppercase tracking-wider text-[#E5C358]/75">
                              {item.category}
                            </span>
                            {!available && (
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-red-900 text-red-100 rounded-sm">
                                Sold Out
                              </span>
                            )}
                          </div>
                          {isEditing ? (
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              {item.options.map((opt) => (
                                <label
                                  key={opt.label}
                                  className="inline-flex items-center gap-1.5 text-xs text-[#F2E5CF]/80"
                                >
                                  <span>{opt.label}: ₹</span>
                                  <input
                                    type="number"
                                    min={10}
                                    max={25000}
                                    value={priceDrafts[opt.label] ?? opt.price}
                                    onChange={(e) =>
                                      setPriceDrafts((prev) => ({
                                        ...prev,
                                        [opt.label]: Number(e.target.value),
                                      }))
                                    }
                                    className="w-20 px-2 py-1 bg-[#140407] border border-[#D4AF37]/40 rounded-sm text-xs tabular-nums"
                                  />
                                </label>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-[#F2E5CF]/70 mt-0.5 tabular-nums">
                              {item.isMrp
                                ? 'MRP'
                                : item.options.map((o) => `${o.label}: ₹${o.price}`).join(' · ')}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {!item.isMrp &&
                            (isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => savePriceEdit(item)}
                                  className="px-3 py-1.5 bg-[#D4AF37] text-[#1A0709] text-xs font-bold rounded-sm cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingPriceId(null)}
                                  className="px-3 py-1.5 border border-[#D4AF37]/30 text-xs rounded-sm cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startPriceEdit(item)}
                                className="px-3 py-1.5 border border-[#D4AF37]/30 hover:border-[#D4AF37] text-xs rounded-sm cursor-pointer"
                              >
                                Edit Price
                              </button>
                            ))}

                          <button
                            type="button"
                            onClick={() => toggleMenuAvailability(item)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer ${
                              available
                                ? 'bg-emerald-900/60 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-900'
                                : 'bg-red-900/60 border border-red-400/40 text-red-100 hover:bg-red-900'
                            }`}
                          >
                            {available ? 'In Stock' : 'Mark Available'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===== TAB 5: REVIEWS MODERATION ===== */}
            {tab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-sm text-[#FCF7EC]">{rev.author}</p>
                          <p className="text-[11px] text-[#E5C358]/80">
                            {rev.role} · {rev.dateLabel} · {rev.rating}★
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteReview(rev.id)}
                          aria-label={`Delete review by ${rev.author}`}
                          className="p-1.5 text-[#F2E5CF]/55 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#F2E5CF]/80 leading-relaxed mt-2">{rev.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* ===== TAB 6: SECURITY & ACCESS CONTROL ===== */}
            {tab === 'security' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-6 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm space-y-4">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                    <h3 className="font-royal text-2xl text-[#F6E29C]">
                      Device-Only Admin Isolation
                    </h3>
                  </div>
                  <p className="text-xs text-[#F2E5CF]/80 leading-relaxed">
                    Even if you accidentally leave this dashboard unlocked on your counter PC, no
                    customer opening the website on their phone or another browser can access it.
                    Your login token lives only inside this tab&apos;s memory and never gets saved
                    to cookies or shared storage.
                  </p>
                  <ul className="space-y-2 text-xs text-[#F2E5CF]/80 pt-2 border-t border-[#D4AF37]/15">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Auto-locks after <strong>10 minutes</strong> of inactivity</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Auto-locks if tab stays minimized/hidden for <strong>2 minutes</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Instant server token revocation when you close (X) or refresh</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Brute-force lock: 5 wrong passwords pauses sign-in for 15 minutes</span>
                    </li>
                  </ul>

                  <div className="pt-3 border-t border-[#D4AF37]/15">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C358] font-semibold mb-2">
                      Active Payment Protections
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#F2E5CF]/75">
                      <li>• Server-side price recalculation (ignores tampered cart prices)</li>
                      <li>• Per-order signed payment session token (blocks forged callbacks)</li>
                      <li>• Replay protection (blocks reusing a paid transaction ID)</li>
                      <li>• HMAC-SHA256 signature &amp; live Razorpay API amount/status verification</li>
                      <li>• Payment endpoint rate limiting (25 requests / 5 min per IP)</li>
                    </ul>
                  </div>
                </div>

                <div className="p-6 bg-[#22090D] border border-[#D4AF37]/25 rounded-sm space-y-4">
                  <div className="flex items-center gap-2.5">
                    <KeyRound className="w-5 h-5 text-[#F6E29C] shrink-0" />
                    <h3 className="font-royal text-2xl text-[#F6E29C]">Change Admin Password</h3>
                  </div>

                  {envControlled ? (
                    <p className="text-xs text-amber-200/90 bg-amber-950/40 border border-amber-400/30 p-3.5 rounded-sm leading-relaxed">
                      Your admin password is managed via the <strong>ADMIN_PASSCODE</strong> server
                      environment variable. Update that secret on your server / Hostinger panel to
                      rotate it.
                    </p>
                  ) : (
                    <form onSubmit={handleChangePassword} className="space-y-3">
                      <p className="text-xs text-[#F2E5CF]/70">
                        Rotating your password immediately signs out all older sessions on every
                        device.
                      </p>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Current password"
                        className="w-full px-3.5 py-2.5 bg-[#140407] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-xs rounded-sm"
                      />
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password (min 8 characters)"
                        className="w-full px-3.5 py-2.5 bg-[#140407] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-xs rounded-sm"
                      />
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="w-full px-3.5 py-2.5 bg-[#140407] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-xs rounded-sm"
                      />
                      {pwdError && <p className="text-xs text-red-300">{pwdError}</p>}
                      {pwdSuccess && <p className="text-xs text-emerald-300">{pwdSuccess}</p>}
                      <button
                        type="submit"
                        disabled={pwdBusy}
                        className="w-full py-3 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer disabled:opacity-60"
                      >
                        {pwdBusy ? 'Updating Password...' : 'Update Password & Sign Out Old Sessions'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
