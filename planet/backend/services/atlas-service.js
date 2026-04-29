const path = require("path");
const { readJson } = require("../lib/json-store");

const runtimeDir = path.join(__dirname, "..", "runtime");

function getNodes() {
  return readJson(path.join(runtimeDir, "atlas-nodes.json"), { nodes: [] }).nodes;
}

function getNodeBySlug(slug) {
  return getNodes().find((node) => node.slug === slug) ?? null;
}

function getTraceSeed(traceKey) {
  const traceStore = readJson(path.join(runtimeDir, "trace-seeds.json"), {});
  return traceStore[traceKey] ?? null;
}

function getSourceCatalog() {
  return readJson(path.join(runtimeDir, "source-catalog.json"), { sources: [] }).sources;
}

module.exports = {
  getNodes,
  getNodeBySlug,
  getTraceSeed,
  getSourceCatalog
};
