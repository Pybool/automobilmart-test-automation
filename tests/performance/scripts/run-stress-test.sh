#!/bin/bash
# Run Stress Test - Find Breaking Point

set -e

JMETER_HOME=${JMETER_HOME:-/opt/jmeter}
TEST_PLAN="tests/performance/jmx/stress-test.jmx"
RESULTS_DIR="tests/performance/results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
RESULTS_FILE="${RESULTS_DIR}/stress_${TIMESTAMP}.jtl"
REPORT_DIR="${RESULTS_DIR}/stress-report_${TIMESTAMP}"

BASE_URL=${BASE_URL:-"https://api.staging.automobilmart.com"}

mkdir -p "${RESULTS_DIR}"

echo "🔥 Starting Stress Test - Finding Breaking Point..."

jmeter -n \
  -t "${TEST_PLAN}" \
  -l "${RESULTS_FILE}" \
  -e -o "${REPORT_DIR}" \
  -Jbase_url="${BASE_URL}"

echo "✅ Stress test completed!"
echo "📊 Report: ${REPORT_DIR}/index.html"
