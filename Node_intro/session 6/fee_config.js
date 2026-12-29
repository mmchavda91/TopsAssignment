const fs = require("fs");
const path = require("path");

const CONFIG_PATH = path.join(__dirname, "fee.config");
const DEFAULT_PORT = 4000;

/**
 * Parses KEY=VALUE lines from fee.config using indexOf('=') and slice()
 * so tokens containing '=' remain intact.
 */
function loadFileConfig(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) {
    return result;
  }

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "" || line.startsWith("#")) {
      continue;
    }

    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) {
      continue;
    }

    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim();
    if (key !== "") {
      result[key] = value;
    }
  }

  return result;
}

/**
 * Masks all characters except the last 3 of the token.
 */
function maskToken(token) {
  if (token.length <= 3) {
    return "*".repeat(token.length);
  }
  return "*".repeat(token.length - 3) + token.slice(-3);
}

const fileConfig = loadFileConfig(CONFIG_PATH);

// Environment variables win when both env and fee.config exist
const token = process.env.FEE_ADMIN_TOKEN || fileConfig.FEE_ADMIN_TOKEN;
const port = process.env.FEE_PORT || fileConfig.FEE_PORT || String(DEFAULT_PORT);

if (!token) {
  console.error("Error: FEE_ADMIN_TOKEN is missing in both environment and fee.config.");
  process.exit(1);
}

console.log("Fee Admin Port:", port);
console.log("Fee Admin Token:", maskToken(token));
