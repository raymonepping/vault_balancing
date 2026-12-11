// WCAG 2.1 AA on every page, desktop and phone, after live data arrived.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['room', 'replication', 'timeline', 'report', 'layers'];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const summary = (r: { violations: { id: string; impact?: string | null; nodes: { target: unknown[] }[] }[] }) =>
  r.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);

for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'phone', width: 390, height: 844 }]) {
  for (const id of PAGES) {
    test(`axe: ${id} (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`/#/${id}`);
      await expect(page.locator('.vg-hero')).toBeVisible();
      await expect(page.locator('.cluster-pill')).not.toHaveText('connecting…');
      await page.waitForTimeout(800);
      const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(summary(r), summary(r).join('\n')).toEqual([]);
    });
  }
}

// The selected drill stays readable with the pointer still on it: hover once
// turned it near-white under translucent white text. axe never hovers and
// leaves translucent glass as "needs review", so measure the ratio here:
// text over button over the light page, WCAG AA 4.5:1.
test('contrast: the selected drill in the picker, hovered', async ({ page }) => {
  await page.goto('/#/timeline');
  await expect(page.locator('.cluster-pill')).not.toHaveText('connecting…');
  const pick = page.locator('.drill-picker button').last();
  test.skip(!(await pick.count()), 'no closed drill yet: make drill');
  await pick.click();
  await expect(pick).toHaveAttribute('aria-pressed', 'true');
  await pick.hover();
  const ratio = await pick.evaluate((b) => {
    const rgba = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number).concat([1]).slice(0, 4);
    const over = (top: number[], under: number[]) => top.slice(0, 3).map((c, i) => c * top[3] + under[i] * (1 - top[3]));
    const lum = (c: number[]) => {
      const [r, g, bl] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    };
    const s = getComputedStyle(b);
    const bg = over(rgba(s.backgroundColor), [255, 255, 255]);
    const fg = over(rgba(s.color), bg);
    const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  });
  expect(ratio, `contrast ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
});
