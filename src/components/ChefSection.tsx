import { UtensilsCrossed } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function ChefSection() {
  return (
    <section
      id="chef"
      className="relative bg-[#1B070A] text-[#FBF3E4] py-20 md:py-28 overflow-hidden border-t border-[#D4AF37]/20"
    >
      <div className="pointer-events-none absolute inset-0 mughal-jaali opacity-60" />

      <div className="relative max-w-6xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Portrait Column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[420px] sm:min-h-[500px] lg:min-h-0 overflow-hidden bg-[#2C0B10] border border-[#D4AF37]/35">
              <img
                src={RESTAURANT_INFO.chefPortrait}
                alt="Chef Naved Patel, Executive Chef and Founder of The Nawaabs"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              {/* Subtle corner bottom caption scrim */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#150507]/95 via-[#150507]/55 to-transparent pt-20 pb-6 px-6">
                <p className="font-royal text-2xl sm:text-[26px] font-semibold text-[#F6E29C]">
                  Naved Patel
                </p>
                <p className="text-xs sm:text-sm text-[#F4E8D2]/80 mt-0.5">
                  Executive Chef &amp; Culinary Director · The Nawaabs
                </p>
              </div>
            </div>
          </div>

          {/* Editorial Bio Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#E5C358] font-medium mb-4">
              <span className="h-px w-10 bg-[#D4AF37]/70" />
              <span>The Master Behind the Handi</span>
            </div>

            <h2 className="font-royal text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.1] font-semibold text-[#FCF7EC] mb-6 [text-wrap:balance]">
              Chef Naved Patel &amp; the Legacy of Awadh
            </h2>

            <div className="space-y-4 text-[15px] sm:text-base text-[#F2E5CF]/88 leading-[1.75] max-w-2xl">
              <p>
                Step into a realm of royal elegance and culinary heritage at{' '}
                <strong className="text-[#F6E29C] font-semibold">The Nawaabs</strong>, an authentic Awadhi destination with proud branches in Mumbai, Pune, and Agra.
              </p>
              <p>
                The Nawaabs is the brainchild of <strong className="text-[#F6E29C] font-semibold">Chef Naved Patel</strong>, who brings over <strong className="text-[#FCF7EC]">12 years of experience</strong> and <strong className="text-[#FCF7EC]">60+ brand associations</strong> in the hospitality industry to create a dining experience unlike any other.
              </p>
              <p>
                Every dish is meticulously prepared in the traditional <em className="text-[#F6E29C] font-royal text-lg not-italic">dum pukht</em> style — sealed slow-cooking in copper vessels, simmered patiently in pure ghee, and infused with hand-pounded Lucknowi spices to preserve the fading grandeur of Awadhi royal kitchens.
              </p>
            </div>

            {/* Clean Typographic Career Highlights (No Card Soup, No Pill Spam) */}
            <div className="mt-10 pt-8 border-t border-[#D4AF37]/25 grid grid-cols-3 gap-4 sm:gap-8">
              <div>
                <p className="font-royal text-3xl sm:text-4xl font-semibold text-[#E5C358] tabular-nums">
                  12+
                </p>
                <p className="text-xs sm:text-sm text-[#F2E5CF]/75 mt-1">
                  Years of culinary mastery
                </p>
              </div>
              <div>
                <p className="font-royal text-3xl sm:text-4xl font-semibold text-[#E5C358] tabular-nums">
                  60+
                </p>
                <p className="text-xs sm:text-sm text-[#F2E5CF]/75 mt-1">
                  Hospitality brand associations
                </p>
              </div>
              <div>
                <p className="font-royal text-3xl sm:text-4xl font-semibold text-[#E5C358] tabular-nums">
                  3
                </p>
                <p className="text-xs sm:text-sm text-[#F2E5CF]/75 mt-1">
                  Cities · Mumbai, Pune, Agra
                </p>
              </div>
            </div>

            {/* Quiet Culinary Quote */}
            <blockquote className="mt-8 pt-6 border-t border-[#D4AF37]/15 flex items-start gap-3.5 text-[#F6E29C]/90">
              <UtensilsCrossed className="w-4 h-4 mt-1 shrink-0 text-[#D4AF37]" />
              <p className="font-royal italic text-xl sm:text-2xl leading-snug">
                “Where taste meets tradition, and every visit is a celebration of culture and royal culinary artistry.”
              </p>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
