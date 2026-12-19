import { describe, expect, it } from 'vitest';
import { buildTimeline, pickScale } from '../src/modules/collections/timeline.js';

const date = (iso: string) => new Date(iso);
const image = (id: string, iso: string | null) => ({ id, takenAt: iso ? date(iso) : null });

const summary = (timeline: ReturnType<typeof buildTimeline<ReturnType<typeof image>>>) =>
  timeline.groups.map((group) => [
    group.period,
    group.emptyBefore,
    group.items.map((item) => item.id),
  ]);

describe('timeline scale', () => {
  it.each([
    ['2020-01-01', '2020-03-01', 'day'], // 60 days, 2020 being a leap year
    ['2020-01-01', '2020-03-02', 'month'],
    ['2020-01-01', '2023-01-01', 'month'], // exactly 3 years
    ['2020-01-01', '2023-01-02', 'year'],
  ])('from %s to %s goes by %s', (first, last, scale) => {
    expect(pickScale([date(last), date(first)])).toBe(scale);
  });

  it('counts whole days, whatever the time', () => {
    expect(pickScale([date('2020-01-01T00:00:00Z'), date('2020-03-01T23:59:59Z')])).toBe('day');
  });
});

describe('timeline groups', () => {
  it('splits at midnight UTC and counts the empty periods', () => {
    const timeline = buildTimeline([
      image('b', '2023-05-02T00:00:00Z'),
      image('a', '2023-05-01T23:59:59Z'),
      image('c', '2023-05-05T12:00:00Z'),
    ]);

    expect(timeline.groupBy).toBe('day');
    expect(summary(timeline)).toEqual([
      ['2023-05-01', 0, ['a']],
      ['2023-05-02', 0, ['b']],
      ['2023-05-05', 2, ['c']],
    ]);
  });

  it('accepts a forced scale', () => {
    const images = [image('a', '1969-07-20T00:00:00Z'), image('b', '2023-01-01T00:00:00Z')];

    expect(summary(buildTimeline(images))).toEqual([
      ['1969', 0, ['a']],
      ['2023', 53, ['b']],
    ]);
    expect(summary(buildTimeline(images, 'month')).map(([period]) => period)).toEqual([
      '1969-07',
      '2023-01',
    ]);
  });

  it('handles a single image and several on the same day', () => {
    expect(summary(buildTimeline([image('a', '2023-05-01T10:00:00Z')]))).toEqual([
      ['2023-05-01', 0, ['a']],
    ]);

    const sameDay = [image('b', '2023-05-01T18:00:00Z'), image('a', '2023-05-01T06:00:00Z')];
    expect(summary(buildTimeline(sameDay))).toEqual([['2023-05-01', 0, ['a', 'b']]]);
  });

  it('puts the images without a date last', () => {
    const images = [image('x', null), image('a', '2023-05-01T00:00:00Z'), image('y', null)];

    expect(summary(buildTimeline(images))).toEqual([
      ['2023-05-01', 0, ['a']],
      [null, 0, ['x', 'y']],
    ]);
    expect(summary(buildTimeline([image('x', null)]))).toEqual([[null, 0, ['x']]]);
    expect(buildTimeline([]).groups).toEqual([]);
  });
});
