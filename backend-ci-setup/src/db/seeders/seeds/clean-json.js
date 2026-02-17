
const fs = require('fs');
const path = require('path');

// Change this to your input file
const INPUT_FILE = path.join(__dirname, 'automobilmart.vehiclelistings.json');
const OUTPUT_FILE = path.join(__dirname, 'automobilmart.vehiclelistings.json');

function cleanObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  }

  if (obj !== null && typeof obj === 'object') {
    const keys = Object.keys(obj);

    // Convert { "$date": "..." } → "..."
    if (keys.length === 1 && typeof obj.$date === 'string') {
      return obj.$date;
    }

    // Convert { "$oid": "..." } → "..."
    if (keys.length === 1 && typeof obj.$oid === 'string') {
      return obj.$oid;
    }

    const newObj = {};

    for (const key of keys) {
      // Remove unwanted fields
      if (key === 'createdAt' || key === 'updatedAt') {
        continue;
      }

      const value = obj[key];

      // Remove entire _id if it contains $oid
      if (
        key === '_id' &&
        value &&
        typeof value === 'object' &&
        '$oid' in value
      ) {
        continue;
      }

      newObj[key] = cleanObject(value);
    }

    return newObj;
  }

  return obj;
}

function run() {
  const raw = fs.readFileSync(INPUT_FILE, 'utf-8');
  const json = JSON.parse(raw);

  const cleaned = cleanObject(json);

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(cleaned, null, 2));
  console.log('✅ JSON cleaned and written to:', OUTPUT_FILE);
}

run();