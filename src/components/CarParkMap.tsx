import { useEffect, useRef, useState } from 'react';
import type * as Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Maximize, Minimize } from '@carbon/icons-react';
import { CAR_PARKS, VENUE } from '../data/catalog';

// OpenStreetMap standard tiles — fine for prototyping. For production traffic
// swap in a keyed provider (MapTiler, Stadia, Mapbox…) per the OSM tile policy.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

type LeafletLib = typeof Leaflet;

function pinIcon(L: LeafletLib, selected: boolean, active: boolean) {
  const size = selected || active ? 40 : 32;
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    html: `<div class="carpark-pin${selected ? ' is-selected' : ''}${active ? ' is-active' : ''}" style="width:${size}px;height:${size}px"><span>P</span></div>`,
  });
}

function venueIcon(L: LeafletLib) {
  return L.divIcon({
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: '<div class="venue-pin"><img src="/assets/icons/tennis.svg" alt="" width="18" height="18" /></div>',
  });
}

interface CarParkMapProps {
  selectedId: string;
  /** Car park highlighted from outside (e.g. hovering a list row). */
  highlightedId?: string | null;
  onSelect: (id: string) => void;
  /** Extra UI shown over the map only while it is expanded to full screen. */
  expandedOverlay?: React.ReactNode;
  className?: string;
}

/**
 * Interactive Leaflet map of the bookable car parks around the All England
 * Club. Clicking a pin selects that car park. Leaflet is imported lazily
 * because it needs `window` at import time (keeps SSR / the smoke test happy).
 */
export function CarParkMap({
  selectedId,
  highlightedId = null,
  onSelect,
  expandedOverlay,
  className = '',
}: CarParkMapProps) {
  const [expanded, setExpanded] = useState(false);
  const [ready, setReady] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<LeafletLib | null>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markersRef = useRef<Record<string, Leaflet.Marker>>({});
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let map: Leaflet.Map | null = null;

    import('leaflet').then((mod) => {
      const L: LeafletLib = (mod as unknown as { default?: LeafletLib }).default ?? mod;
      if (cancelled || !containerRef.current || mapRef.current) return;
      leafletRef.current = L;

      const m = L.map(containerRef.current, {
        scrollWheelZoom: false,
        zoomControl: false,
        zoomSnap: 0.25,
      });
      L.control.zoom({ position: 'bottomleft' }).addTo(m);
      L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(m);

      L.marker([VENUE.lat, VENUE.lng], { icon: venueIcon(L), keyboard: false, zIndexOffset: -100 })
        .bindTooltip(VENUE.name, { direction: 'top', offset: [0, -18], className: 'carpark-label' })
        .addTo(m);

      CAR_PARKS.forEach((park) => {
        markersRef.current[park.id] = L.marker([park.lat, park.lng], {
          icon: pinIcon(L, false, false),
          title: park.name,
          riseOnHover: true,
        })
          .bindTooltip(park.name, {
            permanent: true,
            direction: 'right',
            offset: [14, -18],
            className: 'carpark-label',
          })
          .on('click', () => onSelectRef.current(park.id))
          .addTo(m);
      });

      const bounds = L.latLngBounds([
        [VENUE.lat, VENUE.lng],
        ...CAR_PARKS.map((p) => [p.lat, p.lng] as [number, number]),
      ]);
      m.fitBounds(bounds, { padding: [40, 40], maxZoom: 17 });
      mapRef.current = m;
      map = m;
      setReady(true);
    });

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  // Restyle pins when the selection / highlight changes.
  useEffect(() => {
    const L = leafletRef.current;
    if (!L) return;
    CAR_PARKS.forEach((park) => {
      const marker = markersRef.current[park.id];
      if (!marker) return;
      const selected = park.id === selectedId;
      const active = park.id === highlightedId;
      marker.setIcon(pinIcon(L, selected, active));
      marker.setZIndexOffset(active ? 1000 : selected ? 500 : 0);
    });
  }, [selectedId, highlightedId, ready]);

  // Full-screen toggle: resize, allow wheel zoom, close on Escape, lock page scroll.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = window.setTimeout(() => map.invalidateSize(), 50);
    if (expanded) map.scrollWheelZoom.enable();
    else map.scrollWheelZoom.disable();

    if (!expanded) return () => window.clearTimeout(t);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false);
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [expanded]);

  return (
    <div
      className={
        expanded
          ? 'fixed inset-0 z-50 isolate bg-[#f3f4f6]'
          : `relative isolate overflow-hidden rounded-md border border-border-strong bg-[#f3f4f6] ${className}`
      }
      role={expanded ? 'dialog' : undefined}
      aria-modal={expanded || undefined}
      aria-label={expanded ? 'Car park map' : undefined}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Map of car parks around the All England Club, Wimbledon"
      />

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label={expanded ? 'Close full-screen map' : 'Enlarge map'}
        className="absolute right-3 top-3 z-[1000] inline-flex h-9 items-center gap-2 rounded-md bg-white px-3 text-[14px] font-medium tracking-tightest text-text-primary shadow-bottom transition hover:bg-neutral-05"
      >
        {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
        <span className={expanded ? '' : 'hidden lg:inline'}>{expanded ? 'Close' : 'Enlarge'}</span>
      </button>

      {expanded && expandedOverlay}
    </div>
  );
}
