/**
 * Local data service for GitHub Pages
 * Replaces the backend API with localStorage-based persistence
 */

import { EMBEDDED_DATA } from "./data-store.js";

// Import the spectrum-rg timeline data
// In a real build, this would be loaded from a JSON file
const SPECTRUM_RG_TIMELINE = {
  "mission": {
    "id": "spektr-rg",
    "name": "СПЕКТР-РГ",
    "year": "2019-н.в.",
    "sourceName": "Внешние новостные ленты",
    "sourceUrl": "http://www.iki.rssi.ru/events.htm",
    "fetchMode": "static-fallback",
    "summary": "Статический снимок хронологии для публикации на GitHub Pages."
  },
  "tabs": [
    { "id": "mission", "label": "Миссия", "active": true },
    { "id": "people", "label": "Люди", "active": false },
    { "id": "science", "label": "Наука", "active": false },
    { "id": "creation", "label": "Создание", "active": false }
  ],
  "sources": [
    { "name": "ИКИ РАН", "url": "http://www.iki.rssi.ru/events/events_19.htm" },
    { "name": "ИКИ РАН", "url": "http://srg.iki.rssi.ru/?p=1014&lang=ru" },
    { "name": "ИКИ РАН", "url": "http://press.cosmos.ru/spektr-rg-vokrug-tochki-lagranzha-za-177-dney" },
    { "name": "ИКИ РАН", "url": "http://press.cosmos.ru/spektr-rg-novogodnie-otkrytki-iz-tochki-lagranzha-l2" },
    { "name": "ИКИ РАН", "url": "http://press.cosmos.ru/teleskop-art-xc-observatorii-srg-osmotrel-vse-nebo" },
    { "name": "Российская академия наук", "url": "https://new.ras.ru/press-center/observatoriya-spektr-rg-zavershila-klyuchevuyu-programmu-nablyudeniy/" }
  ],
  "events": [
    {
      "id": "launch",
      "dateIso": "2019-07-13",
      "day": "13",
      "month": "июля",
      "year": "2019",
      "title": "Запуск «Спектр-РГ»",
      "location": "Байконур, Казахстан",
      "description": "Старт РН «Протон-М» с КА «Спектр-РГ».",
      "sourceName": "ИКИ РАН",
      "sourceUrl": "http://www.iki.rssi.ru/events/events_19.htm"
    },
    {
      "id": "first-light",
      "dateIso": "2019-07-30",
      "day": "30",
      "month": "июля",
      "year": "2019",
      "title": "Первый свет ART-XC",
      "location": "Околоземное пространство",
      "description": "30 июля 2019 года получен «первый свет» — первое рентгеновское изображение российского телескопа ART-XC на борту обсерватории.",
      "sourceName": "ИКИ РАН",
      "sourceUrl": "http://srg.iki.rssi.ru/?p=1014&lang=ru"
    },
    {
      "id": "l2-orbit",
      "dateIso": "2019-10-22",
      "day": "22",
      "month": "октября",
      "year": "2019",
      "title": "Выход на рабочую орбиту",
      "location": "Точка Лагранжа L2",
      "description": "После коррекции траектории аппарат вышел на рабочую орбиту вокруг точки L2.",
      "sourceName": "ИКИ РАН",
      "sourceUrl": "http://press.cosmos.ru/spektr-rg-vokrug-tochki-lagranzha-za-177-dney"
    },
    {
      "id": "sky-survey",
      "dateIso": "2019-12-08",
      "day": "8",
      "month": "декабря",
      "year": "2019",
      "title": "Старт обзора всего неба",
      "location": "Рентгеновский обзор неба",
      "description": "Обсерватория «Спектр-РГ» начала обзор всего неба в режиме сканирования.",
      "sourceName": "ИКИ РАН",
      "sourceUrl": "http://press.cosmos.ru/spektr-rg-novogodnie-otkrytki-iz-tochki-lagranzha-l2"
    },
    {
      "id": "l2-loop",
      "dateIso": "2020-04-16",
      "day": "16",
      "month": "апреля",
      "year": "2020",
      "title": "Облёт точки Лагранжа",
      "location": "Орбита вокруг L2",
      "description": "Обсерватория стала первым отечественным аппаратом, который облетел точку Лагранжа L2.",
      "sourceName": "ИКИ РАН",
      "sourceUrl": "http://press.cosmos.ru/spektr-rg-vokrug-tochki-lagranzha-za-177-dney"
    },
    {
      "id": "full-sky",
      "dateIso": "2020-06-10",
      "day": "10",
      "month": "июня",
      "year": "2020",
      "title": "Первый обзор всего неба",
      "location": "Орбита вокруг L2",
      "description": "Телескоп ART-XC завершил свой первый обзор всего неба.",
      "sourceName": "ИКИ РАН",
      "sourceUrl": "http://press.cosmos.ru/teleskop-art-xc-observatorii-srg-osmotrel-vse-nebo"
    },
    {
      "id": "science-program",
      "dateIso": "2025-12-28",
      "day": "28",
      "month": "декабря",
      "year": "2025",
      "title": "Ключевая программа завершена",
      "location": "Научная программа",
      "description": "После восьми полных сканов неба основная программа наблюдений была завершена.",
      "sourceName": "Российская академия наук",
      "sourceUrl": "https://new.ras.ru/press-center/observatoriya-spektr-rg-zavershila-klyuchevuyu-programmu-nablyudeniy/"
    }
  ]
};

