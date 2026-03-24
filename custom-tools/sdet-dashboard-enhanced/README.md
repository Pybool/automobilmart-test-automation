# SDET Dashboard - Enhanced Edition

## 🎯 Features

### Core Features
- ✅ **Feature File Explorer** - Browse all Cucumber/Gherkin tests
- ✅ **One-Click Execution** - Run scenarios individually or by tag
- ✅ **Real-Time Logs** - Live test execution streaming via SSE
- ✅ **NPM Scripts Integration** - Run any package.json script from UI
- ✅ **Auto-Scan** - Automatically rescans when .feature files change
- ✅ **Test History** - Track all test executions with pass/fail rates
- ✅ **Analytics Dashboard** - View success rates, duration trends
- ✅ **Dark/Light Mode** - Professional UI with theme toggle
- ✅ **Search & Filter** - Find tests by name, tag, or keyword
- ✅ **Keyboard Shortcuts** - Power user productivity features

### Fixed Issues
- ✅ **All scenarios now run correctly** (fixed target validation)
- ✅ **Proper error handling** for invalid targets
- ✅ **Performance caching** for faster data loading
- ✅ **Better terminal output** with syntax highlighting

## 🚀 Quick Start

### Installation

```bash
# Extract the zip file
unzip sdet-dashboard-enhanced.zip
cd sdet-dashboard-enhanced

# Install dependencies
npm install

# Run the scanner to index your features
npm run scan

# Start the dashboard
npm start
```

Dashboard will be available at: **http://localhost:8000**

### Directory Structure

Place this folder at the **root of your test project**:

```
your-test-project/
├── tests/
│   └── features/           # Your .feature files
├── sdet-dashboard-enhanced/
│   ├── server.js
│   ├── gherkui.html
│   ├── gherkscanner.js
│   ├── enhancements.js
│   └── package.json
└── package.json            # Your project's package.json
```

The scanner will look for features in `../tests/` by default.

## 📖 Usage

### Running Tests

1. **Run Single Scenario**:
   - Click on a feature card to view scenarios
   - Click the "Run" button next to any scenario

2. **Run by Tag**:
   - Click on any tag badge (e.g., `@smoke`)
   - All scenarios with that tag will execute

3. **Run Entire Feature**:
   - Click "Run All" on a feature card

### NPM Scripts

1. Navigate to the **Scripts** tab
2. All your `package.json` scripts are organized by category:
   - Test scripts (test, test:e2e, etc.)
   - Build scripts
   - Lint/format scripts
   - Custom scripts
3. Click "Run" to execute any script
4. View real-time output in the terminal

### Analytics

1. Navigate to the **Analytics** tab
2. View:
   - Total test runs
   - Pass rate percentage
   - Average test duration
   - Recent test execution history

### Test History

1. Navigate to the **History** tab
2. See all previous test executions
3. Filter by status, date, or test name

## ⌨️ Keyboard Shortcuts

- `Ctrl+K` - Focus search bar
- `Ctrl+R` - Rescan features
- `Ctrl+1` - Switch to Features tab
- `Ctrl+2` - Switch to Scripts tab
- `Ctrl+3` - Switch to Analytics tab
- `Ctrl+4` - Switch to History tab

## 🔧 Configuration

### Change Port

```bash
PORT=4000 npm start
```

### Change Features Directory

Edit `gherkscanner.js`:
```javascript
const rootDir = "../tests/features"; // Change this path
```

### Auto-Scan Behavior

Auto-scan watches for changes in `../tests/**/*.feature` and automatically rescans.

To disable, comment out the chokidar watcher section in `server.js` (lines 207-234).

## 📊 API Endpoints

- `GET /` - Dashboard UI
- `GET /api/features` - Get scanned features data
- `POST /api/scan` - Trigger feature scan
- `POST /api/run-test` - Execute a test
- `GET /api/logs` - SSE log stream
- `GET /api/scripts` - List NPM scripts
- `POST /api/scripts/run` - Run NPM script
- `GET /api/history` - Get test history
- `GET /api/analytics` - Get analytics data

## 🎨 Customization

### Add Custom Tabs

1. Add tab button to `gherkui.html`:
```html
<button data-tab="custom" class="px-4 py-2 rounded">Custom</button>
```

2. Add tab content section:
```html
<div data-tab-content="custom" class="hidden">
  Your custom content here
</div>
```

3. Handle in `TabManager.loadTabData()` in `enhancements.js`

### Add Notifications

Extend `server.js` to add Slack/Email notifications on test completion:

```javascript
child.on("close", (code) => {
  // Send notification
  if (process.env.SLACK_WEBHOOK_URL) {
    sendSlackNotification({
      status: code === 0 ? "passed" : "failed",
      target: currentRunningTarget,
    });
  }
});
```

## 🐛 Troubleshooting

### No features found
- Ensure your `.feature` files are in `../tests/` relative to this folder
- Run `npm run scan` to re-index
- Check console for scanner errors

### Tests won't run
- Verify Cucumber is installed in parent project: `npm list @cucumber/cucumber`
- Check that `npx cucumber-js` works from project root
- Ensure feature file paths are correct

### Port already in use
```bash
# Use different port
PORT=4000 npm start
```

### Auto-scan not working
- Ensure `chokidar` is installed: `npm install`
- Check that `../tests` directory exists
- View server console for watcher errors

## 📈 Advanced Features

### Integrate with CI/CD

Run as part of your CI pipeline:

```yaml
# .github/workflows/tests.yml
- name: Start SDET Dashboard
  run: |
    cd sdet-dashboard-enhanced
    npm install
    npm start &
    
- name: Run Tests via API
  run: |
    curl -X POST http://localhost:8000/api/run-test \
      -H "Content-Type: application/json" \
      -d '{"tag": "@smoke"}'
```

### Export Test Results

History is stored in `test-history.json` - parse this for custom reporting.

### Plugin Development

Add custom functionality by extending `server.js` with new routes and UI components.

## 🤝 Contributing

This is an enhanced version of the original sweetgherk tool with:
- Fixed scenario execution bugs
- NPM scripts integration
- Analytics dashboard
- Test history tracking
- Auto-scan on file changes
- Better error handling
- Performance improvements

## 📄 License

MIT License - See original tool credits

## 🙏 Credits

- Original tool: sweetgherk by Emmanjuel Eko
- Enhanced version: Added TypeScript foundations, NPM integration, analytics
- Built with: Express, Gherkin Parser, Chokidar, TailwindCSS

## 📞 Support

For issues or feature requests, check the implementation guides included in the docs folder.
