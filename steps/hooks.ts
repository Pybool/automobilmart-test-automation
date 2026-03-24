import { Before, After, BeforeAll, AfterAll, Status } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { Logger } from '@utils/logger';

const logger = new Logger('Hooks');

BeforeAll(async function () {
  logger.info('=== Automobilmart E2E Test Suite Starting ===');
});

Before(async function (this: CustomWorld, { pickle }) {
  logger.info(`▶ Scenario: ${pickle.name}`);
  await this.init();
});

After(async function (this: CustomWorld, { result, pickle }) {
  if (result?.status === Status.FAILED) {
    try {
      const screenshot = await this.page?.screenshot({ fullPage: true });
      if (screenshot) {
        this.attach(screenshot, 'image/png');
      }

      const url = this.page?.url();
      if (url) {
        this.attach(`Failed at URL: ${url}`, 'text/plain');
      }

      if (this.jsErrors.length > 0) {
        this.attach(`JS Errors:\n${this.jsErrors.join('\n')}`, 'text/plain');
      }
    } catch (e) {
      logger.warn(`Could not capture failure artifacts: ${String(e)}`);
    }
  }

  const status = result?.status ?? 'UNKNOWN';
  const icon = status === Status.PASSED ? '✅' : status === Status.FAILED ? '❌' : '⏭';
  logger.info(`${icon} ${pickle.name} — ${status}`);

  await this.cleanup();
});

AfterAll(async function () {
  logger.info('=== Automobilmart E2E Test Suite Complete ===');
});
