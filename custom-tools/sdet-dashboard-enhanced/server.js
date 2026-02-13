const express = require('express');
const { spawn } = require('child_process');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const chokidar = require('chokidar');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3500;
const PROJECT_ROOT = path.join(__dirname, '../../');
const HISTORY_FILE = path.join(__dirname, 'test-history.json');
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(cors());
app.use(express.static(__dirname));

let logStream = null;
let currentRunningTarget = null;
let cachedData = null;
let cacheTimestamp = 0;
const CACHE_TTL = 60000; // 1 minute

// Helper to detect project capabilities
const getProjectContext = () => {
  const pkgPath = path.join(PROJECT_ROOT, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    return {
      scripts: pkg.scripts || {},
      hasCucumber: !!(
        pkg.dependencies?.['@cucumber/cucumber'] ||
        pkg.devDependencies?.['@cucumber/cucumber'] ||
        pkg.devDependencies?.['cucumber']
      ),
      hasPlaywright: !!(
        pkg.dependencies?.['@playwright/test'] || pkg.devDependencies?.['@playwright/test']
      ),
      hasJest: !!(pkg.dependencies?.['jest'] || pkg.devDependencies?.['jest']),
    };
  }
  return { scripts: {}, hasCucumber: false, hasPlaywright: false, hasJest: false };
};

// Categorize npm script by name
const categorizeScript = (name) => {
  if (name.includes('test')) return 'test';
  if (name.includes('build')) return 'build';
  if (name.includes('lint') || name.includes('format')) return 'quality';
  if (name.includes('perf') || name.includes('benchmark')) return 'performance';
  if (name.includes('dev') || name.includes('start')) return 'dev';
  return 'other';
};

// Get icon for script
const getScriptIcon = (name) => {
  if (name.includes('test')) return 'fa-flask';
  if (name.includes('build')) return 'fa-hammer';
  if (name.includes('lint')) return 'fa-check-circle';
  if (name.includes('perf')) return 'fa-tachometer-alt';
  if (name.includes('dev') || name.includes('start')) return 'fa-play';
  return 'fa-cog';
};

// Save test result to history
const saveTestResult = (result) => {
  let history = [];
  if (fs.existsSync(HISTORY_FILE)) {
    try {
      history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    } catch (err) {
      console.error('Error reading history:', err);
    }
  }

  history.push({
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    target: result.target,
    status: result.status,
    duration: result.duration,
    error: result.error || null,
  });

  // Keep last 100 runs
  if (history.length > 100) {
    history = history.slice(-100);
  }

  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
};

// Route to serve the main dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'gherkui.html'));
});

// SSE Endpoint for Live Logs
app.get('/api/logs', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  logStream = res;
  req.on('close', () => {
    logStream = null;
  });
});

// Endpoint to get features data (with caching)
app.get('/api/features', (req, res) => {
  const now = Date.now();

  if (cachedData && now - cacheTimestamp < CACHE_TTL) {
    return res.json(cachedData);
  }

  if (fs.existsSync(DATA_FILE)) {
    try {
      cachedData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      cacheTimestamp = now;
      res.json(cachedData);
    } catch (err) {
      res.status(500).json({ error: 'Failed to read features data' });
    }
  } else {
    res.status(404).json({ error: 'Data file not found. Run scan first.' });
  }
});

// Endpoint to trigger the scanner
app.post('/api/scan', (req, res) => {
  console.log('Starting feature scan...');
  exec('node gherkscanner.js', (err, stdout, stderr) => {
    if (err) {
      console.error('Scan error:', stderr);
      return res.status(500).json({ error: stderr });
    }
    console.log('Scan complete:', stdout);
    cachedData = null; // Invalidate cache
    res.json({ message: 'Scan complete', output: stdout });
  });
});

// Get available npm scripts
app.get('/api/scripts', (req, res) => {
  const context = getProjectContext();
  const scripts = Object.entries(context.scripts).map(([name, command]) => ({
    name,
    command,
    category: categorizeScript(name),
    icon: getScriptIcon(name),
  }));
  res.json({ scripts, context });
});

// Run npm script
app.post('/api/scripts/run', (req, res) => {
  const { scriptName } = req.body;

  if (!scriptName) {
    return res.status(400).json({ error: 'scriptName is required' });
  }

  console.log(`Running npm script: ${scriptName}`);

  const child = spawn('npm', ['run', scriptName], {
    cwd: PROJECT_ROOT,
    shell: true,
    env: { ...process.env, FORCE_COLOR: '1' },
  });

  const sendLog = (data) => {
    if (!logStream) return;
    const message = data.toString();
    if (message.trim().length > 0) {
      logStream.write(
        `data: ${JSON.stringify({
          msg: message,
          target: `npm:${scriptName}`,
          timestamp: new Date().toISOString(),
        })}\n\n`
      );
    }
  };

  child.stdout.on('data', sendLog);
  child.stderr.on('data', sendLog);

  child.on('close', (code) => {
    sendLog(`\n✓ Script finished with exit code ${code}\n`);
  });

  res.json({ status: 'started', script: scriptName });
});

