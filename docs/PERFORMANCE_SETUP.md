# Performance Testing - Complete Setup Guide

## 🎯 What You Already Have
✅ JMeter installed

## 📦 Additional Tools Needed

### 1. JMeter Plugins Manager (Required)
The Plugins Manager makes it easy to install additional JMeter components.

**Installation:**
```bash
# Download Plugins Manager JAR
cd $JMETER_HOME/lib/ext/
wget https://jmeter-plugins.org/get/ -O jmeter-plugins-manager.jar

# Or if wget doesn't work:
curl -L https://jmeter-plugins.org/get/ -o jmeter-plugins-manager.jar

# Restart JMeter
```

### 2. Required JMeter Plugins
After installing Plugins Manager:

**Method 1: Via JMeter GUI**
1. Open JMeter: `jmeter`
2. Options → Plugins Manager
3. Install these plugins:
   - ✅ Custom Thread Groups
   - ✅ 3 Basic Graphs
   - ✅ PerfMon (Servers Performance Monitoring)
   - ✅ Synthesis Report

**Method 2: Via Command Line**
```bash
# Install via command line
cd $JMETER_HOME/lib
wget https://repo1.maven.org/maven2/kg/apc/jmeter-plugins-manager/1.9/jmeter-plugins-manager-1.9.jar

# Install cmdrunner
wget https://repo1.maven.org/maven2/kg/apc/cmdrunner/2.3/cmdrunner-2.3.jar

# Generate helper scripts
java -cp cmdrunner-2.3.jar kg.apc.cmd.ShellScript

# Install plugins
./PluginsManagerCMD.sh install jpgc-casutg,jpgc-synthesis,jpgc-graphs-basic,jpgc-perfmon
```

### 3. InfluxDB Backend Listener (Auto-included)
Already configured in the JMX test plans - no additional installation needed if you use the Docker setup.

### 4. Docker & Docker Compose (For Monitoring)
**Check if installed:**
```bash
docker --version
docker-compose --version
```

**Install if needed:**

**macOS:**
```bash
brew install --cask docker
```

**Ubuntu/Debian:**
```bash
# Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Docker Compose
sudo apt-get install docker-compose-plugin
```

**Windows:**
- Download Docker Desktop from https://www.docker.com/products/docker-desktop

### 5. Python Libraries (For Test Data Generation)
```bash
# Using pip
pip install faker

# Or using pip3
pip3 install faker

# Or install all project dependencies
cd automobilmart-test-automation
npm install  # This also triggers faker installation
```

## 🚀 Quick Start Guide

### Step 1: Verify JMeter Installation
```bash
# Check JMeter version (should be 5.x+)
jmeter --version

# Set JMETER_HOME if not set
export JMETER_HOME=/usr/local/Cellar/jmeter/5.6.3/libexec  # macOS example
export JMETER_HOME=/opt/apache-jmeter-5.6.3  # Linux example

# Add to ~/.bashrc or ~/.zshrc for persistence
echo 'export JMETER_HOME=/path/to/jmeter' >> ~/.bashrc
```

### Step 2: Install Required Plugins
**Option A: Using Plugin Manager GUI**
```bash
# Open JMeter
jmeter

# Navigate to: Options → Plugins Manager
# Click "Available Plugins" tab
# Search and install:
#   - jpgc-casutg (Custom Thread Groups)
#   - jpgc-synthesis (Synthesis Report)
#   - jpgc-graphs-basic (3 Basic Graphs)
```

**Option B: Manual Installation**
```bash
cd $JMETER_HOME/lib/ext

# Download Custom Thread Groups
wget https://jmeter-plugins.org/files/packages/jpgc-casutg-2.10.zip
unzip jpgc-casutg-2.10.zip
rm jpgc-casutg-2.10.zip

# Download 3 Basic Graphs
wget https://jmeter-plugins.org/files/packages/jpgc-graphs-basic-2.0.zip
unzip jpgc-graphs-basic-2.0.zip
rm jpgc-graphs-basic-2.0.zip
```

