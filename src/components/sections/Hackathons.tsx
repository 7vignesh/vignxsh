import { hackathons } from "@/data/portfolio";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowUpRight } from "@/components/ui/icons";

export function HackathonList() {
  return (
    <Reveal stagger={0.08}>
      <ul className="border-t border-line">
        {hackathons.map((h) => (
          <li
            key={h.id}
            data-reveal-item
            className="grid gap-6 border-b border-line py-8 md:grid-cols-12 md:gap-10 md:py-10"
          >
            <div className="md:col-span-4">
              <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">
                {h.eventUrl ? (
                  <a
                    href={h.eventUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-accent"
                  >
                    {h.event}
                  </a>
                ) : (
                  h.event
                )}
              </h3>
              <p className="mt-2 font-mono text-xs text-subtle">{h.tag}</p>
            </div>
            <div className="md:col-span-8">
              <p className="font-mono text-sm text-accent">{h.project}</p>
              <p className="mt-3 max-w-2xl leading-relaxed text-muted">
                {h.summary}
              </p>
              <p className="mt-4 font-mono text-xs text-subtle">
                {h.techStack.join(" · ")}
              </p>
              <ul className="mt-5 flex flex-wrap gap-3">
                {h.links.map((l) => (
                  <li key={l.url}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="open ↗"
                      className="group inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-sm text-muted transition-colors hover:border-accent hover:text-fg"
                    >
                      {l.label}
                      <ArrowUpRight size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export function Hackathons() {
  return (
    <section
      id="hackathons"
      aria-labelledby="hackathons-title"
      className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28"
    >
      <SectionHeader
        index="05"
        kicker="built under pressure"
        title="hackathons"
        id="hackathons-title"
        href="/hackathons"
        linkLabel="details"
      />
      <HackathonList />
    </section>
  );
}
