import { Before, After, BeforeAll, AfterAll, Status } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { cleanupTestData } from '@utils/data-cleanup';
import { Logger } from '@utils/logger';

const logger = new Logger('Hooks');

BeforeAll(async function () {
  logger.info('Test suite starting...');
});

Before(async function (this: CustomWorld, { pickle }) {
  logger.info(`Starting scenario: ${pickle.name}`);
  await this.init();
});

After(async function (this: CustomWorld, { result, pickle }) {
  if (result?.status === Status.FAILED) {
    const screenshot = await this.page?.screenshot({ fullPage: true });
    if (screenshot) {
      this.attach(screenshot, 'image/png');
    }
  }

  logger.info(`Scenario ${pickle.name} finished with status: ${result?.status}`);
  await this.cleanup();

  if (process.env.CLEANUP_DATA === 'true' && this.testData) {
    await cleanupTestData(this.testData);
  }
});

AfterAll(async function () {
  logger.info('Test suite completed');
});