### Step 3: Start Monitoring Stack
```bash
cd automobilmart-test-automation

# Start InfluxDB, Grafana, Prometheus
npm run perf:monitor:start

# Or manually with docker-compose
docker-compose -f infrastructure/docker/docker-compose.perf.yml up -d

# Verify containers are running
docker ps

# You should see:
# - influxdb-perf (port 8086)
# - grafana-perf (port 3000)
# - prometheus-perf (port 9090)
```

**Access Dashboards:**
- **Grafana**: http://localhost:3000 (login: admin/admin)
- **InfluxDB**: http://localhost:8086
- **Prometheus**: http://localhost:9090

### Step 4: Generate Test Data
```bash
# Generate 10,000 users, 5,000 cars, 1,000 search queries
npm run perf:data:generate

# Or run directly
python3 tests/performance/scripts/generate-test-data.py

# Verify data files created
ls -lh tests/performance/test-data/
# Should see: users.csv, cars.csv, search-queries.csv
```

### Step 5: Run Your First Load Test
```bash
# Normal load test (100 users, 30 minutes)
npm run perf:normal

# Monitor progress in terminal
# Real-time metrics will stream to InfluxDB
# View live dashboard at http://localhost:3000
```

### Step 6: View Results
**HTML Report (Auto-generated):**
```bash
# Report location (timestamped)
open tests/performance/results/html-report_*/index.html

# Or latest report
npm run perf:report
```

**Grafana Dashboard:**
1. Go to http://localhost:3000
2. Login: admin/admin
3. Navigate to "Dashboards"
4. Open "JMeter Performance Dashboard"
5. View real-time metrics

## 📊 Available Test Scenarios

### 1. Normal Load Test
**What it does:** Simulates expected production traffic
```bash
npm run perf:normal
```
- 100 concurrent users
- 30-minute duration
- Validates: Response times, error rates, throughput

### 2. Peak Load Test
**What it does:** Tests maximum expected capacity
```bash
npm run perf:peak
```
- 500 concurrent users
- 15-minute duration
- Validates: System can handle peak traffic

### 3. Stress Test
**What it does:** Finds the breaking point
```bash
npm run perf:stress
```
- Incrementally increases load
- Stops when error rate > 5%
- Identifies: Maximum capacity

### 4. Endurance Test
**What it does:** Detects memory leaks over time
```bash
npm run perf:endurance
```
- 200 users for 8 hours
- Validates: No memory leaks, stable performance

### 5. Spike Test
**What it does:** Tests sudden traffic surges
```bash
npm run perf:spike
```
- Normal load → sudden spike → return to normal
- Validates: Recovery behavior

## 🛠️ Customizing Tests

### Run with Custom Parameters
```bash
# Custom user count and duration
BASE_URL=https://api.production.com \\
THREADS=200 \\
RAMP_TIME=120 \\
DURATION=3600 \\
npm run perf:normal
```

### Run Specific JMX File
```bash
jmeter -n \\
  -t tests/performance/jmx/api-load-test.jmx \\
  -l results.jtl \\
  -e -o reports/ \\
  -Jthreads=100 \\
  -Jduration=1800
```

## 📈 Interpreting Results

### Key Metrics in HTML Report

**1. Response Time Over Time**
- ✅ Good: Stable line, no spikes
- ⚠️  Warning: Gradual increase
- ❌ Critical: Sudden spikes or continuous increase

**2. Throughput**
- ✅ Good: Consistent req/sec
- ⚠️  Warning: Decreasing over time
- ❌ Critical: Sharp drops

**3. Error Rate**
- ✅ Good: < 0.1%
- ⚠️  Warning: 0.1% - 1%
- ❌ Critical: > 1%

**4. Percentiles (p50, p95, p99)**
- p50: Median response time
- p95: 95% of requests faster than this
- p99: 99% of requests faster than this

### Reading Grafana Dashboard

**Real-time Monitoring:**
1. **Response Time Graph**: Should stay below SLA targets
2. **Active Threads**: Should match your test configuration
3. **Throughput**: Requests per second
4. **Error Rate**: Should be minimal

**Alert Thresholds:**
- Response Time (p95) > 1 second: ⚠️  Warning
- Error Rate > 1%: ❌ Critical
- Throughput dropping: ⚠️  Investigate

## 🐛 Troubleshooting

