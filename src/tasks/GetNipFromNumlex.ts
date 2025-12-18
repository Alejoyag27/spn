import { Actor } from "../actors/actor";
import { BrowseTheWeb } from "../abilities/browseTheWeb";
import { TakeScreenshot } from '../abilities/takeScreenshot';

export class GetNipFromNumlex {
    static toThePage() {
        return new GetNipFromNumlex();
    }
    async performAs(actor: Actor) {
        const page = actor.abilityTo(BrowseTheWeb).page;
        await TakeScreenshot.of(actor, 'antes-de-enviar-formulario');

        const context = page.context();
        const newPage = await context.newPage();

        await newPage.goto('https://10.187.66.114/login');
        await newPage.waitForLoadState('domcontentloaded');
        await newPage.waitForTimeout(5000);

        //Iniciar Sesion
        await newPage.getByRole('textbox', { name: 'Inicio de sesión' }).fill('test00004');
        await newPage.getByRole('textbox', { name: 'Contraseña' }).fill('TD3vD$9*dYN*');
        await newPage.getByRole('button', { name: 'Iniciar Sesión' }).click();
        // Esperar a que cargue el dashboard
        await newPage.waitForLoadState('networkidle');
        //Menu
        await newPage.locator('[data-test-id="open-menu"]').click();
        await newPage.getByRole('link', { name: 'NIP' }).click();
        //Obtener Nip
        const nip = (await newPage.locator('table tbody td.mat-column-value').first().innerText()).trim();
        await newPage.close();
        return nip;
    }
}