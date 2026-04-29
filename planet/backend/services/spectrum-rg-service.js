const { TextDecoder } = require("util");

const REQUEST_TIMEOUT_MS = 7000;
const CACHE_TTL_MS = 1000 * 60 * 20;
const FALLBACK_TTL_MS = 1000 * 60 * 3;
const USER_AGENT = "atlas-sfera/1.0";

const FEED_SOURCES = [
  {
    id: "iki-current",
    kind: "iki-feed",
    sourceName: "ИКИ РАН",
    url: "http://www.iki.rssi.ru/events.htm"
  },
  {
    id: "iki-archive-2019",
    kind: "iki-feed",
    sourceName: "ИКИ РАН",
    url: "http://www.iki.rssi.ru/events/events_19.htm"
  },
  {
    id: "ras-latest",
    kind: "article",
    sourceName: "Российская академия наук",
    url: "https://new.ras.ru/press-center/observatoriya-spektr-rg-zavershila-klyuchevuyu-programmu-nablyudeniy/"
  }
];

const TIMELINE_RULES = [
  {
    id: "launch",
    title: "Запуск «Спектр-РГ»",
    location: "Байконур, Казахстан",
    itemMatchers: [/запуск/u, /байконур/u],
    sentenceMatchers: [/запущен|запущена/u, /байконур/u],
    datePatterns: [/\b13\s+июля\s+2019\b/ui]
  },
  {
    id: "first-light",
    title: "Первый свет ART-XC",
    location: "Околоземное пространство",
    itemMatchers: [/первый свет/u, /art-xc/ui],
    sentenceMatchers: [/первый свет/u, /art-xc/ui],
    datePatterns: [/\b30\s+июля\s+2019\b/ui, /\b30\.07\.2019\b/u]
  },
  {
    id: "l2-orbit",
    title: "Выход на рабочую орбиту",
    location: "Точка Лагранжа L2",
    itemMatchers: [/рабоч[а-я]+\s+орбит/u, /\bL\s*2\b/ui],
    sentenceMatchers: [/рабоч[а-я]+\s+орбит/u, /\bL\s*2\b/ui],
    datePatterns: [/\b22\s+октября\s+2019\b/ui]
  },
  {
    id: "sky-survey",
    title: "Старт обзора всего неба",
    location: "Рентгеновский обзор неба",
    itemMatchers: [/обзор всего неба/u, /сканирован/u],
    sentenceMatchers: [/обзор всего неба/u, /8\s+декабря\s+2019/u],
    datePatterns: [/\b8\s+декабря\s+2019\b/ui]
  },
  {
    id: "l2-loop",
    title: "Облёт точки Лагранжа",
    location: "Орбита вокруг L2",
    itemMatchers: [/177\s+дн/u, /лагранж/u],
    sentenceMatchers: [/177\s+дн/u, /\bL\s*2\b/ui],
    datePatterns: [/\b16\s+апреля\s+2020\b/ui, /\b16\.04\.2020\b/u]
  },
  {
    id: "full-sky",
    title: "Первый обзор всего неба",
    location: "Орбита вокруг L2",
    itemMatchers: [/осмотрел[аио]?\s+все\s+неб/u, /перв(ый|ого)\s+обзор/u],
    sentenceMatchers: [/осмотрел[аио]?\s+все\s+неб/u, /перв(ый|ого)\s+обзор/u],
    datePatterns: [/\b10\s+июня\s+2020\b/ui, /\b10\.06\.2020\b/u]
  },
  {
    id: "science-program",
    title: "Ключевая программа завершена",
    location: "Научная программа",
    itemMatchers: [/ключевую\s+программ/u, /восемь\s+полн/u],
    sentenceMatchers: [/восемь\s+полн/u, /скан/u],
    datePatterns: [/\b28\s+декабря\s+2025\b/ui, /\b13\s+января\s+2026\b/ui]
  }
];

