#!/bin/bash
# Run JMeter Load Test with reporting

set -e

# Configuration
JMETER_HOME=${JMETER_HOME:-/opt/jmeter}
TEST_PLAN="tests/performance/jmx/api-load-test.jmx"
RESULTS_DIR="tests/performance/results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
RESULTS_FILE="${RESULTS_DIR}/results_${TIMESTAMP}.jtl"
REPORT_DIR="${RESULTS_DIR}/html-report_${TIMESTAMP}"

# Parameters (can be overridden)
BASE_URL=${BASE_URL:-"https://api.staging.automobilmart.com"}
THREADS=${THREADS:-100}
RAMP_TIME=${RAMP_TIME:-60}
DURATION=${DURATION:-1800}  # 30 minutes

# Create results directory
mkdir -p "${RESULTS_DIR}"

echo "=========================================="
echo "🚀 Starting JMeter Load Test"
echo "=========================================="
echo "Base URL: ${BASE_URL}"
echo "Threads: ${THREADS}"
echo "Ramp Time: ${RAMP_TIME}s"
echo "Duration: ${DURATION}s"
echo "=========================================="

# Run JMeter in non-GUI mode
jmeter -n \
  -t "${TEST_PLAN}" \
  -l "${RESULTS_FILE}" \
  -e -o "${REPORT_DIR}" \
  -Jbase_url="${BASE_URL}" \
  -Jthreads="${THREADS}" \
  -Jramp_time="${RAMP_TIME}" \
  -Jduration="${DURATION}" \
  -Jjmeter.save.saveservice.output_format=csv \
  -Jjmeter.save.saveservice.response_data=false \
  -Jjmeter.reportgenerator.overall_granularity=1000

EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
  echo "✅ Test completed successfully!"
  echo "📊 HTML Report: ${REPORT_DIR}/index.html"
  echo "📁 Results File: ${RESULTS_FILE}"
  
  # Generate summary
  echo "\n=========================================="
  echo "📈 Test Summary"
  echo "=========================================="
  
  # Extract key metrics (requires awk)
  if [ -f "${RESULTS_FILE}" ]; then
    echo "Total Samples: $(wc -l < "${RESULTS_FILE}")"
    echo "Report available at: file://${PWD}/${REPORT_DIR}/index.html"
  fi
else
  echo "❌ Test failed with exit code: ${EXIT_CODE}"
  exit ${EXIT_CODE}
fi
