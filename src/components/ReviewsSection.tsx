import { useEffect, useState, type FormEvent } from 'react';
import { Star, CheckCircle2, MessageSquarePlus } from 'lucide-react';
import type { GuestReview } from '../types';
import { INITIAL_REVIEWS } from '../data/restaurantData';

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<GuestReview[]>(INITIAL_REVIEWS);
  const [avgRating, setAvgRating] = useState(4.6);
  const [totalCount, setTotalCount] = useState(3731);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState('');
  const [dishTried, setDishTried] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (data.stats) {
          setAvgRating(data.stats.averageRating ?? 4.6);
          setTotalCount(data.stats.totalReviews ?? 3731);
        }
      })
      .catch(() => {
        // Keep seeded authentic reviews visible gracefully
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, dishTried, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not submit your review. Please try again.');
        return;
      }
      if (data.review) {
        setReviews((prev) => [data.review, ...prev]);
      }
      if (data.stats) {
        setTotalCount(data.stats.totalReviews);
      }
      setAuthor('');
      setDishTried('');
      setRating(5);
      setComment('');
      setShowForm(false);
      setSuccessMsg('Thank you! Your review has been shared with our guests.');
    } catch {
      setErrorMsg('Network error while saving your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="bg-[#21080C] text-[#FBF3E4] py-20 md:py-28 border-t border-[#D4AF37]/25"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* Header + Score Summary */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#E5C358] font-medium mb-3">
              <span className="h-px w-10 bg-[#D4AF37]/70" />
              <span>Voices from the Table</span>
            </div>
            <h2 className="font-royal text-[clamp(2.1rem,3.8vw,3.3rem)] font-semibold text-[#FCF7EC] leading-tight">
              Guest Reviews &amp; Experiences
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="font-royal text-5xl font-semibold text-[#E5C358] tabular-nums leading-none">
                {avgRating.toFixed(1)}
              </span>
              <div>
                <div className="flex items-center gap-0.5 mb-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${n <= Math.round(avgRating) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-[#D4AF37]/40'}`}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#F2E5CF]/75 tabular-nums">
                  Based on {totalCount.toLocaleString()} reviews
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowForm((s) => !s);
                setSuccessMsg('');
                setErrorMsg('');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#D4AF37] text-[#F6E29C] hover:bg-[#D4AF37] hover:text-[#1A0709] text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageSquarePlus className="w-4 h-4" />
              {showForm ? 'Close Form' : 'Write a Review'}
            </button>
          </div>
        </div>

        {/* Success Message */}
        {successMsg && (
          <div className="mb-8 px-4 py-3 bg-[#1E3B2B] border border-emerald-500/40 text-emerald-100 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Submit Review Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-12 p-6 sm:p-8 bg-[#2C0C12] border border-[#D4AF37]/35 max-w-2xl"
          >
            <h3 className="font-royal text-2xl font-semibold text-[#F6E29C] mb-5">
              Share Your Royal Dining Experience
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs text-[#F2E5CF]/80 mb-1.5" htmlFor="rev-author">
                  Your Name *
                </label>
                <input
                  id="rev-author"
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                  className="w-full px-3.5 py-2.5 bg-[#1B070A] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-sm text-[#FCF7EC] rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F2E5CF]/80 mb-1.5" htmlFor="rev-dish">
                  Dish Tried (optional)
                </label>
                <input
                  id="rev-dish"
                  type="text"
                  value={dishTried}
                  onChange={(e) => setDishTried(e.target.value)}
                  placeholder="e.g., Nalli Nihari, Tundey Kebab"
                  className="w-full px-3.5 py-2.5 bg-[#1B070A] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-sm text-[#FCF7EC] rounded-sm"
                />
              </div>
            </div>

            <div className="mb-4">
              <span className="block text-xs text-[#F2E5CF]/80 mb-1.5">Your Rating *</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-[#D4AF37]/35'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-xs text-[#F2E5CF]/80 mb-1.5" htmlFor="rev-comment">
                Review *
              </label>
              <textarea
                id="rev-comment"
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell future guests what you loved about the food, ambience, or hospitality..."
                className="w-full px-3.5 py-2.5 bg-[#1B070A] border border-[#D4AF37]/30 focus:border-[#E5C358] focus:outline-none text-sm text-[#FCF7EC] rounded-sm resize-y"
              />
            </div>

            {errorMsg && <p className="text-sm text-red-300 mb-4">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#D4AF37] hover:bg-[#E5C358] disabled:opacity-60 text-[#1A0709] text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer"
            >
              {submitting ? 'Publishing...' : 'Submit Review'}
            </button>
          </form>
        )}

        {/* Reviews Grid */}
        {loading && reviews.length === 0 ? (
          <p className="text-sm text-[#F2E5CF]/70">Loading guest reviews...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reviews.slice(0, 8).map((rev) => (
              <article
                key={rev.id}
                className="p-6 bg-[#2A0B10] border border-[#D4AF37]/18 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= rev.rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-[#D4AF37]/30'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#F2E5CF]/60">{rev.dateLabel}</span>
                  </div>

                  <p className="text-sm text-[#F2E5CF]/86 leading-relaxed mb-3">
                    “{rev.comment}”
                  </p>

                  {rev.dishTried && (
                    <p className="text-xs text-[#E5C358]/85">Tried: {rev.dishTried}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#D4AF37]/12">
                  <p className="font-semibold text-sm text-[#FCF7EC]">{rev.author}</p>
                  <p className="text-[11px] text-[#F2E5CF]/60">
                    {rev.role}
                    {rev.source ? ` · ${rev.source}` : ''}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
