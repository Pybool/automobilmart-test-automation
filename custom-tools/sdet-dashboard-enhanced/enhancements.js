/**
 * SDET Dashboard Enhancements
 * Add this script to your HTML to enable NPM scripts, analytics, and more
 */

// NPM Scripts Management
export const ScriptsManager = {
  scripts: [],
  
  async load() {
    try {
      const response = await fetch('/api/scripts');
      const data = await response.json();
      this.scripts = data.scripts;
      this.render();
    } catch (error) {
      console.error('Failed to load scripts:', error);
    }
  },

  render() {
    const container = document.getElementById('scriptsGrid');
    if (!container) return;

    const grouped = this.groupByCategory(this.scripts);
    
    container.innerHTML = Object.entries(grouped).map(([category, scripts]) => `
      <div class="col-span-full mb-6">
        <h3 class="text-lg font-bold mb-4 capitalize">
          <i class="fas fa-folder-open mr-2"></i>${category}
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${scripts.map(script => `
            <div class="glass p-5 rounded-xl hover:border-blue-500/50 transition-all">
              <div class="flex justify-between items-start mb-3">
                <div class="flex items-center">
                  <i class="fas ${script.icon} text-blue-400 mr-2 text-lg"></i>
                  <span class="font-semibold text-white">${script.name}</span>
                </div>
                <button 
                  onclick="ScriptsManager.run('${script.name}')" 
                  class="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg text-xs font-bold transition">
                  <i class="fas fa-play mr-1"></i> Run
                </button>
              </div>
              <code class="text-xs text-gray-400 block truncate font-mono bg-black/30 p-2 rounded">
                ${script.command}
              </code>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  },

  groupByCategory(scripts) {
    return scripts.reduce((acc, script) => {
      const cat = script.category || 'other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(script);
      return acc;
    }, {});
  },

  async run(scriptName) {
    console.log(`Running: npm run ${scriptName}`);
    const terminal = document.getElementById('terminal');
    if (terminal) {
      terminal.innerHTML = `<div class="text-blue-400">$ npm run ${scriptName}\n\n</div>`;
    }

    try {
      await fetch('/api/scripts/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scriptName })
      });
    } catch (error) {
      console.error('Failed to run script:', error);
    }
  }
};

