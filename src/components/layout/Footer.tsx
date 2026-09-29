import { personalInfo, socialLinks } from '@/data/portfolio';
import { siteConfig } from '@/lib/site';
import { socialIcons, ArrowUpRight } from '@/components/ui/icons';
import { Magnetic } from '@/components/motion/Magnetic';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { CopyEmail } from './CopyEmail';
import { LocalTime } from './LocalTime';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="relative mt-24 overflow-hidden border-t border-line">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 md:px-10 md:pt-20">
        <p className="font-mono text-xs text-subtle">$ ./contact --open</p>
        <SplitReveal
          as="h2"
          text="Let's build something."
          className="mt-4 max-w-5xl text-[clamp(2.5rem,7vw,6rem)] font-semibold leading-[0.9] tracking-[-0.05em]"
        />
        <p className="mt-5 max-w-xl text-base text-muted md:text-lg">
          Have a role, a project or an interesting problem? Say hello.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <CopyEmail email={personalInfo.email} />
          {personalInfo.resumeUrl && (
            <Magnetic>
              <a
                href={personalInfo.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 font-mono text-sm text-bg transition-opacity hover:opacity-85"
              >
                resume <ArrowUpRight size={14} />
              </a>
            </Magnetic>
          )}
        </div>

        <ul className="mt-16 flex flex-wrap gap-x-8 gap-y-3" aria-label="Social links">
          {socialLinks.map((link) => {
            const Icon = socialIcons[link.icon];
            const external = !link.url.startsWith('mailto:');
            return (
              <li key={link.name}>
                <a
                  href={link.url}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group inline-flex items-center gap-2 font-mono text-sm text-muted transition-colors hover:text-fg"
                >
                  {Icon && <Icon size={16} />}
                  {link.name.toLowerCase()}
                  <ArrowUpRight size={12} className="opacity-0 transition-opacity group-hover:opacity-100" />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-16 flex flex-col gap-2 border-t border-line pt-6 font-mono text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {siteConfig.name.toLowerCase()} · {personalInfo.location?.toLowerCase()}{' '}
            <LocalTime />
          </span>
          <span>built with next.js · gsap · motion · lenis</span>
        </div>
      </div>
    </footer>
  );
}
