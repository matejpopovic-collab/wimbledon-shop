/**
 * Home hero — Brand (Figma desktop I549:15204, mobile 470:55442).
 * 300px tall at every breakpoint. Caslon eyebrow + Gotham Bold 32/0.99
 * display heading anchored bottom-left (12px gutter on mobile, 64px desktop).
 */
export function Hero({ eyebrow = 'The Championships 2026' }: { eyebrow?: string }) {
  return (
    <section className="relative h-[300px] w-full overflow-hidden bg-wimbledon-green-dark">
      <img
        src="/assets/hero.webp"
        width={1920}
        height={931}
        // Largest image on first paint: fetch it ahead of other resources.
        // Lowercase attribute because React 18 doesn't know fetchPriority.
        {...({ fetchpriority: 'high' } as Record<string, string>)}
        alt="A car parked on the grass beside a Wimbledon official parking sign"
        className="absolute inset-0 h-full w-full object-cover object-[62%_center] lg:object-center"
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(118.9deg, rgba(0,0,0,0) 74.29%, rgba(0,0,0,0.6) 101.11%), linear-gradient(64.45deg, rgba(11,41,23,0.65) 25.8%, rgba(11,41,23,0) 69.24%)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto w-full max-w-shell px-3 pb-[33px] lg:px-16 lg:pb-[52px]">
          <p className="font-expressive text-[14px] uppercase leading-none text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.15)]">
            {eyebrow}
          </p>
          <h1 className="mt-2 max-w-[253px] text-[32px] font-bold uppercase leading-[0.99] tracking-tightest text-white lg:max-w-none">
            Reserve Your Parking
          </h1>
        </div>
      </div>
    </section>
  );
}