// Analytics Dashboard
const Analytics = {
  data: null,

  async load() {
    try {
      const response = await fetch('/api/analytics');
      this.data = await response.json();
      this.render();
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  },

  render() {
    const container = document.getElementById('analyticsContent');
    if (!container || !this.data) return;

    const passRate = this.data.passRate || 0;
    const passRateColor = passRate >= 80 ? 'text-green-400' : passRate >= 50 ? 'text-yellow-400' : 'text-red-400';

    container.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Total Runs -->
        <div class="glass p-6 rounded-xl">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-400">Total Runs</span>
            <i class="fas fa-play-circle text-blue-400 text-xl"></i>
          </div>
          <div class="text-3xl font-bold text-white">${this.data.totalRuns}</div>
        </div>

        <!-- Pass Rate -->
        <div class="glass p-6 rounded-xl">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-400">Pass Rate</span>
            <i class="fas fa-check-circle ${passRateColor} text-xl"></i>
          </div>
          <div class="text-3xl font-bold ${passRateColor}">${passRate}%</div>
        </div>

        <!-- Average Duration -->
        <div class="glass p-6 rounded-xl">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-400">Avg Duration</span>
            <i class="fas fa-clock text-purple-400 text-xl"></i>
          </div>
          <div class="text-3xl font-bold text-white">${this.formatDuration(this.data.averageDuration)}</div>
        </div>
      </div>

      <!-- Recent Runs -->
      <div class="glass p-6 rounded-xl">
        <h3 class="text-lg font-bold mb-4">Recent Test Runs</h3>
        <div class="space-y-3">
          ${this.data.recentRuns && this.data.recentRuns.length > 0 
            ? this.data.recentRuns.map(run => this.renderRun(run)).join('')
            : '<p class="text-gray-400">No test runs yet</p>'
          }
        </div>
      </div>
    `;
  },

  renderRun(run) {
    const statusColor = run.status === 'passed' ? 'text-green-400' : 'text-red-400';
    const statusIcon = run.status === 'passed' ? 'fa-check-circle' : 'fa-times-circle';

    return `
      <div class="flex items-center justify-between p-3 bg-black/20 rounded-lg">
        <div class="flex items-center space-x-3">
          <i class="fas ${statusIcon} ${statusColor}"></i>
          <div>
            <div class="text-sm font-medium text-white truncate max-w-md">${run.target}</div>
            <div class="text-xs text-gray-400">${new Date(run.timestamp).toLocaleString()}</div>
          </div>
        </div>
        <div class="text-right">
          <div class="text-xs font-mono text-gray-400">${this.formatDuration(run.duration)}</div>
        </div>
      </div>
    `;
  },

  formatDuration(ms) {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    const mins = Math.floor(ms / 60000);
    const secs = ((ms % 60000) / 1000).toFixed(0);
    return `${mins}m ${secs}s`;
  }
};

// Tab Management
const TabManager = {
  currentTab: 'features',

  init() {
    // Setup tab click handlers
    document.querySelectorAll('[data-tab]').forEach(button => {
      button.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.tab;
        this.switchTo(tab);
      });
    });
  },

  switchTo(tabName) {
    this.currentTab = tabName;

    // Update active tab styling
    document.querySelectorAll('[data-tab]').forEach(button => {
      if (button.dataset.tab === tabName) {
        button.classList.add('bg-blue-500', 'text-white');
        button.classList.remove('text-gray-400');
      } else {
        button.classList.remove('bg-blue-500', 'text-white');
        button.classList.add('text-gray-400');
      }
    });

    // Show/hide tab content
    document.querySelectorAll('[data-tab-content]').forEach(content => {
      if (content.dataset.tabContent === tabName) {
        content.classList.remove('hidden');
      } else {
        content.classList.add('hidden');
      }
    });

    // Load data for the tab
    this.loadTabData(tabName);
  },

  loadTabData(tabName) {
    switch (tabName) {
      case 'scripts':
        ScriptsManager.load();
        break;
      case 'analytics':
        Analytics.load();
        break;
      case 'history':
        loadHistory();
        break;
    }
  }
};

// Test History
async function loadHistory() {
  try {
    const response = await fetch('/api/history');
    const data = await response.json();
    renderHistory(data.history || []);
  } catch (error) {
    console.error('Failed to load history:', error);
  }
}

function renderHistory(history) {
  const container = document.getElementById('historyContent');
  if (!container) return;

  if (history.length === 0) {
    container.innerHTML = '<p class="text-gray-400 text-center py-8">No test history available</p>';
    return;
  }

  container.innerHTML = `
    <div class="space-y-2">
      ${history.reverse().map(run => `
        <div class="glass p-4 rounded-lg flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <i class="fas ${run.status === 'passed' ? 'fa-check-circle text-green-400' : 'fa-times-circle text-red-400'} text-xl"></i>
            <div>
              <div class="text-sm font-medium text-white">${run.target}</div>
              <div class="text-xs text-gray-400">${new Date(run.timestamp).toLocaleString()}</div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-xs font-mono text-gray-400">${run.duration}ms</div>
            <div class="text-xs font-bold ${run.status === 'passed' ? 'text-green-400' : 'text-red-400'}">${run.status.toUpperCase()}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl+K: Focus search
  if (e.ctrlKey && e.key === 'k') {
    e.preventDefault();
    document.getElementById('searchInput')?.focus();
  }

  // Ctrl+R: Rescan
  if (e.ctrlKey && e.key === 'r') {
    e.preventDefault();
    rescanFeatures();
  }

  // Ctrl+1-4: Switch tabs
  if (e.ctrlKey && e.key >= '1' && e.key <= '4') {
    e.preventDefault();
    const tabs = ['features', 'scripts', 'analytics', 'history'];
    TabManager.switchTo(tabs[parseInt(e.key) - 1]);
  }
});

// Rescan features
async function rescanFeatures() {
  console.log('Rescanning features...');
  try {
    const response = await fetch('/api/scan', { method: 'POST' });
    const data = await response.json();
    console.log('Scan complete:', data);
    // Reload features
    location.reload();
  } catch (error) {
    console.error('Scan failed:', error);
  }
}

// Initialize on page load
window.addEventListener('load', () => {
  TabManager.init();
  ScriptsManager.load();
  Analytics.load();
});
