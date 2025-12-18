import { Actor } from "../actors/actor";
import { BrowseTheWeb } from "../abilities/browseTheWeb";
import { TakeScreenshot } from '../abilities/takeScreenshot';

export class HighImportConsultation {

  static toThePage() {
    return new HighImportConsultation();
  }

  async performAs(actor: Actor) {

    const page = actor.abilityTo(BrowseTheWeb).page;
    await page.waitForLoadState('domcontentloaded');

    await TakeScreenshot.of(actor, 'inicio-consulta');

    const consultasMenu = page.getByRole('link', { name: 'Consultas' });
    await consultasMenu.hover();

    const busquedaAltaImport = page.getByRole('link', { name: 'Búsqueda de Altas de Importación' });
    await busquedaAltaImport.waitFor({ state: 'visible', timeout: 5000 });
    await busquedaAltaImport.click();

    await page.waitForTimeout(1500);

    const iframes = page.frames();
    const targetFrame = iframes.find((f: any) => f.name() === "contenido");

    const msisdnInput = targetFrame
      ? targetFrame.locator('input[name="msisdn"]')
      : page.locator('input[name="msisdn"]');

    await msisdnInput.waitFor({ state: 'visible', timeout: 5000 });

    const memory = actor.memory as Map<string, any>;
    const msisdn = memory.get("msisdn");

    if (!msisdn) {
      throw new Error("Error: No se encontró 'msisdn' en la memoria del actor.");
    }

    await msisdnInput.fill(msisdn);

    await TakeScreenshot.of(actor, 'consulta-msisdn-llenado');

    const consultarButton = targetFrame
      ? targetFrame.getByRole('button', { name: 'Consultar solicitud' })
      : page.getByRole('button', { name: 'Consultar solicitud' });

    await consultarButton.waitFor({ state: 'visible', timeout: 5000 });
    await consultarButton.click();

    await TakeScreenshot.of(actor, 'consulta-solicitud-click');
  }
}