const TIMELINE_TABS = [
  { id: "mission", label: "Миссия", active: true },
  { id: "people", label: "Люди", active: false },
  { id: "science", label: "Наука", active: false },
  { id: "creation", label: "Создание", active: false }
];

const cache = {
  expiresAt: 0,
  payload: null
};

const ENTITY_MAP = {
  amp: "&",
  quot: '"',
  apos: "'",
  nbsp: " ",
  laquo: "«",
  raquo: "»",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  copy: "©"
};

const RU_MONTHS = {
  января: 1,
  февраля: 2,
  марта: 3,
  апреля: 4,
  мая: 5,
  июня: 6,
  июля: 7,
  августа: 8,
  сентября: 9,
  октября: 10,
  ноября: 11,
  декабря: 12
};

const MONTH_LABELS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря"
];

function normalizeText(value) {
  return String(value ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtmlEntities(value) {
  return String(value ?? "")
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(Number.parseInt(dec, 10));
      } catch {
        return "";
      }
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try {
        return String.fromCodePoint(Number.parseInt(hex, 16));
      } catch {
        return "";
      }
    })
    .replace(/&([a-z]+);/gi, (match, entity) => ENTITY_MAP[entity.toLowerCase()] ?? match);
}

function stripTags(value) {
  return normalizeText(
    decodeHtmlEntities(
      String(value ?? "")
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<\/p>/gi, " ")
        .replace(/<[^>]*>/g, " ")
    )
  );
}

function normalizeCharsetName(charset) {
  const normalized = String(charset ?? "").trim().toLowerCase();

  if (!normalized) {
    return "utf-8";
  }

  if (normalized === "utf8") {
    return "utf-8";
  }

  if (normalized === "cp1251") {
    return "windows-1251";
  }

  return normalized;
}

function detectCharsetFromHeaders(contentType) {
  const match = String(contentType ?? "").match(/charset=([^;]+)/i);
  return normalizeCharsetName(match?.[1]);
}

