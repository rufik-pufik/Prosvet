import {
  getBootstrap,
  getNodes,
  getNodeBySlug,
  getNodeTrace,
  getSourceCatalog,
  getDeckForClient,
  gradeAttempt,
  getPilotProfile,
  markNodeSeen,
  toggleStarredNode,
  getSpectrumRgTimeline
} from "./local-data-service.js";

const BOOT_CACHE_KEY = "atlas-sfera.boot";

export async function apiJson(url, options = {}) {
  // Route to appropriate local data service methods
  if (url === "/core/boot") {
    return getBootstrap();
  }
  
  if (url === "/registry/nodes") {
    return { nodes: await getNodes() };
  }
  
  if (url === "/registry/sources") {
    return { sources: await getSourceCatalog() };
  }
  
  if (url.match(/^\/registry\/nodes\/([^/]+)$/)) {
    const slug = url.split("/")[3];
    const node = await getNodeBySlug(slug);
    return node;
  }
  
  if (url.match(/^\/registry\/nodes\/([^/]+)\/trace$/)) {
    const slug = url.split("/")[3];
    const trace = await getNodeTrace(slug);
    return trace;
  }
  
  if (url.match(/^\/academy\/decks\/([^/]+)$/)) {
    const deckKey = url.split("/")[3];
    const deck = await getDeckForClient(deckKey);
    return deck;
  }
  
  if (url === "/academy/attempts" && options.method === "POST") {
    return gradeAttempt(options.body);
  }
  
  if (url.match(/^\/hangar\/pilots\/([^/]+)$/)) {
    const pilotId = url.split("/")[3];
    const profile = await getPilotProfile(pilotId);
    return profile;
  }
  
  if (url.match(/^\/hangar\/pilots\/([^/]+)\/seen$/) && options.method === "POST") {
    const pilotId = url.split("/")[3];
    return markNodeSeen(pilotId, options.body.nodeSlug);
  }
  
  if (url.match(/^\/hangar\/pilots\/([^/]+)\/stars$/) && options.method === "POST") {
    const pilotId = url.split("/")[3];
    return toggleStarredNode(pilotId, options.body.nodeSlug);
  }
  
  if (url === "/api/spectrum-rg/timeline" || url.includes("spectrum-rg/timeline")) {
    return getSpectrumRgTimeline();
  }
  
  throw new Error(`Unknown API endpoint: ${url}`);
}

export async function getBootPayload() {
  const cached = sessionStorage.getItem(BOOT_CACHE_KEY);

  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {
      sessionStorage.removeItem(BOOT_CACHE_KEY);
    }
  }

  const payload = await apiJson("/core/boot");
  sessionStorage.setItem(BOOT_CACHE_KEY, JSON.stringify(payload));
  return payload;
}

export async function getDemoPilotId() {
  const payload = await getBootPayload();
  return payload.demoPilot?.id ?? "pilot-aurora";
}
