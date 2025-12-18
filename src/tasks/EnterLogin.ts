import { Actor } from "../actors/actor";
import { BrowseTheWeb } from "../abilities/browseTheWeb";

export class EnterLogin {
  static toThePage() {
    return new EnterLogin();
  }

  async performAs(actor: Actor) {
    const page = actor.abilityTo(BrowseTheWeb).page;

    await page.goto('PC/login?action=dummy');
    console.log("Página abierta:", await page.url());

    await page.locator('input[name="login"]').fill('consulta');
    await page.waitForTimeout(500);

    await page.locator('input[name="password"]').fill('T3l3f0n1c4T4#');
    await page.waitForTimeout(500);

    await page.getByRole('button', { name: 'Submit' }).click();
    await page.waitForTimeout(500);

    console.log('Inicio de sesión correctamente!');
  }
}