const STORAGE_KEYS = {
  PILOTS: "atlas:pilots",
  VOYAGES: "atlas:voyages",
  PROGRESS: "atlas:progress",
  RUNS: "atlas:runs"
};

/**
 * Initialize storage with embedded data if not already present
 */
function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.PILOTS)) {
    localStorage.setItem(STORAGE_KEYS.PILOTS, JSON.stringify(EMBEDDED_DATA.initialPilots));
  }
  if (!localStorage.getItem(STORAGE_KEYS.VOYAGES)) {
    localStorage.setItem(STORAGE_KEYS.VOYAGES, JSON.stringify(EMBEDDED_DATA.initialVoyages));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROGRESS)) {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(EMBEDDED_DATA.initialProgress));
  }
  if (!localStorage.getItem(STORAGE_KEYS.RUNS)) {
    localStorage.setItem(STORAGE_KEYS.RUNS, JSON.stringify([]));
  }
}

/**
 * Get all stored data from localStorage
 */
function getStoredData() {
  initializeStorage();
  return {
    pilots: JSON.parse(localStorage.getItem(STORAGE_KEYS.PILOTS) || "[]"),
    voyages: JSON.parse(localStorage.getItem(STORAGE_KEYS.VOYAGES) || "[]"),
    progress: JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRESS) || "[]"),
    runs: JSON.parse(localStorage.getItem(STORAGE_KEYS.RUNS) || "[]")
  };
}

/**
 * Save data to localStorage
 */
function saveStoredData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ============================================================================
// API Methods (matching backend API)
// ============================================================================

/**
 * GET /core/boot
 */
export async function getBootstrap() {
  const data = getStoredData();
  const demoPilot = data.pilots[0] ?? null;
  
  return {
    product: {
      name: "Atlas Sfera",
      edition: "demo-orbit",
      mode: "mobile-first"
    },
    demoPilot,
    counters: {
      nodes: EMBEDDED_DATA.nodes.length
    }
  };
}

/**
 * GET /registry/nodes
 */
export async function getNodes() {
  return EMBEDDED_DATA.nodes;
}

/**
 * GET /registry/nodes/:slug
 */
export async function getNodeBySlug(slug) {
  return EMBEDDED_DATA.nodes.find((node) => node.slug === slug) ?? null;
}

/**
 * GET /registry/nodes/:slug/trace
 */
export async function getNodeTrace(slug) {
  const node = await getNodeBySlug(slug);
  if (!node) return null;
  
  const traceKey = node.traceKey;
  const trace = EMBEDDED_DATA.traces[traceKey];
  
  if (!trace) return null;
  
  return {
    ...trace,
    mode: "seed"
  };
}

/**
 * GET /registry/sources
 */
export async function getSourceCatalog() {
  return EMBEDDED_DATA.sources;
}

/**
 * GET /academy/decks/:deckKey
 */
export async function getDeckForClient(deckKey) {
  const deck = EMBEDDED_DATA.decks.find((d) => d.key === deckKey);
  
  if (!deck) {
    return null;
  }
  
  return {
    key: deck.key,
    title: deck.title,
    nodeSlug: deck.nodeSlug,
    brief: deck.brief,
    rewardPulse: deck.rewardPulse,
    questions: deck.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      answers: question.answers
    }))
  };
}

/**
 * POST /academy/attempts
 */
