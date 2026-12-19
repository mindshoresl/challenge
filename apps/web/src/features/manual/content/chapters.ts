import type { ManualChapter } from '../types';
import { troubleshooting } from './help';
import { collections, tags, timeline } from './organize';
import { search } from './search';
import { compare, context, exhibition, pdf } from './share';
import { account, introduction } from './start';

/** Reading order. The sidebar and the previous and next links come from this list. */
export const CHAPTERS: ManualChapter[] = [
  introduction,
  account,
  search,
  collections,
  tags,
  timeline,
  context,
  compare,
  pdf,
  exhibition,
  troubleshooting,
];