### Issue: JMeter command not found
```bash
# Add to PATH
export PATH=$PATH:$JMETER_HOME/bin
echo 'export PATH=$PATH:$JMETER_HOME/bin' >> ~/.bashrc
source ~/.bashrc
```

### Issue: Plugins not loading
```bash
# Verify plugins directory
ls $JMETER_HOME/lib/ext/

# Should contain:
# - jmeter-plugins-manager.jar
# - jmeter-plugins-casutg-x.x.jar
# - Other plugin JARs

# If missing, reinstall plugins
```

### Issue: Cannot connect to InfluxDB
```bash
# Check Docker containers
docker ps

# Restart monitoring stack
npm run perf:monitor:stop
npm run perf:monitor:start

# Check InfluxDB logs
docker logs influxdb-perf

# Test connection
curl http://localhost:8086/ping
```

### Issue: Out of memory during test
```bash
# Increase JMeter heap size
export JVM_ARGS="-Xms2g -Xmx4g -XX:MaxMetaspaceSize=256m"
jmeter -n -t test.jmx ...

# Or edit jmeter script
vi $JMETER_HOME/bin/jmeter
# Modify: HEAP="-Xms1g -Xmx4g"
```

### Issue: Test data not found
```bash
# Verify CSV files exist
ls tests/performance/test-data/

# Regenerate if missing
python3 tests/performance/scripts/generate-test-data.py
```

### Issue: Permission denied on shell scripts
```bash
# Make scripts executable
chmod +x tests/performance/scripts/*.sh
```

## 📝 Best Practices

### 1. Baseline Testing
Always run a baseline test before making changes:
```bash
# Run baseline
npm run perf:normal

# Save results
mv tests/performance/results/latest/ tests/performance/results/baseline/
```

### 2. Incremental Load
Don't jump to peak load immediately:
```bash
# Test progression
THREADS=50 npm run perf:normal   # Start small
THREADS=100 npm run perf:normal  # Normal load
THREADS=250 npm run perf:normal  # Medium load
npm run perf:peak                # Peak load
```

### 3. Monitor System Resources
Always monitor during tests:
```bash
# In separate terminal, monitor server
ssh your-server
htop  # or top

# Watch for:
# - CPU usage
# - Memory consumption
# - Disk I/O
# - Network traffic
```

### 4. Clean Environment
Before each test:
- Restart application servers
- Clear caches
- Reset database to known state
- Ensure no background jobs running

## 🔗 Useful Commands Cheat Sheet

```bash
# --- Monitoring ---
npm run perf:monitor:start       # Start monitoring stack
npm run perf:monitor:stop        # Stop monitoring stack
docker ps                        # Check running containers
docker logs grafana-perf         # View Grafana logs

# --- Test Data ---
npm run perf:data:generate       # Generate fresh test data
ls tests/performance/test-data/  # List data files

# --- Running Tests ---
npm run perf:normal              # Normal load (100 users, 30 min)
npm run perf:peak                # Peak load (500 users, 15 min)
npm run perf:stress              # Stress test (find breaking point)
npm run perf:endurance           # Endurance (8 hours)

# --- Custom Runs ---
THREADS=200 DURATION=600 npm run perf:normal
BASE_URL=https://prod.api.com npm run perf:peak

# --- Results ---
npm run perf:report              # Generate HTML report
open tests/performance/results/html-report_*/index.html

# --- Direct JMeter ---
jmeter                           # Open GUI
jmeter -n -t test.jmx -l results.jtl -e -o report/

# --- Cleanup ---
rm -rf tests/performance/results/*
docker-compose -f docker-compose.perf.yml down -v
```

## 📚 Additional Resources

- [JMeter Documentation](https://jmeter.apache.org/usermanual/index.html)
- [JMeter Plugins](https://jmeter-plugins.org/)
- [Grafana Dashboards](https://grafana.com/grafana/dashboards/)
- [Performance Testing Best Practices](https://www.perfmatrix.com/jmeter-best-practices/)

## 🆘 Getting Help

If you encounter issues:
1. Check troubleshooting section above
2. Review JMeter logs: `$JMETER_HOME/bin/jmeter.log`
3. Check Docker logs: `docker logs <container-name>`
4. Verify test environment is stable

---

**Ready to start?** Follow the Quick Start Guide above! 🚀
