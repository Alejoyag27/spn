import { test } from '@playwright/test';
import { Actor } from '../src/actors/actor';
import { BrowseTheWeb } from '../src/abilities/browseTheWeb';
import { EnterLogin } from '../src/tasks/EnterLogin';
import { HighImportTask } from '../src/tasks/HighImportTask';
import { HighImportConsultation } from '../src/tasks/HighImportConsultation'

test('spn', async ({ page }) => {
  test.setTimeout(120000);
  const alejandro = new Actor('Alejandro').whoCan(BrowseTheWeb.using(page));

  await alejandro.attemptsTo(
    EnterLogin.toThePage(),
    HighImportTask.toThePage(),
    HighImportConsultation.toThePage()
  );
});