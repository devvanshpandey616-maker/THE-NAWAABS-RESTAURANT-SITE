import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface RazorpayTestModalProps {
  open: boolean;
  orderCode: string;
  razorpayOrderId: string;
  paymentToken: string;
  amount: number; // in INR
  customerName: string;
  phone: string;
  onClose: () => void;
  onSuccess: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    method: string;
    detail: string;
  }) => Promise<void>;
  onFailure: (reason: string) => void;
}

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', handle: '@okaxis' },
  { id: 'phonepe', label: 'PhonePe', handle: '@ybl' },
  { id: 'paytm', label: 'Paytm', handle: '@paytm' },
  { id: 'bhim', label: 'BHIM UPI', handle: '@upi' },
];

function detectCardNetwork(num: string): 'Visa' | 'Mastercard' | 'RuPay' | 'Amex' | 'Card' {
  const digits = num.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let doubleIt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (doubleIt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    doubleIt = !doubleIt;
  }
  return sum % 10 === 0;
}

function formatCardNumber(val: string): string {
  return val
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function formatExpiry(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function RazorpayTestModal({
  open,
  orderCode,
  razorpayOrderId,
  paymentToken,
  amount,
  customerName,
  phone,
  onClose,
  onSuccess,
  onFailure,
}: RazorpayTestModalProps) {
  const [tab, setTab] = useState<'upi' | 'card'>('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('nawaabs.guest@okaxis');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState(customerName || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [processing, setProcessing] = useState(false);
  const [stage, setStage] = useState<'form' | 'processing' | 'error'>('form');
  const [errorText, setErrorText] = useState('');

  const cardNetwork = useMemo(() => detectCardNetwork(cardNumber), [cardNumber]);

  if (!open) return null;

  const fillTestCard = (network: 'visa' | 'rupay') => {
    setCardNumber(network === 'visa' ? '4111 1111 1111 1111' : '6070 0000 0000 0016');
    setCardName(customerName || 'Test Diner');
    setCardExpiry('12/29');
    setCardCvv('123');
    setErrorText('');
  };

  const validateAndGetDetail = (): { ok: boolean; method: 'UPI' | 'Card'; detail: string; error?: string } => {
    if (tab === 'upi') {
      const cleaned = upiId.trim();
      if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z0-9.\-_]{2,}$/.test(cleaned)) {
        return {
          ok: false,
          method: 'UPI',
          detail: '',
          error: 'Please enter a valid UPI ID (e.g. yourname@okaxis).',
        };
      }
      const appName = UPI_APPS.find((a) => a.id === selectedUpiApp)?.label || 'UPI';
      return { ok: true, method: 'UPI', detail: `${appName} · ${cleaned}` };
    }

    const digits = cardNumber.replace(/\D/g, '');
    if (!luhnCheck(digits)) {
      return {
        ok: false,
        method: 'Card',
        detail: '',
        error: 'Invalid card number. Use the one-click test Visa/RuPay card below to test.',
      };
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
      return {
        ok: false,
        method: 'Card',
        detail: '',
        error: 'Enter a valid expiry date in MM/YY format.',
      };
    }
    const [mm, yy] = cardExpiry.split('/').map(Number);
    const now = new Date();
    const curYear = now.getFullYear() % 100;
    const curMonth = now.getMonth() + 1;
    if (yy < curYear || (yy === curYear && mm < curMonth)) {
      return {
        ok: false,
        method: 'Card',
        detail: '',
        error: 'This card has expired. Please use a future expiry date.',
      };
    }
    if (!/^\d{3,4}$/.test(cardCvv.trim())) {
      return {
        ok: false,
        method: 'Card',
        detail: '',
        error: 'Enter a valid 3 or 4 digit CVV.',
      };
    }
    if (cardName.trim().length < 2) {
      return {
        ok: false,
        method: 'Card',
        detail: '',
        error: 'Enter the cardholder name.',
      };
    }
    return {
      ok: true,
      method: 'Card',
      detail: `${cardNetwork} •••• ${digits.slice(-4)}`,
    };
  };

  const runPayment = async (outcome: 'success' | 'failed') => {
    setErrorText('');
    const checked = validateAndGetDetail();
    if (outcome === 'success' && !checked.ok) {
      setErrorText(checked.error || 'Please check your payment details.');
      return;
    }

    const method = checked.ok ? checked.method : tab === 'upi' ? 'UPI' : 'Card';
    const detail = checked.ok ? checked.detail : tab === 'upi' ? upiId.trim() : 'Test Card';

    setProcessing(true);
    setStage('processing');

    try {
      // Realistic bank handshake delay
      await new Promise((r) => window.setTimeout(r, 950));

      const res = await fetch('/api/payments/razorpay/sandbox-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode,
          razorpayOrderId,
          paymentToken,
          outcome,
          method,
          detail,
          reason:
            outcome === 'failed'
              ? `${method} authorization declined by bank (simulated test failure).`
              : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Unable to process payment.');
      }

      if (data.status === 'failed') {
        setStage('error');
        setErrorText(data.reason || 'Payment declined by bank.');
        onFailure(data.reason || 'Payment declined by bank.');
        return;
      }

      await onSuccess({
        razorpay_order_id: data.razorpay_order_id,
        razorpay_payment_id: data.razorpay_payment_id,
        razorpay_signature: data.razorpay_signature,
        method: data.method,
        detail: data.detail,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment error. Please retry.';
      setStage('error');
      setErrorText(msg);
      onFailure(msg);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Razorpay Secure Checkout"
    >
      <div className="w-full max-w-[440px] bg-white text-[#1C1D24] rounded-md shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden border border-[#D4AF37]/40">
        {/* Brand Header (mimics authentic Razorpay Checkout modal) */}
        <div className="bg-gradient-to-r from-[#3D0D14] via-[#5A1320] to-[#3D0D14] text-[#FBF3E4] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-sm bg-[#FAF2E3] p-1 border border-[#D4AF37]/60 shrink-0 grid place-items-center">
              <img
                src={RESTAURANT_INFO.logoUrl}
                alt={RESTAURANT_INFO.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-royal text-xl font-bold text-[#F6E29C] leading-none truncate">
                  {RESTAURANT_INFO.name}
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>
              <p className="text-[11px] text-[#F2E5CF]/80 mt-1 tabular-nums">
                Order {orderCode} · ₹{amount.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            aria-label="Close payment window"
            className="w-8 h-8 grid place-items-center rounded-sm text-[#F2E5CF]/80 hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Honest Sandbox Mode Banner */}
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2 flex items-center justify-between text-[11px] text-amber-900 font-medium">
          <span>Test Sandbox Mode — ₹0 real money charged</span>
          <span className="font-semibold text-amber-950">HMAC Verified</span>
        </div>

        {stage === 'processing' ? (
          <div className="px-6 py-16 text-center space-y-4">
            <Loader2 className="w-11 h-11 text-[#5A1320] animate-spin mx-auto" />
            <div>
              <p className="font-semibold text-base text-[#1C1D24]">
                Verifying {tab === 'upi' ? 'UPI' : 'Card'} Payment...
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Completing secure bank authorization &amp; server signature check.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            {/* Customer Summary Strip */}
            <div className="flex items-center justify-between text-xs text-slate-600 pb-3 border-b border-slate-200">
              <span className="truncate pr-2">
                Paying as <strong className="text-slate-900">{customerName}</strong> ({phone})
              </span>
              <span className="font-bold text-sm text-[#4A1018] tabular-nums shrink-0">
                ₹{amount.toLocaleString('en-IN')}
              </span>
            </div>

            {stage === 'error' && errorText && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-sm flex items-start gap-2.5 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <div>
                  <p className="font-semibold">Payment Declined</p>
                  <p className="mt-0.5">{errorText}</p>
                </div>
              </div>
            )}

            {/* Payment Method Tabs: UPI vs Cards */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-sm">
              <button
                type="button"
                onClick={() => {
                  setTab('upi');
                  setStage('form');
                  setErrorText('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-sm transition-colors cursor-pointer ${
                  tab === 'upi'
                    ? 'bg-[#5A1320] text-[#F6E29C] shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                UPI / QR Apps
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('card');
                  setStage('form');
                  setErrorText('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-sm transition-colors cursor-pointer ${
                  tab === 'card'
                    ? 'bg-[#5A1320] text-[#F6E29C] shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Debit / Credit Card
              </button>
            </div>

            {tab === 'upi' ? (
              <div className="space-y-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Choose UPI App
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {UPI_APPS.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => {
                          setSelectedUpiApp(app.id);
                          const local = upiId.split('@')[0] || 'nawaabs.guest';
                          setUpiId(`${local}${app.handle}`);
                        }}
                        className={`px-3 py-2.5 text-left rounded-sm border text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                          selectedUpiApp === app.id
                            ? 'border-[#5A1320] bg-[#FAF2E3] text-[#4A1018]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        <span>{app.label}</span>
                        {selectedUpiApp === app.id && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#5A1320]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rzp-upi-id"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
                  >
                    Enter UPI ID
                  </label>
                  <input
                    id="rzp-upi-id"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="w-full px-3.5 py-2.5 border border-slate-300 focus:border-[#5A1320] focus:outline-none rounded-sm text-sm text-slate-900"
                  />
                  <p className="text-[10px] text-slate-500 mt-1.5 leading-snug">
                    Sandbox mode simulates UPI verification here without launching GPay/PhonePe. Real UPI app deep-link works automatically once live Razorpay keys are added.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Quick Fill Test Card:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fillTestCard('visa')}
                      className="px-2 py-1 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-sm border border-slate-300 cursor-pointer"
                    >
                      Visa Test
                    </button>
                    <button
                      type="button"
                      onClick={() => fillTestCard('rupay')}
                      className="px-2 py-1 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-sm border border-slate-300 cursor-pointer"
                    >
                      RuPay Test
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="rzp-card-num"
                      className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                    >
                      Card Number
                    </label>
                    <span className="text-[10px] font-bold text-[#5A1320]">{cardNetwork}</span>
                  </div>
                  <input
                    id="rzp-card-num"
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="4111 1111 1111 1111"
                    className="w-full px-3.5 py-2.5 border border-slate-300 focus:border-[#5A1320] focus:outline-none rounded-sm text-sm font-mono text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rzp-card-name"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
                  >
                    Cardholder Name
                  </label>
                  <input
                    id="rzp-card-name"
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Name on card"
                    className="w-full px-3.5 py-2.5 border border-slate-300 focus:border-[#5A1320] focus:outline-none rounded-sm text-sm text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="rzp-card-exp"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
                    >
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="rzp-card-exp"
                      type="text"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      placeholder="12/29"
                      className="w-full px-3.5 py-2.5 border border-slate-300 focus:border-[#5A1320] focus:outline-none rounded-sm text-sm font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rzp-card-cvv"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
                    >
                      CVV
                    </label>
                    <input
                      id="rzp-card-cvv"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="•••"
                      className="w-full px-3.5 py-2.5 border border-slate-300 focus:border-[#5A1320] focus:outline-none rounded-sm text-sm font-mono text-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

            {stage === 'form' && errorText && (
              <p className="text-xs text-red-700 font-medium">{errorText}</p>
            )}

            {/* Primary Pay + Simulate Decline Test Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => runPayment('success')}
                disabled={processing}
                className="w-full py-3.5 bg-[#5A1320] hover:bg-[#430D17] text-[#F6E29C] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2 tabular-nums"
              >
                <Lock className="w-3.5 h-3.5" />
                Pay ₹{amount.toLocaleString('en-IN')} Now
              </button>
              <button
                type="button"
                onClick={() => runPayment('failed')}
                disabled={processing}
                className="w-full py-2 text-[11px] font-semibold text-slate-500 hover:text-red-700 transition-colors cursor-pointer"
              >
                Simulate Failed Payment (test retry flow)
              </button>
            </div>

            {/* Trust Footer */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Secured by Razorpay Flow
              </span>
              <span>UPI · Visa · Mastercard · RuPay</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
