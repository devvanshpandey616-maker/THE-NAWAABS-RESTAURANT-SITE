import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, OrderRecord, PaymentConfig } from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';
import RazorpayTestModal from './RazorpayTestModal';

interface RazorpayWindowInstance {
  open: () => void;
  on: (event: string, handler: (res: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayWindowInstance;
  }
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [orderType, setOrderType] = useState<'Dine-in Pre-order' | 'Takeaway'>('Dine-in Pre-order');
  const [paymentChoice, setPaymentChoice] = useState<'razorpay' | 'offline'>('razorpay');
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    mode: 'sandbox',
    keyId: '',
    currency: 'INR',
    businessName: RESTAURANT_INFO.name,
  });
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  // Active sandbox payment session
  const [sandboxSession, setSandboxSession] = useState<{
    orderCode: string;
    razorpayOrderId: string;
    paymentToken: string;
    amount: number;
    customerName: string;
    phone: string;
  } | null>(null);

  // Fetch Razorpay mode configuration whenever drawer opens
  useEffect(() => {
    if (!open) return;
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((data: PaymentConfig) => {
        if (data?.mode) setPaymentConfig(data);
      })
      .catch(() => {
        // Keep safe default sandbox indicator
      });
  }, [open]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const serviceCharge = orderType === 'Dine-in Pre-order' ? Math.round(subtotal * 0.05) : 0;
  const gst = Math.round((subtotal + serviceCharge) * 0.05);
  const total = subtotal + serviceCharge + gst;

  const verifyWithServer = async (payload: {
    orderCode: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    paymentToken: string;
    method: string;
    detail?: string;
  }) => {
    const res = await fetch('/api/payments/razorpay/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.verified) {
      throw new Error(data.error || 'Payment verification failed. Contact the restaurant.');
    }
    setSandboxSession(null);
    setConfirmedOrder(data.order);
    onClearCart();
    setCustomerName('');
    setPhone('');
    setNotes('');
    setErrorMsg('');
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setSubmitting(true);

    try {
      // Option 2: Pay at Restaurant (Offline)
      if (paymentChoice === 'offline') {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ customerName, phone, orderType, notes, items }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || 'Could not place order.');
          return;
        }
        setConfirmedOrder(data.order);
        onClearCart();
        setCustomerName('');
        setPhone('');
        setNotes('');
        return;
      }

      // Option 1: Pay Online via Razorpay (UPI + Card)
      const orderRes = await fetch('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, phone, orderType, notes, items }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setErrorMsg(orderData.error || 'Could not initiate secure payment.');
        return;
      }

      if (orderData.mode === 'live' && orderData.keyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setErrorMsg('Could not load Razorpay Checkout. Please check your connection and retry.');
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency || 'INR',
          name: RESTAURANT_INFO.name,
          description: `${orderType} · Ref ${orderData.order.orderCode}`,
          order_id: orderData.razorpayOrderId,
          prefill: { name: customerName, contact: phone },
          notes: { orderCode: orderData.order.orderCode, orderType },
          theme: { color: '#5A1320' },
          method: { upi: true, card: true, netbanking: true, wallet: true },
          handler: async (resp: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              setSubmitting(true);
              await verifyWithServer({
                orderCode: orderData.order.orderCode,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
                paymentToken: orderData.paymentToken,
                method: 'UPI / Card (Razorpay)',
              });
            } catch (err) {
              setErrorMsg(err instanceof Error ? err.message : 'Payment verification failed.');
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              fetch('/api/payments/razorpay/fail', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderCode: orderData.order.orderCode,
                  razorpayOrderId: orderData.razorpayOrderId,
                  paymentToken: orderData.paymentToken,
                  reason: 'Checkout closed by guest before payment completion.',
                }),
              }).catch(() => {});
              setErrorMsg('Payment window closed. Your items are still in your bag — retry anytime.');
            },
          },
        });

        rzp.on('payment.failed', (failRes) => {
          const reason = failRes?.error?.description || 'Payment declined by bank.';
          fetch('/api/payments/razorpay/fail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderCode: orderData.order.orderCode,
              razorpayOrderId: orderData.razorpayOrderId,
              paymentToken: orderData.paymentToken,
              reason,
            }),
          }).catch(() => {});
          setErrorMsg(`${reason} Please retry with UPI or another card.`);
        });

        rzp.open();
        return;
      }

      // Interactive Sandbox Mode (runs real server-side HMAC-SHA256 verification)
      setSandboxSession({
        orderCode: orderData.order.orderCode,
        razorpayOrderId: orderData.razorpayOrderId,
        paymentToken: orderData.paymentToken,
        amount: orderData.order.total,
        customerName: orderData.order.customerName,
        phone: orderData.order.phone,
      });
    } catch {
      setErrorMsg('Network error placing order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end">
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-xs"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Your Order Bag"
          className="relative w-full max-w-md bg-[#1D070B] border-l border-[#D4AF37]/30 text-[#FBF3E4] h-full flex flex-col shadow-2xl"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#D4AF37]/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#E5C358]" />
              <div>
                <h2 className="font-royal text-2xl font-semibold text-[#F6E29C] leading-none">
                  Your Order Bag
                </h2>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#E5C358]/70 mt-1">
                  Secure Razorpay Checkout
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order bag"
              className="w-9 h-9 grid place-items-center text-[#F2E5CF]/80 hover:text-white border border-[#D4AF37]/25 rounded-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {confirmedOrder ? (
              /* ===== VERIFIED RECEIPT SCREEN ===== */
              <div className="py-4">
                <div className="text-center mb-5">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                  <h3 className="font-royal text-3xl text-[#F6E29C]">
                    {confirmedOrder.paymentStatus === 'Paid'
                      ? 'Payment Verified!'
                      : 'Order Confirmed'}
                  </h3>
                  <p className="text-xs text-[#F2E5CF]/80 mt-1">
                    {confirmedOrder.paymentStatus === 'Paid'
                      ? 'Your payment is securely verified and sent to our kitchen.'
                      : 'Please pay when you dine or collect your order.'}
                  </p>
                </div>

                {/* Printable Digital Receipt */}
                <div className="p-5 bg-[#FAF2E3] text-[#2C0E13] rounded-sm border-2 border-[#D4AF37]/70 space-y-3 shadow-lg">
                  <div className="flex items-start justify-between pb-3 border-b border-[#4A1018]/15">
                    <div>
                      <p className="font-royal text-2xl font-bold text-[#4A1018] leading-none">
                        {RESTAURANT_INFO.name}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#8B6B15] font-semibold mt-1">
                        {confirmedOrder.orderType}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm ${
                        confirmedOrder.paymentStatus === 'Paid'
                          ? 'bg-emerald-700 text-white'
                          : 'bg-amber-700 text-white'
                      }`}
                    >
                      {confirmedOrder.paymentStatus === 'Paid' ? 'VERIFIED PAID' : 'PAY AT COUNTER'}
                    </span>
                  </div>

                  <div className="text-xs space-y-1.5 pb-3 border-b border-[#4A1018]/15">
                    <div className="flex justify-between">
                      <span className="text-[#5B2D33]">Order Ref</span>
                      <strong className="font-mono text-[#4A1018]">{confirmedOrder.orderCode}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5B2D33]">Guest</span>
                      <strong className="text-[#2C0E13]">{confirmedOrder.customerName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5B2D33]">Method</span>
                      <strong className="text-[#2C0E13]">
                        {confirmedOrder.paymentMethod}
                        {confirmedOrder.paymentDetail ? ` (${confirmedOrder.paymentDetail})` : ''}
                      </strong>
                    </div>
                    {confirmedOrder.razorpayPaymentId && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5B2D33] shrink-0">Payment ID</span>
                        <strong className="font-mono text-[11px] text-emerald-800 truncate">
                          {confirmedOrder.razorpayPaymentId}
                        </strong>
                      </div>
                    )}
                    {confirmedOrder.signatureVerified && (
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold pt-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        HMAC-SHA256 Server Signature Verified
                      </div>
                    )}
                    {confirmedOrder.paymentMode === 'sandbox' && (
                      <p className="text-[10px] text-amber-900 bg-amber-100 border border-amber-300 px-2 py-1 rounded-sm mt-1">
                        Test Sandbox Receipt — No real money was debited.
                      </p>
                    )}
                  </div>

                  <ul className="space-y-1 text-xs pb-3 border-b border-[#4A1018]/15">
                    {confirmedOrder.items.map((it) => (
                      <li key={it.key} className="flex justify-between gap-2">
                        <span className="truncate">
                          {it.quantity}× {it.name} ({it.variant})
                        </span>
                        <span className="tabular-nums shrink-0">₹{it.price * it.quantity}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-1 text-xs tabular-nums">
                    <div className="flex justify-between text-[#5B2D33]">
                      <span>Subtotal</span>
                      <span>₹{confirmedOrder.subtotal}</span>
                    </div>
                    <div className="flex justify-between text-[#5B2D33]">
                      <span>Service Charge (5%)</span>
                      <span>₹{confirmedOrder.serviceCharge}</span>
                    </div>
                    <div className="flex justify-between text-[#5B2D33]">
                      <span>GST (5%)</span>
                      <span>₹{confirmedOrder.gst}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#4A1018]/20 text-base font-bold text-[#4A1018]">
                      <span>Total {confirmedOrder.paymentStatus === 'Paid' ? 'Paid' : 'Payable'}</span>
                      <span>₹{confirmedOrder.total}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 mt-5">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 border border-[#D4AF37]/40 text-[#F6E29C] hover:bg-[#D4AF37]/10 text-xs font-semibold uppercase tracking-wider rounded-sm cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedOrder(null);
                      onClose();
                    }}
                    className="flex-1 py-3 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="py-20 text-center">
                <ShoppingBag className="w-10 h-10 text-[#D4AF37]/40 mx-auto mb-3" />
                <p className="font-royal text-2xl text-[#F6E29C] mb-1">Your bag is empty</p>
                <p className="text-sm text-[#F2E5CF]/70">
                  Add signature dishes or menu favourites to pre-order with secure UPI or card payment.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Order items */}
                <ul className="divide-y divide-[#D4AF37]/15">
                  {items.map((item) => (
                    <li key={item.key} className="py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm text-[#FCF7EC] leading-snug">{item.name}</p>
                        <p className="text-xs text-[#E5C358]/80 mt-0.5 tabular-nums">
                          {item.variant} · ₹{item.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="inline-flex items-center border border-[#D4AF37]/30 rounded-sm">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-7 h-7 grid place-items-center hover:bg-[#D4AF37]/15 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs tabular-nums font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-7 h-7 grid place-items-center hover:bg-[#D4AF37]/15 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-[#F2E5CF]/55 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Totals */}
                <div className="pt-3 border-t border-[#D4AF37]/25 space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-[#F2E5CF]/80">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#F2E5CF]/80">
                    <span>Service Charge (5% dine-in)</span>
                    <span>₹{serviceCharge}</span>
                  </div>
                  <div className="flex justify-between text-[#F2E5CF]/80">
                    <span>GST (5%)</span>
                    <span>₹{gst}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#D4AF37]/20 text-base font-semibold text-[#F6E29C]">
                    <span>Total Payable</span>
                    <span>₹{total}</span>
                  </div>
                </div>

                {/* Checkout Form */}
                <form id="order-checkout-form" onSubmit={handleCheckout} className="space-y-4 pt-1">
                  {/* Order Mode */}
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#2A0B10] rounded-sm">
                    {(['Dine-in Pre-order', 'Takeaway'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setOrderType(mode)}
                        className={`py-2 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                          orderType === mode
                            ? 'bg-[#D4AF37] text-[#1A0709]'
                            : 'text-[#F2E5CF]/75 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {/* Guest Details */}
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name *"
                      className="w-full px-3.5 py-2.5 bg-[#150507] border border-[#D4AF37]/25 focus:border-[#E5C358] focus:outline-none text-sm rounded-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-Digit Mobile Number *"
                      className="w-full px-3.5 py-2.5 bg-[#150507] border border-[#D4AF37]/25 focus:border-[#E5C358] focus:outline-none text-sm rounded-sm"
                    />
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Spice preference or table note (optional)"
                      className="w-full px-3.5 py-2 bg-[#150507] border border-[#D4AF37]/25 focus:border-[#E5C358] focus:outline-none text-sm rounded-sm resize-none"
                    />
                  </div>

                  {/* ===== PROMINENT TRUSTED PAYMENT METHOD SELECTOR ===== */}
                  <div className="space-y-2.5 pt-2 border-t border-[#D4AF37]/20">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C358]">
                        Payment Method
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        256-bit Secured
                      </span>
                    </div>

                    {/* Recommended: Razorpay UPI + Card */}
                    <button
                      type="button"
                      onClick={() => setPaymentChoice('razorpay')}
                      className={`w-full text-left p-3.5 rounded-sm border transition-all cursor-pointer ${
                        paymentChoice === 'razorpay'
                          ? 'border-[#D4AF37] bg-[#2D0C12] shadow-[0_0_0_1px_rgba(212,175,55,0.45)]'
                          : 'border-[#D4AF37]/22 bg-[#150507] hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center gap-1 text-[#F6E29C]">
                            <Smartphone className="w-4 h-4" />
                            <CreditCard className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#FCF7EC] leading-tight">
                              Pay Online · Razorpay
                            </p>
                            <p className="text-[11px] text-[#F2E5CF]/70 mt-0.5">
                              UPI (GPay, PhonePe, Paytm) &amp; Cards (Visa, RuPay, MC)
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 grid place-items-center ${
                            paymentChoice === 'razorpay' ? 'border-[#D4AF37]' : 'border-[#D4AF37]/35'
                          }`}
                        >
                          {paymentChoice === 'razorpay' && (
                            <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                          )}
                        </span>
                      </div>
                      {paymentConfig.mode === 'sandbox' && (
                        <p className="text-[10px] text-amber-300/90 mt-2 pt-2 border-t border-[#D4AF37]/15">
                          Test Sandbox Active — try UPI &amp; Card payments with zero real charge.
                        </p>
                      )}
                    </button>

                    {/* Alternative: Pay at Restaurant */}
                    <button
                      type="button"
                      onClick={() => setPaymentChoice('offline')}
                      className={`w-full text-left p-3.5 rounded-sm border transition-all cursor-pointer ${
                        paymentChoice === 'offline'
                          ? 'border-[#D4AF37] bg-[#2D0C12] shadow-[0_0_0_1px_rgba(212,175,55,0.45)]'
                          : 'border-[#D4AF37]/22 bg-[#150507] hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Store className="w-4 h-4 text-[#E5C358]" />
                          <div>
                            <p className="text-sm font-semibold text-[#FCF7EC] leading-tight">
                              Pay at Restaurant
                            </p>
                            <p className="text-[11px] text-[#F2E5CF]/70 mt-0.5">
                              Cash, UPI, or Card directly at our Tajganj counter
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 grid place-items-center ${
                            paymentChoice === 'offline' ? 'border-[#D4AF37]' : 'border-[#D4AF37]/35'
                          }`}
                        >
                          {paymentChoice === 'offline' && (
                            <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                          )}
                        </span>
                      </div>
                    </button>
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-red-950/70 border border-red-400/40 rounded-sm flex items-start gap-2 text-xs text-red-200">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                </form>
              </div>
            )}
          </div>

          {!confirmedOrder && items.length > 0 && (
            <div className="px-6 py-4 border-t border-[#D4AF37]/20 bg-[#150507] space-y-2">
              <button
                type="submit"
                form="order-checkout-form"
                disabled={submitting}
                className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#E5C358] disabled:opacity-60 text-[#1A0709] text-xs font-bold tracking-wider uppercase rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2 tabular-nums"
              >
                {paymentChoice === 'razorpay' && <Lock className="w-3.5 h-3.5" />}
                {submitting
                  ? 'Connecting Securely...'
                  : paymentChoice === 'razorpay'
                  ? `Pay ₹${total.toLocaleString('en-IN')} with Razorpay`
                  : `Confirm ${orderType} · ₹${total.toLocaleString('en-IN')}`}
              </button>
              <p className="text-[10px] text-center text-[#F2E5CF]/55">
                Server-verified pricing · Instant digital receipt with order code
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Interactive Razorpay Test Sandbox Modal (when live keys aren't set yet) */}
      {sandboxSession && (
        <RazorpayTestModal
          open={Boolean(sandboxSession)}
          orderCode={sandboxSession.orderCode}
          razorpayOrderId={sandboxSession.razorpayOrderId}
          paymentToken={sandboxSession.paymentToken}
          amount={sandboxSession.amount}
          customerName={sandboxSession.customerName}
          phone={sandboxSession.phone}
          onClose={() => {
            const active = sandboxSession;
            setSandboxSession(null);
            fetch('/api/payments/razorpay/fail', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderCode: active.orderCode,
                razorpayOrderId: active.razorpayOrderId,
                paymentToken: active.paymentToken,
                reason: 'Checkout closed before payment completion.',
              }),
            }).catch(() => {});
            setErrorMsg('Payment window closed. Your items remain in your bag — retry anytime.');
          }}
          onSuccess={async (payload) => {
            await verifyWithServer({
              orderCode: sandboxSession.orderCode,
              paymentToken: sandboxSession.paymentToken,
              ...payload,
            });
          }}
          onFailure={(reason) => {
            setErrorMsg(reason);
          }}
        />
      )}
    </>
  );
}
