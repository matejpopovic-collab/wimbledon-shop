import { ArrowRight } from '@carbon/icons-react';
import { DAYS } from '../data/catalog';
import { useBooking } from '../context/BookingContext';

/**
 * "SELECT DATE" (one day per transaction) — Figma Days (desktop 470:54599, mobile 470:55443).
 * 235px band, content vertically centred. Desktop: 14 × 90px chips, 4px gap
 * (fills the 1312 container exactly). Mobile: auto-width chips, 8px gap,
 * horizontal scroll with a "Scroll for more days →" hint.
 */
export function DateSelector() {
  const { selectedDates, toggleDate } = useBooking();

  return (
    <section id="championship-dates" className="border-b border-border-subtle bg-white">
      <div className="mx-auto flex min-h-[235px] w-full max-w-shell flex-col justify-center px-3 py-5 lg:px-16">
        <div className="flex flex-col gap-1">
          <h2 className="heading-display text-[18px] text-text-primary lg:text-[24px]">
            Select date
          </h2>
          <p className="text-[14px] leading-[1.5] tracking-tightest text-[#4a5565] lg:text-[16px]">
            Choose one day per booking. To park on another day, complete this booking and start a new one.
          </p>
        </div>

        <ul className="no-scrollbar -mx-3 mt-6 flex gap-2 overflow-x-auto px-3 lg:mx-0 lg:gap-1 lg:px-0">
          {DAYS.map((day) => {
            const selected = selectedDates.includes(day.date);
            return (
              <li key={day.date} className="shrink-0">
                <button
                  type="button"
                  disabled={day.soldOut}
                  aria-pressed={selected}
                  onClick={() => toggleDate(day.date)}
                  className={[
                    'flex h-16 min-w-[56px] flex-col items-center justify-center gap-1 rounded-[4px] p-2 text-center transition lg:w-[90px] lg:px-6',
                    day.soldOut
                      ? 'cursor-not-allowed bg-[#e4e9f1] text-neutral-25'
                      : selected
                        ? 'bg-wimbledon-green text-white'
                        : 'bg-[#e4e9f1] text-[#4d5358] hover:bg-[#cdd3da]',
                  ].join(' ')}
                >
                  <span className="whitespace-nowrap text-[14px] font-medium leading-[1.2] tracking-tightest">
                    {day.label}
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-medium uppercase leading-[1.2] tracking-tightest">
                    {day.short}
                  </span>
                  {day.soldOut && <span className="sr-only">, sold out</span>}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Mobile/tablet only — the row overflows below the desktop width. */}
        <p className="mt-6 flex items-center justify-end gap-2 text-[16px] leading-[1.5] tracking-tightest text-[#4a5565] lg:hidden">
          Scroll for more days
          <ArrowRight size={16} className="text-text-primary" />
        </p>
      </div>
    </section>
  );
}
