import type { ReactNode } from 'react';

export interface ManualSection {
  /** Anchor inside the chapter. */
  id: string;
  title: string;
  body: ReactNode;
}

export interface ManualChapter {
  /** Last part of the address: `/manual/<slug>`. */
  slug: string;
  title: string;
  /** Heading of the sidebar under which the chapter is listed. */
  group: string;
  summary: string;
  sections: ManualSection[];
}