function detectCharsetFromMarkup(buffer) {
  const sample = buffer.toString("ascii", 0, Math.min(buffer.length, 4096));
  const metaCharsetMatch = sample.match(/<meta[^>]+charset=["']?\s*([a-z0-9_-]+)/i);

  if (metaCharsetMatch) {
    return normalizeCharsetName(metaCharsetMatch[1]);
  }

  const contentTypeMatch = sample.match(
    /<meta[^>]+content=["'][^"']*charset=([a-z0-9_-]+)[^"']*["']/i
  );

  if (contentTypeMatch) {
    return normalizeCharsetName(contentTypeMatch[1]);
  }

  return null;
}

function decodeResponseBody(buffer, contentType) {
  const detectedCharset = detectCharsetFromMarkup(buffer) || detectCharsetFromHeaders(contentType);
  const charsetsToTry = Array.from(new Set([detectedCharset, "utf-8", "windows-1251"].filter(Boolean)));

  for (const charset of charsetsToTry) {
    try {
      return new TextDecoder(charset).decode(buffer);
    } catch {}
  }

  return buffer.toString("utf8");
}

function absoluteUrl(url, baseUrl) {
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return baseUrl;
  }
}

function trimToLength(text, maxLength) {
  const normalized = cleanPresentationText(text);

  if (normalized.length <= maxLength) {
    return normalized;
  }

  const sliced = normalized.slice(0, maxLength + 1);
  const wordBoundary = sliced.lastIndexOf(" ");
  const safeIndex = wordBoundary >= Math.floor(maxLength * 0.65) ? wordBoundary : maxLength;

  return `${sliced.slice(0, safeIndex).trim().replace(/[,:;.!?]+$/u, "")}…`;
}

function splitIntoSentences(text) {
  return cleanPresentationText(text)
    .split(/(?<=[.!?])\s+/u)
    .map(normalizeText)
    .filter(Boolean);
}

function cleanPresentationText(text) {
  return normalizeText(text)
    .replace(/«\s+/g, "«")
    .replace(/\s+»/g, "»")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\bL\s+2\b/giu, "L2")
    .replace(/\s+([,.;:!?])/g, "$1");
}

function formatDateParts(dateIso) {
  const date = new Date(`${dateIso}T00:00:00Z`);

  return {
    day: String(date.getUTCDate()),
    month: MONTH_LABELS[date.getUTCMonth()],
    year: String(date.getUTCFullYear())
  };
}

function normalizeRuDate(dateString) {
  const normalized = normalizeText(dateString);
  const dotMatch = normalized.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);

  if (dotMatch) {
    const [, day, month, year] = dotMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  const wordsMatch = normalized.match(/^(\d{1,2})\s+([а-яё]+)\s+(\d{4})$/iu);

  if (!wordsMatch) {
    return null;
  }

  const [, day, monthName, year] = wordsMatch;
  const month = RU_MONTHS[monthName.toLowerCase()];

  if (!month) {
    return null;
  }

  return `${year}-${String(month).padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function extractTextBlocks(html) {
  const sanitized = String(html ?? "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const matches = [
    ...sanitized.matchAll(/<(p|li|blockquote|td|div|em|strong)[^>]*>([\s\S]*?)<\/\1>/gi)
  ].map((match) => stripTags(match[2]));

  return Array.from(new Set(matches.filter((text) => text.length >= 24)));
}

async function fetchSourceHtml(source) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(source.url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.5"
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Source responded with ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return {
      html: decodeResponseBody(buffer, response.headers.get("content-type")),
      finalUrl: response.url || source.url
    };
  } finally {
    clearTimeout(timeout);
  }
}

function parseIkiFeedItems(html, source) {
  const segments = String(html ?? "").split(/<hr\b[^>]*>/i);
  const items = [];

  for (const segment of segments) {
    if (!/Дата:/i.test(segment) || !/Название:/i.test(segment)) {
      continue;
    }

    const metaMatch = segment.match(
      /<table[^>]*(?:class=["'][^"']*meta[^"']*["']|bgcolor=["']?#?f9f8fd["']?)[^>]*>([\s\S]*?)<\/table>([\s\S]*)/i
    );

    if (!metaMatch) {
      continue;
    }

    const metaHtml = metaMatch[1];
    const bodyHtml = metaMatch[2];
    const publishedAt = normalizeRuDate(stripTags(metaHtml.match(/Дата:<\/i><\/td><td><b>([^<]+)<\/b>/i)?.[1]));
    const title = stripTags(metaHtml.match(/Название:<\/i><\/td><td><b>([\s\S]*?)<\/b>/i)?.[1]);
    const rubric = stripTags(metaHtml.match(/Рубрика:<\/i><\/td><td>([\s\S]*?)<\/td>/i)?.[1]);

    if (!publishedAt || !title) {
      continue;
    }

    const detailHref = bodyHtml.match(/<a[^>]+href=["']([^"']+)["'][^>]*>\s*Подробнее/i)?.[1];
    const bodyText = stripTags(bodyHtml);
    const textBlocks = extractTextBlocks(bodyHtml);

    items.push({
      sourceName: source.sourceName,
      sourceUrl: source.url,
      articleUrl: detailHref ? absoluteUrl(detailHref, source.url) : source.url,
      sourceArticleTitle: title,
      publishedAt,
      rubric,
      textBlocks,
      bodyText: normalizeText(bodyText)
    });
  }

  return items;
}

function parseStandaloneArticle(html, source) {
  const title =
    stripTags(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]) ||
    stripTags(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
  const bodyBlocks = extractTextBlocks(html);
  const bodyText = normalizeText(bodyBlocks.join(" "));
  const publishedAt =
    normalizeRuDate(
      stripTags(
        html.match(/(\d{1,2}\s+[а-яё]+\s+\d{4})\s+\d{1,2}:\d{2}/iu)?.[1] ??
          html.match(/(\d{1,2}\s+[а-яё]+\s+\d{4})/iu)?.[1]
      )
    ) || null;

  return [
    {
      sourceName: source.sourceName,
      sourceUrl: source.url,
      articleUrl: source.url,
      sourceArticleTitle: title,
      publishedAt,
      rubric: "Пресс-центр",
      textBlocks: bodyBlocks,
      bodyText
    }
  ];
}

async function loadFeedItems() {
  const results = await Promise.allSettled(
    FEED_SOURCES.map(async (source) => {
      const { html, finalUrl } = await fetchSourceHtml(source);
      const normalizedSource = {
        ...source,
        url: finalUrl
      };

      return source.kind === "iki-feed"
        ? parseIkiFeedItems(html, normalizedSource)
        : parseStandaloneArticle(html, normalizedSource);
    })
  );

  const items = [];
  const errors = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      items.push(...result.value);
      return;
    }

    errors.push(`${FEED_SOURCES[index].sourceName}: ${result.reason?.message ?? "Unknown fetch error"}`);
  });

  return { items, errors };
}

function itemText(item) {
  return normalizeText(
    [item.sourceArticleTitle, item.rubric, item.bodyText].filter(Boolean).join(" ")
  );
}

function matchesAll(text, patterns) {
  return (patterns ?? []).every((pattern) => pattern.test(text));
}

function scoreItemForRule(item, rule) {
  const haystack = itemText(item);
  let score = 0;

  if (matchesAll(haystack, rule.itemMatchers)) {
    score += 10;
  }

  const matchedSentences = splitIntoSentences(item.bodyText).filter((sentence) =>
    matchesAll(sentence, rule.sentenceMatchers)
  );

  if (matchedSentences.length > 0) {
    score += 8;
  }

  for (const pattern of rule.datePatterns ?? []) {
    if (pattern.test(haystack)) {
      score += 5;
    }
  }

  return score;
}

function pickBestItem(items, rule) {
  const candidates = items
    .map((item) => ({
      item,
      score: scoreItemForRule(item, rule)
    }))
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => right.score - left.score || left.item.publishedAt.localeCompare(right.item.publishedAt));

  return candidates[0]?.item ?? null;
}

function extractDateFromText(text, rule) {
  const haystack = normalizeText(text);

  for (const pattern of rule.datePatterns ?? []) {
    const match = haystack.match(pattern);

    if (match) {
      return normalizeRuDate(match[0]);
    }
  }

  const genericWordDate = haystack.match(/\b\d{1,2}\s+[а-яё]+\s+\d{4}\b/iu);

  if (genericWordDate) {
    return normalizeRuDate(genericWordDate[0]);
  }

  const genericDotDate = haystack.match(/\b\d{1,2}\.\d{1,2}\.\d{4}\b/u);

  if (genericDotDate) {
    return normalizeRuDate(genericDotDate[0]);
  }

  return null;
}

function pickSentence(item, rule) {
  const sentences = splitIntoSentences(item.bodyText);

  return (
    sentences.find((sentence) => matchesAll(sentence, rule.sentenceMatchers) && sentence.length >= 36) ??
    item.textBlocks.find((block) => matchesAll(block, rule.sentenceMatchers) && block.length >= 36) ??
    sentences.find((sentence) => sentence.length >= 36) ??
    item.textBlocks.find((block) => block.length >= 36) ??
    item.bodyText
  );
}

function buildCompactDescription(item, rule) {
  const sentence = pickSentence(item, rule);
  return trimToLength(sentence, 132);
}

function buildEventFromItem(item, rule) {
  const combinedText = `${item.bodyText} ${item.sourceArticleTitle}`;
  const dateIso = extractDateFromText(combinedText, rule) || item.publishedAt;

  if (!dateIso) {
    return null;
  }

  const date = formatDateParts(dateIso);

  return {
    id: rule.id,
    dateIso,
    day: date.day,
    month: date.month,
    year: date.year,
    title: rule.title,
    location: rule.location,
    description: buildCompactDescription(item, rule),
    sourceName: item.sourceName,
    sourceUrl: item.articleUrl,
    sourceArticleTitle: item.sourceArticleTitle,
    sourceExcerpt: trimToLength(item.bodyText, 220),
    sourceStatus: "live",
    error: null
  };
}

function buildFallbackTimeline(errorMessage) {
  return {
    mission: {
      id: "spektr-rg",
      name: "СПЕКТР-РГ",
      year: "2019-н.в.",
      sourceName: "Внешние новостные ленты",
      sourceUrl: FEED_SOURCES[0].url,
      fetchMode: "fallback",
      summary: "События временно не удалось собрать из внешних новостных лент."
    },
    tabs: TIMELINE_TABS.map((tab) => ({ ...tab })),
    sources: FEED_SOURCES.map((source) => ({
      name: source.sourceName,
      url: source.url
    })),
    events: [],
    meta: {
      generatedAt: new Date().toISOString(),
      liveSources: 0,
      totalSources: 0
    },
    ...(errorMessage ? { errors: [errorMessage] } : {})
  };
}

function uniqueSources(events) {
  const seen = new Set();
  const sources = [];

  for (const event of events) {
    const key = `${event.sourceName}|${event.sourceUrl}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    sources.push({
      name: event.sourceName,
      url: event.sourceUrl
    });
  }

  return sources;
}

