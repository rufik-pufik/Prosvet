const fs = require("fs");
const path = require("path");

function ensureFile(filePath, fallbackData) {
  const directory = path.dirname(filePath);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(fallbackData, null, 2));
  }
}

function readJson(filePath, fallbackData = null) {
  ensureFile(filePath, fallbackData ?? {});
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, payload) {
  ensureFile(filePath, payload);
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2));
}

module.exports = {
  readJson,
  writeJson
};
