const http = require("http");
const fs = require("fs");
const path = require("path");
const { getBootstrap } = require("./services/bootstrap-service");
const { getNodes, getNodeBySlug, getTraceSeed, getSourceCatalog } = require("./services/atlas-service");
const { getDeckForClient, gradeAttempt } = require("./services/academy-service");
const { getPilotProfile, markNodeSeen, toggleStarredNode } = require("./services/hangar-service");
const { getSpectrumRgTimeline, getSpectrumRgTrace } = require("./services/spectrum-rg-service");

const PORT = process.env.PORT || 3000;
const projectRoot = path.join(__dirname, "..");
const frontendDir = path.join(projectRoot, "frontend");
const vendorDir = path.join(projectRoot, "node_modules", "three", "build");

const mimeTypes = {
  ".html": "text/html; charset=UTF-8",
  ".css": "text/css; charset=UTF-8",
  ".js": "application/javascript; charset=UTF-8",
  ".json": "application/json; charset=UTF-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=UTF-8" });
  res.end(JSON.stringify(payload));
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === "ENOENT") {
        sendJson(res, 404, { error: "File not found" });
        return;
      }

      sendJson(res, 500, { error: "Internal server error" });
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[extension] || "application/octet-stream";

    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 128) {
        reject(new Error("Payload too large"));
      }
    });

    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const decodedPathname = decodeURIComponent(requestUrl.pathname);

  if (req.method === "GET" && decodedPathname === "/api/status") {
    sendJson(res, 200, {
      ok: true,
      message: "Atlas Sfera backend is running",
      timestamp: new Date().toISOString()
    });
    return;
  }

  if (req.method === "GET" && decodedPathname === "/core/boot") {
    sendJson(res, 200, getBootstrap());
    return;
  }

  if (req.method === "GET" && decodedPathname === "/registry/nodes") {
    sendJson(res, 200, { nodes: getNodes() });
    return;
  }

  if (req.method === "GET" && decodedPathname === "/registry/sources") {
    sendJson(res, 200, { sources: getSourceCatalog() });
    return;
  }

  if (req.method === "GET" && decodedPathname.startsWith("/registry/nodes/")) {
    const pathParts = decodedPathname.split("/").filter(Boolean);
    const slug = pathParts[2];
    const tail = pathParts[3];
    const node = getNodeBySlug(slug);

    if (!node) {
      sendJson(res, 404, { error: "Node not found" });
      return;
    }

    if (!tail) {
      sendJson(res, 200, node);
      return;
    }

    if (tail === "trace") {
      const payload =
        slug === "spektr-rg"
          ? await getSpectrumRgTrace()
          : {
              ...getTraceSeed(node.traceKey),
              mode: "seed"
            };

      sendJson(res, 200, payload);
      return;
    }
  }

  if (req.method === "GET" && decodedPathname.startsWith("/academy/decks/")) {
    const deckKey = decodedPathname.split("/").filter(Boolean)[2];
    const deck = getDeckForClient(deckKey);

    if (!deck) {
      sendJson(res, 404, { error: "Deck not found" });
      return;
    }

    sendJson(res, 200, deck);
    return;
  }

  if (req.method === "POST" && decodedPathname === "/academy/attempts") {
    try {
      const result = gradeAttempt(await readBody(req));

      if (!result) {
        sendJson(res, 404, { error: "Deck not found" });
        return;
      }

      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === "GET" && decodedPathname.startsWith("/hangar/pilots/")) {
    const pilotId = decodedPathname.split("/").filter(Boolean)[2];
    const profile = getPilotProfile(pilotId);

    if (!profile) {
      sendJson(res, 404, { error: "Pilot not found" });
      return;
    }

    sendJson(res, 200, profile);
    return;
  }

  if (req.method === "POST" && decodedPathname.startsWith("/hangar/pilots/")) {
    const pathParts = decodedPathname.split("/").filter(Boolean);
    const pilotId = pathParts[2];
    const action = pathParts[3];

    try {
      const body = await readBody(req);

      if (action === "seen") {
        sendJson(res, 200, markNodeSeen(pilotId, body.nodeSlug));
        return;
      }

      if (action === "stars") {
        sendJson(res, 200, toggleStarredNode(pilotId, body.nodeSlug));
        return;
      }

      sendJson(res, 404, { error: "Action not found" });
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === "GET" && decodedPathname === "/api/spectrum-rg/timeline") {
    sendJson(res, 200, await getSpectrumRgTimeline());
    return;
  }

  if (decodedPathname.startsWith("/vendor/")) {
    const vendorRelativePath = decodedPathname.replace("/vendor/", "");
    const safeVendorPath = path.normalize(path.join(vendorDir, vendorRelativePath));

    if (!safeVendorPath.startsWith(vendorDir)) {
      sendJson(res, 403, { error: "Access denied" });
      return;
    }

    serveFile(res, safeVendorPath);
    return;
  }

  const requestedFile = decodedPathname === "/" ? "index.html" : decodedPathname.slice(1);
  const safePath = path.normalize(path.join(frontendDir, requestedFile));

  if (!safePath.startsWith(frontendDir)) {
    sendJson(res, 403, { error: "Access denied" });
    return;
  }

  serveFile(res, safePath);
});

server.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
