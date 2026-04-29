const path = require("path");
const { readJson, writeJson } = require("../lib/json-store");
const { getNodes } = require("./atlas-service");

const persistentDir = path.join(__dirname, "..", "persistent");

function readPilots() {
  return readJson(path.join(persistentDir, "pilots.json"), { pilots: [] });
}

function readProgressStore() {
  return readJson(path.join(persistentDir, "trail-progress.json"), { progress: [] });
}

function readVoyages() {
  return readJson(path.join(persistentDir, "voyages.json"), { voyages: [] });
}

function readRuns() {
  return readJson(path.join(persistentDir, "academy-runs.json"), { runs: [] });
}

function ensureProgress(pilotId) {
  const store = readProgressStore();
  let item = store.progress.find((entry) => entry.pilotId === pilotId);

  if (!item) {
    item = {
      pilotId,
      seenNodes: [],
      clearedDecks: [],
      starredNodes: [],
      pulseTotal: 0,
      lastTraceKey: null
    };
    store.progress.push(item);
    writeJson(path.join(persistentDir, "trail-progress.json"), store);
  }

  return item;
}

function ensureProgressInStore(store, pilotId) {
  let item = store.progress.find((entry) => entry.pilotId === pilotId);

  if (!item) {
    item = {
      pilotId,
      seenNodes: [],
      clearedDecks: [],
      starredNodes: [],
      pulseTotal: 0,
      lastTraceKey: null
    };
    store.progress.push(item);
  }

  return item;
}

function getPilotProfile(pilotId) {
  const pilot = readPilots().pilots.find((entry) => entry.id === pilotId);

  if (!pilot) {
    return null;
  }

  const progress = ensureProgress(pilotId);
  const nodes = getNodes();
  const runs = readRuns().runs.filter((entry) => entry.pilotId === pilotId);
  const voyage = readVoyages().voyages.find((entry) => entry.id === pilot.activeVoyageId) ?? null;

  return {
    pilot,
    voyage,
    progress: {
      seenCount: progress.seenNodes.length,
      clearedDeckCount: progress.clearedDecks.length,
      starredCount: progress.starredNodes.length,
      starredNodes: progress.starredNodes,
      pulseTotal: progress.pulseTotal,
      completionRatio: nodes.length === 0 ? 0 : Math.round((progress.seenNodes.length / nodes.length) * 100)
    },
    recentRuns: runs.slice(-5).reverse()
  };
}

function markNodeSeen(pilotId, nodeSlug) {
  const store = readProgressStore();
  const item = ensureProgressInStore(store, pilotId);

  if (!item.seenNodes.includes(nodeSlug)) {
    item.seenNodes.push(nodeSlug);
    writeJson(path.join(persistentDir, "trail-progress.json"), store);
  }

  return item;
}

function toggleStarredNode(pilotId, nodeSlug) {
  const store = readProgressStore();
  const item = ensureProgressInStore(store, pilotId);

  const exists = item.starredNodes.includes(nodeSlug);
  item.starredNodes = exists
    ? item.starredNodes.filter((slug) => slug !== nodeSlug)
    : [...item.starredNodes, nodeSlug];

  writeJson(path.join(persistentDir, "trail-progress.json"), store);
  return {
    starred: !exists,
    starredNodes: item.starredNodes
  };
}

function recordDeckResult(pilotId, deckKey, scorePercent, pulseReward) {
  const store = readProgressStore();
  const item = ensureProgressInStore(store, pilotId);

  if (!item.clearedDecks.includes(deckKey)) {
    item.clearedDecks.push(deckKey);
  }

  item.pulseTotal += pulseReward;
  writeJson(path.join(persistentDir, "trail-progress.json"), store);

  return {
    scorePercent,
    pulseTotal: item.pulseTotal,
    clearedDecks: item.clearedDecks
  };
}

module.exports = {
  getPilotProfile,
  markNodeSeen,
  toggleStarredNode,
  recordDeckResult
};
