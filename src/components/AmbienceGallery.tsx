import { RESTAURANT_INFO } from '../data/restaurantData';

export default function AmbienceGallery() {
  return (
    <section className="bg-[#180609] py-20 md:py-24 border-t border-[#D4AF37]/25">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#E5C358] font-medium mb-3">
              <span className="h-px w-10 bg-[#D4AF37]/70" />
              <span>Tajganj, Agra</span>
            </div>
            <h2 className="font-royal text-[clamp(2rem,3.6vw,3rem)] font-semibold text-[#FCF7EC] leading-tight">
              Inside The Nawaabs
            </h2>
          </div>
          <p className="text-sm text-[#F2E5CF]/75 max-w-md">
            Hand-embossed maroon walls, brass lattice partitions, chandeliers, and warm Awadhi hospitality steps away from Fatehabad Road.
          </p>
        </div>

        {/* Asymmetric 3-column Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {RESTAURANT_INFO.gallery.map((photo, index) => (
            <figure
              key={photo.src}
              className={`group relative overflow-hidden bg-[#26090D] border border-[#D4AF37]/20 ${
                index === 0 || index === 2 ? 'lg:col-span-2 aspect-[16/9]' : 'aspect-[4/3] lg:aspect-auto lg:min-h-[260px]'
              }`}
            >
              <img
                src={photo.src}
                alt={photo.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#150507]/90 via-[#150507]/45 to-transparent pt-14 pb-4 px-5">
                <p className="font-royal text-xl font-semibold text-[#F6E29C] leading-snug">
                  {photo.title}
                </p>
                <p className="text-xs text-[#F2E5CF]/80 mt-0.5">{photo.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