// Run cucumber test
app.post('/api/run-test', (req, res) => {
  if (!fs.existsSync(DATA_FILE)) {
    return res.status(404).json({ error: 'Data file not found. Run scan first.' });
  }

  const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
  const data = JSON.parse(fileContent);
  const rawData = data.features;

  const { target, featureName, scenarioName, profile = 'web', tag } = req.body;
  const context = getProjectContext();
  currentRunningTarget = target;

  let args = [];
  const startTime = Date.now();

  // Build cucumber-js arguments
  if (tag) {
    args = ['cucumber-js', '--profile', profile, '--tags', tag];
  } else if (target) {
    // FIXED: Validate target properly
    const isValid = rawData.some((feat) =>
      feat.scenarios.some((s) => `${feat.fileName}:${s.lineNumber}` === target)
    );

    if (!isValid) {
      console.error(`Invalid target: ${target}`);
      return res.status(400).json({ error: 'Invalid scenario target' });
    }

    args = ['cucumber-js', target, '--format', 'progress'];
  } else {
    const targetName = scenarioName || featureName;
    args = ['cucumber-js', '--profile', profile, '--name', `^${targetName}$`];
  }

  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

  console.log(`Executing: ${npxCmd} ${args.join(' ')}`);

  const child = spawn(npxCmd, args, {
    cwd: PROJECT_ROOT,
    shell: false,
    env: { ...process.env, FORCE_COLOR: '1' },
  });

  const sendLog = (data) => {
    if (!logStream) return;

    let message = data.toString();
    message = message.replace(/^[.UA\-\s]+$/gm, '');

    if (message.trim().length > 0) {
      logStream.write(
        `data: ${JSON.stringify({
          msg: message,
          target: currentRunningTarget,
          timestamp: new Date().toISOString(),
        })}\n\n`
      );
    }
  };

  child.stdout.on('data', sendLog);
  child.stderr.on('data', sendLog);

  child.on('close', (code) => {
    const duration = Date.now() - startTime;
    const status = code === 0 ? 'passed' : 'failed';

    sendLog(`\n--- [FINISHED WITH CODE ${code}] (${duration}ms) ---\n`);

    // Save to history
    saveTestResult({
      target: currentRunningTarget || 'unknown',
      status,
      duration,
      error: code !== 0 ? `Exit code: ${code}` : null,
    });

    // Auto-generate report if script exists
    if (context.scripts['report']) {
      spawn('npm', ['run', 'report'], { cwd: PROJECT_ROOT, shell: true });
    }

    currentRunningTarget = null;
  });

  res.json({ status: 'started', command: `npx ${args.join(' ')}` });
});

// Get test history
app.get('/api/history', (req, res) => {
  if (fs.existsSync(HISTORY_FILE)) {
    try {
      const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
      res.json({ history });
    } catch (err) {
      res.status(500).json({ error: 'Failed to read history' });
    }
  } else {
    res.json({ history: [] });
  }
});

// Get analytics
app.get('/api/analytics', (req, res) => {
  if (!fs.existsSync(HISTORY_FILE)) {
    return res.json({
      totalRuns: 0,
      passRate: 0,
      averageDuration: 0,
      recentRuns: [],
    });
  }

  try {
    const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    const totalRuns = history.length;
    const passedRuns = history.filter((r) => r.status === 'passed').length;
    const passRate = totalRuns > 0 ? ((passedRuns / totalRuns) * 100).toFixed(1) : 0;
    const averageDuration =
      totalRuns > 0
        ? Math.round(history.reduce((sum, r) => sum + (r.duration || 0), 0) / totalRuns)
        : 0;

    res.json({
      totalRuns,
      passRate: parseFloat(passRate),
      averageDuration,
      recentRuns: history.slice(-10).reverse(),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate analytics' });
  }
});

// Auto-scan on feature file changes
const featuresDir = path.join(PROJECT_ROOT, 'tests');
console.log('featuresDir ', featuresDir);
if (fs.existsSync(featuresDir)) {
  console.log(`👀 Watching for changes in: ${featuresDir}`);

  const watcher = chokidar.watch(`${featuresDir}/**/*.feature`, {
    ignored: /node_modules/,
    persistent: true,
  });

  watcher.on('change', (filePath) => {
    console.log(`📝 Feature file changed: ${filePath}`);
    exec('node gherkscanner.js', (err) => {
      if (!err) {
        console.log('✓ Auto-scan completed');
        cachedData = null; // Invalidate cache
      }
    });
  });

  watcher.on('add', (filePath) => {
    console.log(`➕ New feature file added: ${filePath}`);
    exec('node gherkscanner.js', (err) => {
      if (!err) {
        console.log('✓ Auto-scan completed');
        cachedData = null;
      }
    });
  });
}

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🚀 SDET Dashboard running at: http://localhost:${PORT}`);
  console.log(`${'='.repeat(60)}`);
  const ctx = getProjectContext();
  console.log(`📦 Project Type: ${ctx.hasCucumber ? 'Cucumber ✓' : 'Generic'}`);
  if (ctx.hasPlaywright) console.log(`   Playwright ✓`);
  if (ctx.hasJest) console.log(`   Jest ✓`);
  console.log(`📜 NPM Scripts: ${Object.keys(ctx.scripts).length} available`);
  console.log(`${'='.repeat(60)}\n`);
});
