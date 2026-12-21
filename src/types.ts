export type DietType = 'veg' | 'non-veg' | 'egg';

export interface PriceOption {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  description: string;
  diet: DietType;
  priceText: string;
  options: PriceOption[];
  isMrp?: boolean;
  isSignature?: boolean;
  portion?: string;
  image?: string;
  available?: boolean;
}

export interface SignatureDish {
  id: string;
  name: string;
  carouselLabel?: [string, string];
  description: string;
  portion: string;
  price: number;
  diet: DietType;
  image: string;
  isCarouselFeatured: boolean;
  /** Zoom scale to crop circular gold-rimmed bowl edge cleanly */
  circleScale?: number;
  /** Rich Mughlai jewel theme for the lazy-susan carousel */
  theme?: {
    bg: string;
    ink: string;
    accent: string;
    eyebrow: string;
  };
}

export interface GuestReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  dateLabel: string;
  dishTried?: string;
  comment: string;
  source?: string;
  createdAt: string;
}

export type ReservationStatus = 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled';

export interface Reservation {
  code: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guests: number;
  seating: string;
  occasion: string;
  notes: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface CartItem {
  key: string;
  id: string;
  name: string;
  variant: string;
  price: number;
  diet: DietType;
  quantity: number;
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Pay at Restaurant';
export type OrderStatus = 'Pending Payment' | 'Confirmed' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';
export type PaymentMode = 'live' | 'sandbox' | 'offline';

export interface OrderRecord {
  orderCode: string;
  customerName: string;
  phone: string;
  orderType: 'Dine-in Pre-order' | 'Takeaway';
  notes: string;
  items: CartItem[];
  subtotal: number;
  serviceCharge: number;
  gst: number;
  total: number;
  createdAt: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  paymentDetail?: string;
  paymentMode: PaymentMode;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  signatureVerified?: boolean;
  paidAt?: string;
  failureReason?: string;
}

export interface PaymentConfig {
  mode: 'live' | 'sandbox';
  keyId: string;
  currency: string;
  businessName: string;
}

export interface AdminOverviewStats {
  totalRevenuePaid: number;
  pendingPaymentAmount: number;
  totalOrders: number;
  paidOrdersCount: number;
  activeKitchenOrders: number;
  totalReservations: number;
  confirmedReservations: number;
  averageRating: number;
  totalReviews: number;
  upiOrdersCount: number;
  cardOrdersCount: number;
  paymentMode: 'live' | 'sandbox';
}
