import { Actor } from "../actors/actor";
import { BrowseTheWeb } from "../abilities/browseTheWeb";
import { TakeScreenshot } from '../abilities/takeScreenshot';
import { idCards } from '../utils/nits';
import { getNextMsisdn } from '../utils/numberPhones';
import { GetNipFromNumlex } from './GetNipFromNumlex';

export class HighImportTask {
    static toThePage() {
        return new HighImportTask();
    }

    async performAs(actor: Actor) {
        const page = actor.abilityTo(BrowseTheWeb).page;

        await TakeScreenshot.of(actor, 'antes-de-enviar-formulario');

        await page.getByText('Alta Importación Alta de').hover();
        await page.waitForTimeout(500);
        await page.getByRole('link', { name: 'Alta de Importación', exact: true }).click();
        await page.waitForLoadState('networkidle');

        await page.waitForSelector('select[name="requestBean.donorOperator"]');

        await page.selectOption(
            'select[name="requestBean.donorOperator"]',
            { label: 'MOVISTAR VIRTUAL ABD (00033)' }
        );
        await page.waitForTimeout(500);

        await page.waitForSelector('select[name="requestBean.receiverOperator"]');
        await page.selectOption(
            'select[name="requestBean.receiverOperator"]',
            { label: 'MOVISTAR' }
        );
        await page.waitForTimeout(500);

        const selectsOriginMod = ['CONTRATO', 'PREPAGO'];
        const originMod = page.locator('select[name="requestBean.modalityDonor"]');
        const originRandom = selectsOriginMod[Math.floor(Math.random() * selectsOriginMod.length)];
        await originMod.selectOption(originRandom);
        await page.waitForTimeout(500);

        await page.selectOption('select[name="requestBean.technology"]', { label: 'MOVIL' });
        await page.waitForTimeout(500);

        const dateButton = page.getByRole('cell', { name: 'FVC sugerida' }).getByRole('button');
        await dateButton.click();
        await page.waitForTimeout(500);

        const today = new Date();
        const randomDate = new Date();
        randomDate.setDate(today.getDate() + 3);

        const formattedDate = `${String(randomDate.getDate()).padStart(2, '0')}/${String(randomDate.getMonth() + 1,).padStart(2, '0')}/${randomDate.getFullYear()}`;
        const dateInput = page.locator('input[name="requestBean.suggestedFVC"]');
        await dateInput.waitFor({ state: 'visible', timeout: 5000 });
        await dateInput.fill(formattedDate);
        await dateInput.press('Tab');

        await page.waitForTimeout(500);
        const commentsField = page.locator('textarea[name="requestBean.comments"]');
        await commentsField.waitFor({ state: 'visible', timeout: 5000 });
        await commentsField.fill('Test');

        const addLine = page.getByRole('button', { name: 'Añadir Línea' });
        await addLine.click();
        await page.waitForTimeout(500);

        const msisdn = getNextMsisdn();
        await page.fill('input[name="requestBean.msisdnList[0].msisdn"]', msisdn);
        actor.memory.set("msisdn", msisdn);

        const select_destination = page.locator('select[name="requestBean.msisdnList[0].modalityReceiver"]');
        const options_destination = ['CONTRATO', 'HIBRIDO', 'PREPAGO'];
        const option_random = options_destination[Math.floor(Math.random() * options_destination.length)];
        await select_destination.selectOption(option_random);

        await page.waitForTimeout(500);
        await page.locator('input[name="requestBean.msisdnList[0].nrn"]').fill('test');
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: 'Solicitar NIP' }).click();
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: 'Aceptar' }).click();

        await page.waitForTimeout(500);
        await page.evaluate(() => window.scrollBy(0, 600));

        const nipTask = new GetNipFromNumlex();
        const nip = await nipTask.performAs(actor);

        const txt_nip = page.locator('input[name="requestBean.msisdnList[0].nip"]');
        await txt_nip.fill(nip);

        await page.selectOption('select[name="requestBean.customerType"]', { label: 'Individual' });
        await page.waitForTimeout(500);

        const selects_identifications = ['select[name="requestBean.identificationType"]'];

        for (const selector of selects_identifications) {
            await page.waitForFunction((s: string) => {
                const select = document.querySelector(s);
                return select && select.querySelectorAll('option').length > 1;
            }, selector);

            const options = await page.$$(selector + ' option:not(:first-child)');
            if (options.length === 0) continue;

            const randomIndex = Math.floor(Math.random() * options.length);
            const randomValue = await options[randomIndex].getAttribute('value');

            await page.selectOption(selector, randomValue!);
        }

        const randomIdCard = idCards[Math.floor(Math.random() * idCards.length)];
        const numberIdentification = page.locator('input[name="requestBean.identificationNumber"]');

        await page.waitForFunction(() => {
            const input = document.querySelector('input[name="requestBean.identificationNumber"]');
            return input && !input.hasAttribute('disabled');
        });

        await numberIdentification.fill(randomIdCard);
        await page.evaluate(() => window.scrollBy(0, 800));

        const personalForm = page.locator('input[name="requestBean.personalData.name1"]');
        await personalForm.waitFor({ state: 'visible', timeout: 20000 });

        await personalForm.fill('Alejandro');
        await page.locator('input[name="requestBean.personalData.name2"]').fill('No tengo');
        await page.locator('input[name="requestBean.personalData.surname1"]').fill('Ayala');
        await page.locator('input[name="requestBean.personalData.surname2"]').fill('Garzon');
        await page.locator('input[name="requestBean.personalData.addressData.street"]').fill('Transversal 60 (Av. Suba) No 114A – 55');

        const btnSubmit = page.getByRole('button', { name: 'Enviar Solicitud' });
        await btnSubmit.waitFor({ state: 'visible', timeout: 2000 });
        await btnSubmit.click();

        await page.getByText('Solicitud de Alta Importación Datos para Portabilidad Operadora Origen --')
            .waitFor({ state: 'visible', timeout: 10000 });

        const finalSubmit = page.locator('input[type="button"][value="Enviar Solicitud"]');

        if (await finalSubmit.count() > 0 && await finalSubmit.isVisible()) {
            await page.locator('.ui-ajax-overlay').waitFor({ state: 'hidden', timeout: 5000 });
            await finalSubmit.scrollIntoViewIfNeeded();
            await finalSubmit.click();

            const btnAceptar = page.getByRole('button', { name: 'Aceptar' });
            await btnAceptar.waitFor({ state: 'visible', timeout: 10000 });
            await btnAceptar.click();
        } else {
            console.error('Botón "Enviar Solicitud" no encontrado');
        }
    }
}