import { useState } from 'react';
import { Car, Location, Time } from '@carbon/icons-react';
import { CAR_PARKS } from '../data/catalog';
import { useBooking } from '../context/BookingContext';
import { CarParkMap } from './CarParkMap';

/**
 * "Select car park" — Figma LocationSelector (desktop 470:54601, mobile 470:55456),
 * merged with the parking map. Desktop: a compact list of car parks beside an
 * interactive map; mobile: 2 × 2 tiles with the map underneath. Selecting a
 * list row or a map pin sets the car park for every ticket in the booking.
 */
export function CarParkSelector() {
  const { carParkId, setCarPark } = useBooking();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const list = (

    <ul className="grid grid-cols-2 gap-3 lg:flex lg:flex-col lg:gap-3">
      {CAR_PARKS.map((park) => {
        const selected = park.id === carParkId;
        return (
          <li key={park.id} className="flex">
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => setCarPark(park.id)}
              onMouseEnter={() => setHoveredId(park.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(park.id)}
              onBlur={() => setHoveredId(null)}
              className={[
                'flex w-full rounded-md border bg-layer-01 p-4 text-left transition',
                'flex-col gap-3 lg:flex-row lg:items-center lg:gap-4 lg:px-5',
                selected
                  ? 'border-wimbledon-green ring-1 ring-wimbledon-green'
                  : 'border-border-strong hover:border-wimbledon-green/50',
              ].join(' ')}
            >
              <span className="flex items-center gap-2 lg:flex-1">
                <span
                  aria-hidden
                  className={`hidden h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white lg:flex ${
                    selected ? 'bg-wimbledon-purple' : 'bg-wimbledon-green'
                  }`}
                >
                  P
                </span>
                <span className="text-[16px] font-bold leading-[1.1] tracking-tightest text-text-primary lg:whitespace-nowrap">
                  {park.name}
                </span>
              </span>
              <span className="flex flex-col gap-1 lg:items-end">
                <span className="flex h-5 items-center gap-2 whitespace-nowrap text-[14px] leading-[1.2] tracking-tightest text-text-primary">
                  <Time size={16} className="shrink-0" />
                  {park.walkMinutes}min walk
                </span>
                <span className="flex h-5 items-center gap-2 whitespace-nowrap text-[14px] font-medium leading-[1.2] tracking-tightest text-[#004422]">
                  <Car size={16} className="shrink-0 text-text-primary" />
                  {park.spaces} spaces
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section className="border-b border-border-subtle bg-[rgba(204,224,214,0.25)]">
      <div className="mx-auto w-full max-w-shell px-3 py-6 lg:px-16 lg:py-10">
        <h2 className="flex h-7 items-center gap-2 text-text-primary">
          <Location size={20} className="shrink-0" />
          <span className="heading-display text-[18px] lg:text-[20px]">
            <span className="lg:hidden">Select car park</span>
            <span className="hidden lg:inline">Select car park location</span>
          </span>
        </h2>
        <p className="mt-2 text-[14px] leading-[1.5] tracking-tightest text-[#4a5565]">
          Choose your preferred parking location on the list or the map. This will apply to all
          tickets in your booking.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
          {list}
          <CarParkMap
            selectedId={carParkId}
            highlightedId={hoveredId}
            onSelect={setCarPark}
            className="h-[240px] lg:h-auto lg:min-h-[340px]"
            expandedOverlay={
              <div className="absolute left-3 top-3 z-[1000] w-[260px] rounded-[10px] bg-white p-3 shadow-panel">
                <p className="mb-2 px-1 text-[14px] font-medium tracking-tightest text-text-primary">
                  Select car park
                </p>
                <ul className="flex flex-col gap-1">
                  {CAR_PARKS.map((park) => {
                    const selected = park.id === carParkId;
                    return (
                      <li key={park.id}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setCarPark(park.id)}
                          onMouseEnter={() => setHoveredId(park.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-[14px] tracking-tightest transition ${
                            selected ? 'bg-[rgba(204,224,214,0.45)] font-bold' : 'hover:bg-neutral-05'
                          }`}
                        >
                          <span
                            className={`h-3 w-3 shrink-0 rounded-full ${
                              selected ? 'bg-wimbledon-purple' : 'bg-wimbledon-green'
                            }`}
                          />
                          <span className="flex-1 text-text-primary">{park.name}</span>
                          <span className="text-[12px] font-normal text-text-secondary">
                            {park.walkMinutes}min · {park.spaces}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
