import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Clock, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface ResolvedPlace {
  position: { lat: number; lng: number };
  name: string;
  address: string;
  mapsUri?: string;
}

function RestaurantMapInner() {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [place, setPlace] = useState<ResolvedPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [mapError, setMapError] = useState('');
  const inFlightRef = useRef<Promise<ResolvedPlace | null> | null>(null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!placesLib || fetchedRef.current) return;

    let cancelled = false;
    const { Place } = placesLib;

    const existing = inFlightRef.current;
    const request: Promise<ResolvedPlace | null> =
      existing ??
      Place.searchByText({
        textQuery: 'The Nawaabs 18A/5/4-D Fatehabad Rd Bansal Nagar Tajganj Agra Uttar Pradesh 282001',
        fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
        maxResultCount: 1,
      }).then(
        (res: {
          places?: Array<{
            location?: { lat: () => number; lng: () => number };
            displayName?: string;
            formattedAddress?: string;
            googleMapsURI?: string;
          }>;
        }): ResolvedPlace | null => {
          const found = res.places?.[0];
          if (!found?.location) return null;
          return {
            position: {
              lat: found.location.lat(),
              lng: found.location.lng(),
            },
            name: found.displayName || RESTAURANT_INFO.name,
            address: found.formattedAddress || RESTAURANT_INFO.address,
            mapsUri: found.googleMapsURI,
          };
        }
      );

    if (!existing) {
      inFlightRef.current = request;
    }

    request
      .then((resolved) => {
        if (cancelled) return;
        fetchedRef.current = true;
        if (resolved) {
          setPlace(resolved);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        fetchedRef.current = true;
        const msg = String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('Quota') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setMapError('Live pin lookup is temporarily unavailable. Use the Directions link below.');
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  const placeLat = place?.position.lat;
  const placeLng = place?.position.lng;

  useEffect(() => {
    if (!map || placeLat === undefined || placeLng === undefined) return;
    map.panTo({ lat: placeLat, lng: placeLng });
    map.setZoom(16);
  }, [map, placeLat, placeLng]);

  // Regional neutral Agra viewport center until Places API returns exact location
  const defaultCenter = { lat: 27.163, lng: 78.042 };

  return (
    <div className="absolute inset-0">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        defaultCenter={defaultCenter}
        defaultZoom={13}
        gestureHandling="cooperative"
        disableDefaultUI={false}
        style={{ width: '100%', height: '100%' }}
      >
        {place && (
          <>
            <AdvancedMarker
              position={place.position}
              onClick={() => setInfoOpen(true)}
              title={place.name}
            >
              <Pin background="#5A1320" glyphColor="#F6E29C" borderColor="#D4AF37" />
            </AdvancedMarker>
            {infoOpen && (
              <InfoWindow
                position={place.position}
                onCloseClick={() => setInfoOpen(false)}
              >
                <div className="p-1 text-[#1B070A] max-w-[220px]">
                  <p className="font-semibold text-sm">{place.name}</p>
                  <p className="text-xs text-neutral-700 mt-0.5 leading-snug">{place.address}</p>
                  <a
                    href={
                      place.mapsUri ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        RESTAURANT_INFO.name + ' ' + RESTAURANT_INFO.address
                      )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1.5 text-xs font-semibold text-[#5A1320] underline"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </InfoWindow>
            )}
          </>
        )}
      </GoogleMap>
      {mapError && (
        <div className="absolute bottom-3 left-3 right-3 px-3 py-2 bg-[#1A0709]/90 border border-[#D4AF37]/40 text-xs text-[#F6E29C]">
          {mapError}
        </div>
      )}
    </div>
  );
}

export default function LocationMapSection() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${RESTAURANT_INFO.name}, ${RESTAURANT_INFO.address}`
  )}`;

  return (
    <section
      id="location"
      className="bg-[#180609] text-[#FBF3E4] py-20 md:py-28 border-t border-[#D4AF37]/25"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Contact & Details Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#E5C358] font-medium mb-3">
                <span className="h-px w-10 bg-[#D4AF37]/70" />
                <span>Find Us in Agra</span>
              </div>

              <h2 className="font-royal text-[clamp(2.1rem,3.8vw,3.2rem)] font-semibold text-[#FCF7EC] leading-tight mb-6">
                Visit The Nawaabs
              </h2>

              <div className="space-y-5 text-sm text-[#F2E5CF]/88">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#E5C358] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#FCF7EC] mb-0.5">Address</p>
                    <p className="leading-relaxed">{RESTAURANT_INFO.address}</p>
                    <p className="text-xs text-[#E5C358]/80 mt-1">
                      Plus Code: {RESTAURANT_INFO.plusCode}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#E5C358] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#FCF7EC] mb-0.5">Opening Hours</p>
                    <p>{RESTAURANT_INFO.hours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#E5C358] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#FCF7EC] mb-0.5">Reservations &amp; Desk</p>
                    <a
                      href={RESTAURANT_INFO.phoneHref}
                      className="text-[#F6E29C] hover:underline tabular-nums"
                    >
                      {RESTAURANT_INFO.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Clean Amenities List (Unboxed) */}
              <div className="mt-8 pt-6 border-t border-[#D4AF37]/20">
                <p className="text-xs uppercase tracking-[0.2em] text-[#E5C358] font-medium mb-3">
                  Amenities &amp; Offerings
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#F2E5CF]/78">
                  {RESTAURANT_INFO.highlights.map((item, idx) => (
                    <span key={item}>
                      {item}
                      {idx < RESTAURANT_INFO.highlights.length - 1 && (
                        <span aria-hidden="true" className="ml-4 text-[#D4AF37]/40">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors whitespace-nowrap"
              >
                <Navigation className="w-4 h-4" />
                Get Directions
              </a>
              <a
                href={RESTAURANT_INFO.phoneHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#D4AF37]/60 text-[#F6E29C] hover:bg-[#D4AF37]/10 text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                Call Now
              </a>
            </div>
          </div>

          {/* Interactive Google Map Column */}
          <div className="lg:col-span-7 relative h-[400px] sm:h-[460px] lg:h-auto lg:min-h-[500px] border border-[#D4AF37]/35 bg-[#240A0E] overflow-hidden">
            {apiKey ? (
              <APIProvider apiKey={apiKey} language="en" region="IN">
                <RestaurantMapInner />
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <MapPin className="w-10 h-10 text-[#E5C358] mb-3" />
                <p className="font-royal text-2xl text-[#F6E29C] mb-2">{RESTAURANT_INFO.name}</p>
                <p className="text-sm text-[#F2E5CF]/80 max-w-md mb-5">{RESTAURANT_INFO.address}</p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#D4AF37] text-[#1A0709] text-xs font-semibold uppercase tracking-wider rounded-sm"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
