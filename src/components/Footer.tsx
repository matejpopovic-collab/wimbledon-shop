import {
  LogoFacebook,
  LogoInstagram,
  LogoWechat,
  LogoX,
  LogoYoutube,
} from '@carbon/icons-react';

/** Carbon has no Weibo glyph — the Figma asset is used for that one. */
function LogoWeibo({ size = 20 }: { size?: number }) {
  return <img src="/assets/icons/logo-weibo.svg" alt="" width={size} height={size} />;
}

const SOCIALS = [
  { label: 'Facebook', Icon: LogoFacebook },
  { label: 'X', Icon: LogoX },
  { label: 'Instagram', Icon: LogoInstagram },
  { label: 'YouTube', Icon: LogoYoutube },
  { label: 'WeChat', Icon: LogoWechat },
  { label: 'Weibo', Icon: LogoWeibo },
];

const LINKS = ['Sitemap', 'Contact', 'Jobs', 'Media', 'Privacy', 'Terms of use'];

/**
 * Global footer — Figma desktop 428:51494, mobile 470:55565.
 * Desktop: one row each for logo/socials and legal/links (16/64 padding).
 * Mobile: everything stacked and left-aligned, links as a 44px-tall list.
 */
export function Footer() {
  return (
    <footer className="w-full bg-white pt-12">
      <div className="mx-auto flex w-full max-w-shell flex-col items-start gap-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-16 lg:py-4">
        <img
          src="/assets/logo-wimbledon-ibm.svg"
          alt="The Championships, Wimbledon — Official Partnership with IBM"
          className="ml-4 h-8 w-auto lg:ml-0 lg:h-10"
        />
        <div className="flex items-center px-0.5 lg:px-0">
          {SOCIALS.map(({ label, Icon }) => (
            <a
              key={label}
              href="#social"
              aria-label={label}
              className="flex h-11 w-11 items-center justify-center rounded-md text-text-primary hover:bg-neutral-05"
            >
              <Icon size={20} />
            </a>
          ))}
        </div>
      </div>

      <div className="border-t border-border-strong">
        <div className="mx-auto flex w-full max-w-shell flex-col items-start gap-2 px-4 pb-6 pt-2 lg:flex-row-reverse lg:items-center lg:justify-between lg:px-16 lg:py-4">
          <nav className="flex flex-col lg:flex-row lg:items-center lg:gap-x-6">
            {LINKS.map((link) => (
              <a
                key={link}
                href="#footer"
                className="flex h-11 items-center text-[12px] font-medium leading-[1.2] tracking-tightest text-wimbledon-green hover:underline lg:text-[14px]"
              >
                {link}
              </a>
            ))}
          </nav>
          <p className="text-[10px] leading-[1.2] tracking-tightest text-text-secondary lg:text-[12px]">
            © Copyright IBM Corp. AELTC 2024. All Rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
