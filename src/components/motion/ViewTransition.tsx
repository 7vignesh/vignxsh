import * as React from 'react';
import type { ReactNode } from 'react';

export interface ViewTransitionProps {
  children: ReactNode;
  /** Shared-element name; the same name on two routes morphs between them. */
  name?: string;
  /** View-transition class applied for any activation not listed below. */
  default?: string;
  enter?: string;
  exit?: string;
  update?: string;
  share?: string;
}

/**
 * React's <ViewTransition> ships in the React canary that Next.js bundles
 * for the App Router. Stable React (used by Vitest) doesn't have it, so we
 * degrade to a fragment there and in any browser without the API.
 */
const Native = (React as unknown as { ViewTransition?: React.ComponentType<ViewTransitionProps> })
  .ViewTransition;

export function ViewTransition(props: ViewTransitionProps) {
  if (!Native) return <>{props.children}</>;
  return <Native {...props} />;
}