export async function gradeAttempt({ pilotId, deckKey, answers }) {
  const deck = EMBEDDED_DATA.decks.find((d) => d.key === deckKey);
  
  if (!deck) {
    return null;
  }
  
  const normalizedAnswers = Array.isArray(answers) ? answers : [];
  let correctCount = 0;
  
  const breakdown = deck.questions.map((question, index) => {
    const pickedIndex = Number(normalizedAnswers[index]);
    const isCorrect = pickedIndex === question.correctIndex;
    
    if (isCorrect) {
      correctCount += 1;
    }
    
    return {
      id: question.id,
      pickedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation
    };
  });
  
  const scorePercent = Math.round((correctCount / deck.questions.length) * 100);
  const pulseReward = Math.round((deck.rewardPulse * scorePercent) / 100);
  
  // Create run record
  const run = {
    id: generateUUID(),
    pilotId,
    deckKey,
    deckTitle: deck.title,
    scorePercent,
    pulseReward,
    correctCount,
    totalQuestions: deck.questions.length,
    createdAt: new Date().toISOString()
  };
  
  // Save run
  const data = getStoredData();
  data.runs.push(run);
  saveStoredData(STORAGE_KEYS.RUNS, data.runs);
  
  // Update progress
  const progressSnapshot = recordDeckResult(pilotId, deckKey, scorePercent, pulseReward);
  
  return {
    run,
    progressSnapshot,
    breakdown
  };
}

/**
 * GET /hangar/pilots/:pilotId
 */
export async function getPilotProfile(pilotId) {
  const data = getStoredData();
  const pilot = data.pilots.find((p) => p.id === pilotId);
  
  if (!pilot) {
    return null;
  }
  
  const progress = ensureProgress(pilotId);
  const voyage = data.voyages.find((v) => v.id === pilot.activeVoyageId) ?? null;
  const runs = data.runs.filter((r) => r.pilotId === pilotId);
  
  return {
    pilot,
    voyage,
    progress: {
      seenCount: progress.seenNodes.length,
      clearedDeckCount: progress.clearedDecks.length,
      starredCount: progress.starredNodes.length,
      starredNodes: progress.starredNodes,
      pulseTotal: progress.pulseTotal,
      completionRatio: EMBEDDED_DATA.nodes.length === 0 
        ? 0 
        : Math.round((progress.seenNodes.length / EMBEDDED_DATA.nodes.length) * 100)
    },
    recentRuns: runs.slice(-5).reverse()
  };
}

/**
 * POST /hangar/pilots/:pilotId/seen
 */
export async function markNodeSeen(pilotId, nodeSlug) {
  const data = getStoredData();
  let item = data.progress.find((p) => p.pilotId === pilotId);
  
  if (!item) {
    item = createEmptyProgress(pilotId);
    data.progress.push(item);
  }
  
  if (!item.seenNodes.includes(nodeSlug)) {
    item.seenNodes.push(nodeSlug);
  }
  
  saveStoredData(STORAGE_KEYS.PROGRESS, data.progress);
  return item;
}

/**
 * POST /hangar/pilots/:pilotId/stars
 */
export async function toggleStarredNode(pilotId, nodeSlug) {
  const data = getStoredData();
  let item = data.progress.find((p) => p.pilotId === pilotId);
  
  if (!item) {
    item = createEmptyProgress(pilotId);
    data.progress.push(item);
  }
  
  const exists = item.starredNodes.includes(nodeSlug);
  item.starredNodes = exists
    ? item.starredNodes.filter((slug) => slug !== nodeSlug)
    : [...item.starredNodes, nodeSlug];
  
  saveStoredData(STORAGE_KEYS.PROGRESS, data.progress);
  
  return {
    starred: !exists,
    starredNodes: item.starredNodes
  };
}

/**
 * GET /api/spectrum-rg/timeline
 */
export async function getSpectrumRgTimeline() {
  return SPECTRUM_RG_TIMELINE;
}

// ============================================================================

/**
 * Ensure a pilot progress entry exists
 */
function ensureProgress(pilotId) {
  const data = getStoredData();
  let item = data.progress.find((p) => p.pilotId === pilotId);
  
  if (!item) {
    item = createEmptyProgress(pilotId);
    data.progress.push(item);
    saveStoredData(STORAGE_KEYS.PROGRESS, data.progress);
  }
  
  return item;
}

/**
 * Create an empty progress record
 */
function createEmptyProgress(pilotId) {
  return {
    pilotId,
    seenNodes: [],
    clearedDecks: [],
    starredNodes: [],
    pulseTotal: 0,
    lastTraceKey: null
  };
}

/**
 * Record a deck completion
 */
function recordDeckResult(pilotId, deckKey, scorePercent, pulseReward) {
  const data = getStoredData();
  let item = data.progress.find((p) => p.pilotId === pilotId);
  
  if (!item) {
    item = createEmptyProgress(pilotId);
    data.progress.push(item);
  }
  
  if (!item.clearedDecks.includes(deckKey)) {
    item.clearedDecks.push(deckKey);
  }
  
  item.pulseTotal += pulseReward;
  
  saveStoredData(STORAGE_KEYS.PROGRESS, data.progress);
  
  return {
    scorePercent,
    pulseTotal: item.pulseTotal,
    clearedDecks: item.clearedDecks
  };
}

/**
 * Generate a simple UUID v4
 */
function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Initialize storage on module load
 */
initializeStorage();
