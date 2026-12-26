/**
 * Development work by David Lane
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

describe("Savy's Spin City catalog", () => {
  test('gallery has seven machines, six services, and Mae on Harbor', async () => {
    const catalog = JSON.parse(await readFile(path.join(root, 'data/laundry-gallery.json'), 'utf8'));
    expect(catalog.brand.name).toBe("Savy's Spin City");
    expect(catalog.brand.guideName).toBe('Mae');
    expect(catalog.shop.name).toBe("Savy's Spin City");
    expect(catalog.shop.address).toMatch(/Harbor/i);
    expect(catalog.machines).toHaveLength(7);
    expect(catalog.services).toHaveLength(6);
    catalog.machines.forEach((machine) => {
      expect(machine.id).toBeTruthy();
      expect(machine.name).toBeTruthy();
      expect(machine.howTo).toBeTruthy();
      expect(machine.history).toBeTruthy();
      expect(machine.cycleMinutes).toBeGreaterThan(0);
      expect(machine.origin?.lat).toEqual(expect.any(Number));
      expect(machine.origin?.lng).toEqual(expect.any(Number));
    });
    catalog.services.forEach((service) => {
      expect(service.id).toBeTruthy();
      expect(service.howTo).toBeTruthy();
    });
  });

  test('page, reel, and public assets are wired', async () => {
    const page = await readFile(path.join(root, 'public/laundry/index.html'), 'utf8');
    expect(page).toContain("Savy's Spin City");
    expect(page).toContain('/laundry/js/laundry-gallery.js');
    expect(page).toContain('/laundry/js/laundry-pager.js');
    expect(page).toContain('/laundry/js/laundry-chat.js');
    expect(page).toContain('id="scPager"');
    expect(page).toContain('id="scShopMap"');

    const css = await readFile(path.join(root, 'public/laundry/css/laundry.css'), 'utf8');
    expect(css).toContain('.sc-card.is-flipped .sc-card-inner');
    expect(css).toContain('rotateY(180deg)');
    expect(css).toContain('.sc-card.is-flipped .sc-face--back');

    const galleryJs = await readFile(path.join(root, 'public/laundry/js/laundry-gallery.js'), 'utf8');
    expect(galleryJs).toContain("setCardFlipped(card, !card.classList.contains('is-flipped'))");
    expect(galleryJs).toContain('sc-flip-back');

    const reel = JSON.parse(await readFile(path.join(root, 'data/laundry-story-reel.json'), 'utf8'));
    expect(reel.scenes.length).toBeGreaterThanOrEqual(6);
    expect(reel.portrait).toBe('/laundry/assets/mae-portrait.svg');

    const home = await readFile(path.join(root, 'public/index.html'), 'utf8');
    expect(home).toContain('href="/laundry/"');
    expect(home).toContain('data-project="spincity"');
  });
});
