import { Page } from '@playwright/test';
import { Actor } from '../actors/actor';
import { BrowseTheWeb } from './browseTheWeb';

export class TakeScreenshot {
  static async of(actor: Actor, name: string) {
    const browse = actor.abilityTo(BrowseTheWeb);
    const page = browse.page as Page;

    await page.screenshot({
      path: `test-results/screenshots/${Date.now()}-${name}.png`,
      fullPage: true,
    });
  }
}
