# Quick Installation Guide

## Step 1: Extract Files

```bash
unzip sdet-dashboard-enhanced.zip
```

## Step 2: Place in Your Project

Move the `sdet-dashboard-enhanced` folder to the **root** of your test automation project:

```
your-test-project/
├── tests/
│   └── features/           ← Your .feature files here
├── sdet-dashboard-enhanced/ ← Dashboard folder here
│   ├── server.js
│   ├── gherkui.html
│   ├── gherkscanner.js
│   └── ...
└── package.json            ← Your project's package.json
```

## Step 3: Install Dependencies

```bash
cd sdet-dashboard-enhanced
npm install
```

## Step 4: Scan Features

```bash
npm run scan
```

This will scan `../tests/` and create `data.json`.

## Step 5: Start Dashboard

```bash
npm start
```

Open browser to: **http://localhost:3000**

## Step 6: (Optional) Add Enhanced UI

To add the Scripts, Analytics, and History tabs to your HTML:

1. Open `gherkui.html`
2. Find the line with `<!-- ADD ENHANCEMENTS HERE -->`
3. Copy content from `enhanced-ui-snippet.html` and paste it there
4. Save and refresh browser

## Troubleshooting

**No features found?**
- Check that `../tests/` exists relative to the dashboard folder
- Verify .feature files exist in `../tests/`

**Can't run tests?**
- Ensure `@cucumber/cucumber` is installed in parent project
- Try running `npx cucumber-js` from parent folder to verify setup

**Port 3000 in use?**
```bash
PORT=4000 npm start
```

## Features Available Out-of-the-Box

✅ Browse all feature files
✅ Run individual scenarios
✅ Run by tags  
✅ Real-time log streaming
✅ Auto-scan on file changes
✅ Dark/Light mode
✅ Search functionality

## Enhanced Features (After UI Update)

✅ NPM Scripts tab
✅ Analytics dashboard
✅ Test execution history
✅ Keyboard shortcuts

Enjoy! 🚀
