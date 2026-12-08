/**
 * Tinted rounded tile + Figma "Vehicle icons" glyph, as used on the
 * "Choose your parking" cards (48px tile, 14px radius, 24px icon) and on each
 * cart line (compact 32px variant).
 */
export function ProductIcon({
  icon,
  tile,
  size = 'md',
}: {
  icon: string;
  tile: string;
  size?: 'sm' | 'md';
}) {
  const box = size === 'sm' ? 'h-8 w-8 rounded-md' : 'h-12 w-12 rounded-[14px]';
  const glyph = size === 'sm' ? 16 : 24;
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${box} ${tile}`}>
      <img src={`/assets/icons/${icon}.svg`} alt="" width={glyph} height={glyph} />
    </span>
  );
}
