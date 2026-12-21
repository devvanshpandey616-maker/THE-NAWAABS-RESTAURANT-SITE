import { useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Clock, Search, Users } from 'lucide-react';
import type { Reservation } from '../types';

const TIME_SLOTS = [
  '12:30 PM',
  '1:15 PM',
  '2:00 PM',
  '2:45 PM',
  '6:30 PM',
  '7:15 PM',
  '8:00 PM',
  '8:45 PM',
  '9:30 PM',
  '10:15 PM',
  '11:00 PM',
];

const SEATING_OPTIONS = [
  'Main Royal Dining Hall',
  'Rooftop Seating',
  'Private Dining Room',
  'Family Booth',
];

const OCCASIONS = ['None', 'Birthday', 'Anniversary', 'Family Dinner', 'Business Meal'];

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function ReservationSection() {
  const [mode, setMode] = useState<'book' | 'lookup'>('book');

  // Booking form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [time, setTime] = useState('8:00 PM');
  const [guests, setGuests] = useState(4);
  const [seating, setSeating] = useState(SEATING_OPTIONS[0]);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  // Lookup state
  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState<Reservation | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          date,
          time,
          guests,
          seating,
          occasion,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not confirm your reservation.');
        return;
      }
      setConfirmed(data.reservation);
    } catch {
      setErrorMsg('Network error submitting reservation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    const cleaned = lookupCode.trim().toUpperCase();
    if (!cleaned) {
      setLookupError('Please enter your booking reference (e.g., NWB-4821).');
      return;
    }
    setLookupLoading(true);
    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'No booking found for that code.');
        return;
      }
      setLookupResult(data.reservation);
    } catch {
      setLookupError('Network error checking booking.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCancelBooking = async (code: string) => {
    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(code)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.reservation) {
        setLookupResult(data.reservation);
        if (confirmed?.code === code) setConfirmed(data.reservation);
      }
    } catch {
      setLookupError('Could not cancel booking right now.');
    }
  };

  return (
    <section
      id="reserve"
      className="ivory-parchment text-[#2C0E13] py-20 md:py-28 border-t border-[#D4AF37]/40"
    >
      <div className="max-w-5xl mx-auto px-5 md:px-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#8B6B15] font-semibold mb-3">
            <span className="h-px w-8 bg-[#B08B22]" />
            <span>Royal Hospitality</span>
            <span className="h-px w-8 bg-[#B08B22]" />
          </div>
          <h2 className="font-royal text-[clamp(2.2rem,4vw,3.4rem)] font-bold text-[#4A1018] leading-tight">
            Reserve Your Table
          </h2>
          <p className="text-sm sm:text-base text-[#4B262B]/80 mt-2 max-w-lg mx-auto">
            Lunch and dinner reservations recommended. Open daily until 11:45 PM at Fatehabad Road, Tajganj, Agra.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1 bg-[#EFE3CA] rounded-sm">
            <button
              type="button"
              onClick={() => setMode('book')}
              className={`px-5 py-2 text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer ${
                mode === 'book' ? 'bg-[#4A1018] text-[#FAF2E3]' : 'text-[#4A1018]/80'
              }`}
            >
              Book a Table
            </button>
            <button
              type="button"
              onClick={() => setMode('lookup')}
              className={`px-5 py-2 text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer ${
                mode === 'lookup' ? 'bg-[#4A1018] text-[#FAF2E3]' : 'text-[#4A1018]/80'
              }`}
            >
              Manage Booking
            </button>
          </div>
        </div>

        {mode === 'book' ? (
          confirmed ? (
            <div className="max-w-xl mx-auto p-8 bg-white/85 border border-[#B08B22]/50 text-center shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto mb-3" />
              <h3 className="font-royal text-3xl font-bold text-[#4A1018] mb-1">
                Table {confirmed.status}
              </h3>
              <p className="text-sm text-[#4B262B]/80 mb-6">
                Booking Reference:{' '}
                <strong className="text-[#4A1018] font-bold tracking-wider tabular-nums">
                  {confirmed.code}
                </strong>
              </p>

              <div className="grid grid-cols-2 gap-4 text-left text-sm border-y border-[#4A1018]/15 py-5 mb-6">
                <div>
                  <span className="block text-xs text-[#8B6B15] uppercase tracking-wider">Guest</span>
                  <span className="font-semibold">{confirmed.name}</span>
                </div>
                <div>
                  <span className="block text-xs text-[#8B6B15] uppercase tracking-wider">Party</span>
                  <span className="font-semibold tabular-nums">{confirmed.guests} Guests</span>
                </div>
                <div>
                  <span className="block text-xs text-[#8B6B15] uppercase tracking-wider">Date</span>
                  <span className="font-semibold tabular-nums">{confirmed.date}</span>
                </div>
                <div>
                  <span className="block text-xs text-[#8B6B15] uppercase tracking-wider">Time</span>
                  <span className="font-semibold tabular-nums">{confirmed.time}</span>
                </div>
                <div className="col-span-2">
                  <span className="block text-xs text-[#8B6B15] uppercase tracking-wider">Seating</span>
                  <span className="font-semibold">{confirmed.seating}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  setName('');
                  setPhone('');
                  setEmail('');
                  setNotes('');
                }}
                className="px-6 py-2.5 bg-[#4A1018] text-[#FAF2E3] text-xs font-semibold uppercase tracking-wider rounded-sm cursor-pointer"
              >
                Make Another Reservation
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleBook}
              className="p-6 sm:p-10 bg-white/80 border border-[#4A1018]/18 shadow-sm space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="res-date" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                    <Calendar className="w-3.5 h-3.5" /> Date *
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    min={getTodayIso()}
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="res-guests" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                    <Users className="w-3.5 h-3.5" /> Guests *
                  </label>
                  <select
                    id="res-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20].map((g) => (
                      <option key={g} value={g}>
                        {g} {g === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="res-seating" className="block text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                    Seating Preference
                  </label>
                  <select
                    id="res-seating"
                    value={seating}
                    onChange={(e) => setSeating(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm"
                  >
                    {SEATING_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Time Slot Selector */}
              <div>
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2.5">
                  <Clock className="w-3.5 h-3.5" /> Preferred Time Slot *
                </span>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTime(slot)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-sm border transition-colors cursor-pointer tabular-nums ${
                        time === slot
                          ? 'bg-[#4A1018] text-[#FAF2E3] border-[#4A1018]'
                          : 'bg-[#FAF2E3] text-[#4A1018]/85 border-[#4A1018]/20 hover:border-[#4A1018]/60'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="res-name" className="block text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                    Full Name *
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Rohan Verma"
                    className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm"
                  />
                </div>
                <div>
                  <label htmlFor="res-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                    Phone Number *
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm"
                  />
                </div>
                <div>
                  <label htmlFor="res-email" className="block text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                    Email (optional)
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rohan@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm"
                  />
                </div>
                <div>
                  <label htmlFor="res-occasion" className="block text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                    Occasion
                  </label>
                  <select
                    id="res-occasion"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm"
                  >
                    {OCCASIONS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="res-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#6E4822] mb-2">
                  Special Requests (optional)
                </label>
                <textarea
                  id="res-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="High chair, wheelchair seating, mild spice preference, cake surprise..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm resize-y"
                />
              </div>

              {errorMsg && <p className="text-sm text-red-700 font-medium">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-10 py-3.5 bg-[#4A1018] hover:bg-[#621621] disabled:opacity-60 text-[#F7E8C2] text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer"
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Table Reservation'}
              </button>
            </form>
          )
        ) : (
          <div className="max-w-xl mx-auto p-6 sm:p-8 bg-white/80 border border-[#4A1018]/18">
            <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Enter Booking Code (e.g., NWB-4821)"
                className="flex-1 px-4 py-2.5 bg-[#FAF2E3] border border-[#4A1018]/22 focus:border-[#9E7818] focus:outline-none text-sm rounded-sm uppercase"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#4A1018] text-[#FAF2E3] text-xs font-semibold uppercase tracking-wider rounded-sm cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                {lookupLoading ? 'Searching...' : 'Find Booking'}
              </button>
            </form>

            {lookupError && <p className="mt-4 text-sm text-red-700">{lookupError}</p>}

            {lookupResult && (
              <div className="mt-6 pt-5 border-t border-[#4A1018]/15 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <strong className="font-royal text-2xl text-[#4A1018]">{lookupResult.code}</strong>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8B6B15]">
                    Status: {lookupResult.status}
                  </span>
                </div>
                <p><strong>Guest:</strong> {lookupResult.name} ({lookupResult.guests} guests)</p>
                <p className="tabular-nums"><strong>When:</strong> {lookupResult.date} at {lookupResult.time}</p>
                <p><strong>Seating:</strong> {lookupResult.seating}</p>
                {lookupResult.status === 'Confirmed' && (
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(lookupResult.code)}
                    className="mt-3 px-4 py-2 border border-red-700 text-red-800 hover:bg-red-800 hover:text-white text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
                  >
                    Cancel Reservation
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
