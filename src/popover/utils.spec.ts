import { describe, expect, it } from 'vitest';

import { calculateWindowAdjustment, getIndexOfItem, getNextItem, getPopoverPosition, getPrevItem } from './utils.js';

describe('popover utilities', () => {
  it('navigates only relative to ion-item elements', () => {
    const items = [document.createElement('ion-item'), document.createElement('ion-item')] as HTMLIonItemElement[];

    expect(getIndexOfItem(items, items[0])).toBe(0);
    expect(getIndexOfItem(items, document.createElement('div'))).toBe(-1);
    expect(getNextItem(items, items[0])).toBe(items[1]);
    expect(getPrevItem(items, items[1])).toBe(items[0]);
  });

  it('keeps a popover inside the left safe-area boundary', () => {
    expect(calculateWindowAdjustment('bottom', 20, -10, 16, 390, 844, 280, 140, 8, 'center', 'top')).toMatchObject({
      top: 28,
      left: 16,
      originX: 'left',
      checkSafeAreaLeft: true,
      checkSafeAreaRight: false,
    });
  });

  it('keeps a popover inside the right safe-area boundary', () => {
    expect(calculateWindowAdjustment('bottom', 20, 150, 16, 390, 844, 280, 140, 8, 'center', 'top')).toMatchObject({
      top: 28,
      left: 94,
      originX: 'right',
      checkSafeAreaLeft: false,
      checkSafeAreaRight: true,
    });
  });

  describe('vertical placement', () => {
    const place = (y: number, height: number, replace = true, safeTop = 0, safeBottom = 0, side: 'top' | 'bottom' = 'bottom') =>
      calculateWindowAdjustment(
        side,
        side === 'bottom' ? y + 44 : y - height,
        40,
        5,
        390,
        844,
        280,
        height,
        8,
        'left',
        'top',
        { top: y, left: 40, width: 44, height: 44 },
        undefined,
        replace,
        { safeTop, safeBottom, calloutGap: replace ? 0 : 5 },
      );

    it.each([300, 380, 400])('bounds a tall popover at y=%i even at or above the midpoint', (y) => {
      expect(place(y, 760)).toMatchObject({ top: y, bottom: 5, addPopoverBottomClass: false });
    });

    it('uses the larger upper space and respects the top inset', () => {
      expect(place(500, 760, true, 47, 34)).toMatchObject({ top: 52, bottom: 300, addPopoverBottomClass: true });
    });

    it('only limits height when the content exceeds the safe bottom edge', () => {
      expect(place(300, 505, true, 47, 34)).toMatchObject({ top: 300, bottom: undefined });
      expect(place(300, 506, true, 47, 34)).toMatchObject({ top: 300, bottom: 39 });
    });

    it('accounts for the callout when deciding whether to flip', () => {
      expect(place(400, 360, false, 0, 34)).toMatchObject({ top: 27, bottom: undefined, originY: 'bottom' });
    });

    it('flips a top popover down when there is no room above', () => {
      expect(place(60, 200, false, 47, 34, 'top')).toMatchObject({ top: 117, bottom: undefined, originY: 'top' });
    });
  });

  it.each([
    { isRTL: false, side: 'start' as const, left: 60, originX: 'right' },
    { isRTL: false, side: 'end' as const, left: 140, originX: 'left' },
    { isRTL: true, side: 'start' as const, left: 140, originX: 'left' },
    { isRTL: true, side: 'end' as const, left: 60, originX: 'right' },
  ])('maps the logical $side side in RTL=$isRTL', ({ isRTL, side, left, originX }) => {
    const trigger = document.createElement('button');
    trigger.getBoundingClientRect = () => ({
      top: 20,
      left: 100,
      width: 40,
      height: 30,
      right: 140,
      bottom: 50,
      x: 100,
      y: 20,
      toJSON: () => ({}),
    });

    expect(
      getPopoverPosition(isRTL, 40, 20, 'trigger', side, 'start', { top: 0, left: 0, originX: 'left', originY: 'top' }, trigger),
    ).toMatchObject({ left, originX });
  });
});
