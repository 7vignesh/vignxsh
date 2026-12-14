import type { ProjectDiagram } from '@/types';

/**
 * Layered architecture diagram built from plain HTML and CSS: no diagram library, and it
 * reads as an ordered list for assistive tech. Each layer is a labelled row; the text between
 * rows names what passes from one layer to the next.
 */
export function ArchitectureDiagram({ diagram }: { diagram: ProjectDiagram }) {
  return (
    <figure className="mt-8" aria-labelledby="diagram-title">
      <figcaption className="mb-4">
        <p id="diagram-title" className="font-mono text-xs text-muted">
          <span className="text-accent">fig.</span> {diagram.title}
        </p>
        <p className="mt-1 max-w-3xl text-sm text-subtle">{diagram.caption}</p>
      </figcaption>
      <ol className="overflow-hidden rounded-2xl border border-line bg-elev">
        {diagram.layers.map((layer, i) => (
          <li key={layer.label} className="border-b border-line last:border-b-0">
            <div className="grid gap-3 p-4 md:grid-cols-[10rem_1fr] md:p-5">
              <p className="font-mono text-xs text-subtle">
                <span className="text-accent">{String(i + 1).padStart(2, '0')}</span> {layer.label}
              </p>
              <ul className="flex flex-wrap gap-2">
                {layer.items.map((item) => (
                  <li key={item.name} className="rounded-lg border border-line bg-bg px-3 py-2 text-sm">
                    <span className="text-fg">{item.name}</span>
                    {item.detail && <span className="mt-0.5 block font-mono text-[11px] text-subtle">{item.detail}</span>}
                  </li>
                ))}
              </ul>
            </div>
            {layer.connector && (
              <p className="border-t border-dashed border-line bg-bg/40 px-4 py-2 font-mono text-[11px] text-subtle md:px-5 md:pl-[11.75rem]">
                <span aria-hidden="true" className="mr-2 text-accent">
                  ↓
                </span>
                <span className="sr-only">then: </span>
                {layer.connector}
              </p>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}