async function getSpectrumRgTimeline() {
  if (cache.payload && Date.now() < cache.expiresAt) {
    return cache.payload;
  }

  if (typeof fetch !== "function") {
    const payload = buildFallbackTimeline("Fetch is unavailable in this runtime");
    cache.payload = payload;
    cache.expiresAt = Date.now() + FALLBACK_TTL_MS;
    return payload;
  }

  const { items, errors } = await loadFeedItems();
  const relevantItems = items.filter((item) => /(спектр-?рг|art-xc|арт-?хс|eROSITA|еРОЗИТА|срг)/iu.test(itemText(item)));
  const events = TIMELINE_RULES.map((rule) => {
    const bestItem = pickBestItem(relevantItems, rule);
    return bestItem ? buildEventFromItem(bestItem, rule) : null;
  })
    .filter(Boolean)
    .sort((left, right) => left.dateIso.localeCompare(right.dateIso));

  if (events.length === 0) {
    const payload = buildFallbackTimeline(errors[0] ?? "No Spectrum-RG items found in the external feeds");
    cache.payload = payload;
    cache.expiresAt = Date.now() + FALLBACK_TTL_MS;
    return payload;
  }

  const payload = {
    mission: {
      id: "spektr-rg",
      name: "СПЕКТР-РГ",
      year: `${events[0].year}-н.в.`,
      sourceName: "Внешние новостные ленты",
      sourceUrl: FEED_SOURCES[0].url,
      fetchMode: errors.length > 0 ? "feed-mixed" : "feed-live",
      summary: "Хронология собирается сервером на лету из внешних лент ИКИ РАН и РАН."
    },
    tabs: TIMELINE_TABS.map((tab) => ({ ...tab })),
    sources: uniqueSources(events),
    events,
    meta: {
      generatedAt: new Date().toISOString(),
      liveSources: events.length,
      totalSources: relevantItems.length
    },
    ...(errors.length > 0 ? { errors } : {})
  };

  cache.payload = payload;
  cache.expiresAt = Date.now() + (errors.length > 0 ? FALLBACK_TTL_MS : CACHE_TTL_MS);

  return payload;
}

async function getSpectrumRgTrace() {
  const timeline = await getSpectrumRgTimeline();

  return {
    title: "След миссии СПЕКТР-РГ",
    year: timeline.mission.year,
    sourceName: timeline.mission.sourceName,
    sourceUrl: timeline.mission.sourceUrl,
    mode: timeline.mission.fetchMode,
    summary: timeline.mission.summary,
    sources: timeline.sources,
    events: timeline.events,
    ...(timeline.errors ? { errors: timeline.errors } : {})
  };
}

module.exports = {
  getSpectrumRgTimeline,
  getSpectrumRgTrace
};
