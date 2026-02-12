const axios = require('axios');
const fs = require('fs');

async function publishToTestRail() {
  const report = JSON.parse(fs.readFileSync('reports/cucumber-report.json', 'utf8'));

  const results = report.map(feature => ({
    test_id: feature.id,
    status: feature.status === 'passed' ? 1 : 5,
    elapsed: feature.duration,
    comment: feature.error || ''
  }));

  await axios.post(
    `${process.env.TESTRAIL_URL}/index.php?/api/v2/add_results_for_cases/${process.env.RUN_ID}`,
    { results },
    {
      auth: {
        username: process.env.TESTRAIL_USER,
        password: process.env.TESTRAIL_API_KEY
      }
    }
  );

  console.log('Results published to TestRail');
}

publishToTestRail().catch(console.error);
