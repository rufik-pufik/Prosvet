const path = require("path");
const { readJson } = require("../lib/json-store");

const runtimeDir = path.join(__dirname, "..", "runtime");
const persistentDir = path.join(__dirname, "..", "persistent");

function getBootstrap() {
  const pilotStore = readJson(path.join(persistentDir, "pilots.json"), { pilots: [] });
  const atlasStore = readJson(path.join(runtimeDir, "atlas-nodes.json"), { nodes: [] });

  return {
    product: {
      name: "Atlas Sfera",
      edition: "demo-orbit",
      mode: "mobile-first"
    },
    demoPilot: pilotStore.pilots[0] ?? null,
    counters: {
      nodes: atlasStore.nodes.length
    }
  };
}

module.exports = {
  getBootstrap
};
