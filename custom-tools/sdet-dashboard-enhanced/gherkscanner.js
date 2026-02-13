const fs = require("fs");
const path = require("path");
const {
  AstBuilder,
  Parser,
  GherkinClassicTokenMatcher,
} = require("@cucumber/gherkin");
const { IdGenerator } = require("@cucumber/messages");

const rootDir = "../../tests";
const outputFile = "./data.json";

const uuidFn = IdGenerator.uuid();
const builder = new AstBuilder(uuidFn);
const matcher = new GherkinClassicTokenMatcher();
const parser = new Parser(builder, matcher);

function getFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) {
    console.warn(`⚠️  Directory not found: ${dir}`);
    return fileList;
  }
  const files = fs.readdirSync(dir);
  files.forEach((file) => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      getFiles(filePath, fileList);
    } else if (file.endsWith(".feature")) {
      fileList.push(filePath);
    }
  });
  return fileList;
}

async function scanFeatures() {
  console.log(`\n🔍 Scanning for .feature files in: ${rootDir}\n`);
  
  const featureFiles = getFiles(rootDir);
  
  if (featureFiles.length === 0) {
    console.log("⚠️  No .feature files found!");
    console.log("💡 Make sure your tests are in the correct directory.\n");
    process.exit(1);
  }

  const allData = [];
  let errorCount = 0;

  for (const filePath of featureFiles) {
    try {
      const content = fs.readFileSync(filePath, "utf8");
      const gherkinDocument = parser.parse(content);
      const relativePath = path.relative(rootDir, filePath);
      const fileName = path.basename(filePath);
      const category = relativePath.split(path.sep)[0] || "General";

      if (gherkinDocument.feature) {
        const feat = gherkinDocument.feature;
        
        // Find the background if it exists
        const backgroundChild = feat.children.find((child) => child.background);
        const backgroundSteps = backgroundChild
          ? backgroundChild.background.steps.map((step) => ({
              keyword: step.keyword.trim(),
              text: step.text,
              dataTable: step.dataTable
                ? step.dataTable.rows.map((row) =>
                    row.cells.map((c) => c.value)
                  )
                : null,
            }))
          : [];

        allData.push({
          category: category.toUpperCase(),
          fileName: filePath.replace("../", ""),
          name: feat.name,
          tags: feat.tags ? feat.tags.map((t) => t.name) : [],
          scenarios: feat.children
            .filter((child) => child.scenario)
            .map((child) => ({
              name: child.scenario.name,
              lineNumber: child.scenario.location.line,
              backgroundSteps: backgroundSteps,
              tags: child.scenario.tags
                ? child.scenario.tags.map((t) => t.name)
                : [],
              steps: child.scenario.steps.map((step) => ({
                keyword: step.keyword.trim(),
                text: step.text,
                dataTable: step.dataTable
                  ? step.dataTable.rows.map((row) =>
                      row.cells.map((cell) => cell.value)
                    )
                  : null,
              })),
              examples: child.scenario.examples
                ? child.scenario.examples.map((ex) => ({
                    header: ex.tableHeader.cells.map((cell) => cell.value),
                    rows: ex.tableBody.map((row) =>
                      row.cells.map((cell) => cell.value)
                    ),
                  }))
                : [],
            })),
        });
        
        console.log(`✓ ${fileName} (${feat.children.filter(c => c.scenario).length} scenarios)`);
      }
    } catch (error) {
      errorCount++;
      console.error(`✗ Error parsing ${filePath}:`, error.message);
    }
  }

  const finalData = {
    lastUpdated: new Date().toISOString(),
    stats: {
      featureCount: allData.length,
      scenarioCount: allData.reduce(
        (acc, feat) => acc + feat.scenarios.length,
        0
      ),
    },
    features: allData,
  };

  fs.writeFileSync(outputFile, JSON.stringify(finalData, null, 2));
  
  console.log(`\n${"=".repeat(60)}`);
  console.log(`✅ Scan complete!`);
  console.log(`   Features: ${finalData.stats.featureCount}`);
  console.log(`   Scenarios: ${finalData.stats.scenarioCount}`);
  if (errorCount > 0) {
    console.log(`   Errors: ${errorCount}`);
  }
  console.log(`   Output: ${outputFile}`);
  console.log(`${"=".repeat(60)}\n`);
}

scanFeatures();
