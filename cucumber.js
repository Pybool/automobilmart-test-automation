const common = {
  require: ['steps/**/*.ts', 'src/support/**/*.ts'],
  requireModule: ['ts-node/register'],
  format: [
    'progress-bar',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json',
    'junit:reports/cucumber-junit.xml',
    'allure-cucumberjs/reporter'
  ],
  formatOptions: {
    snippetInterface: 'async-await'
  },
  parallel: 4,
  retry: 1,
  retryTagFilter: '@flaky',
  strict: true,
  failFast: false,
  dryRun: false,
  publishQuiet: true
};

module.exports = {
  default: {
    ...common,
    tags: 'not @wip and not @manual'
  },
  smoke: {
    ...common,
    tags: '@smoke',
    parallel: 2
  },
  regression: {
    ...common,
    tags: 'not @wip and not @manual',
    parallel: 4
  },
  ci: {
    ...common,
    tags: 'not @wip and not @manual and not @skip-ci',
    parallel: 4,
    retry: 2
  }
};
