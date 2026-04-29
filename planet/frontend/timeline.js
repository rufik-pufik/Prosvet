import { apiJson, getDemoPilotId } from "./core-client.js";
import { enhanceTransitionLinks, runPageEnterTransition } from "./transition.js";

const timelineTitle = document.getElementById("timeline-title");
const timelineYear = document.getElementById("timeline-year");
const timelineList = document.getElementById("timeline-list");
const timelineTabs = document.getElementById("timeline-tabs");
const timelineSourceLinks = document.getElementById("timeline-source-links");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}

function createEventKey(event) {
  return [event?.id, event?.dateIso, event?.title, event?.location]
    .map((part) => String(part ?? "").trim().toLowerCase())
    .join("|");
}

function dedupeEvents(events) {
  const seen = new Set();

  return (Array.isArray(events) ? events : []).filter((event) => {
    const key = createEventKey(event);

    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function renderTabs(tabs) {
  if (!timelineTabs || !Array.isArray(tabs)) {
    return;
  }

  timelineTabs.innerHTML = tabs
    .map((tab) => {
      const stateClass = tab.active ? "timeline-tab is-active" : "timeline-tab";
      const disabledAttr = tab.active ? "" : " disabled";
      return `<button class="${stateClass}" type="button"${disabledAttr}>${escapeHtml(tab.label)}</button>`;
    })
    .join("");
}

function renderSources(sources) {
  if (!timelineSourceLinks) {
    return;
  }

  if (!Array.isArray(sources) || sources.length === 0) {
    timelineSourceLinks.innerHTML =
      '<span class="timeline-source-fallback">Источники временно недоступны</span>';
    return;
  }

  timelineSourceLinks.innerHTML = sources
    .map((source) => {
      const label = escapeHtml(source.name ?? "Источник");
      const url = escapeHtml(source.url ?? "#");
      return `<a class="timeline-source-link" href="${url}" target="_blank" rel="noreferrer">${label}</a>`;
    })
    .join("");
}

function renderEvents(events) {
  const uniqueEvents = dedupeEvents(events);

  if (!timelineList) {
    return;
  }

  if (uniqueEvents.length === 0) {
    timelineList.innerHTML = `
      <article class="timeline-item">
        <div class="timeline-date">
          <strong>Нет</strong>
          <span>данных</span>
        </div>
        <div class="timeline-card">
          <p class="timeline-card-location">Источники недоступны</p>
          <h2 class="timeline-card-title">Не удалось загрузить хронологию</h2>
          <p class="timeline-card-description">Попробуйте обновить страницу позже.</p>
        </div>
      </article>
    `;
    return;
  }

  timelineList.innerHTML = uniqueEvents
    .map(
      (event) => `
        <article class="timeline-item">
          <div class="timeline-date">
            <strong>${escapeHtml(event.day)} ${escapeHtml(event.month)}</strong>
            <span>${escapeHtml(event.year)}</span>
          </div>
          <div class="timeline-card">
            <p class="timeline-card-location">${escapeHtml(event.location)}</p>
            <h2 class="timeline-card-title">${escapeHtml(event.title)}</h2>
            <p class="timeline-card-description">${escapeHtml(event.description)}</p>
            ${
              event.sourceUrl
                ? `<a class="timeline-source-link" href="${escapeHtml(
                    event.sourceUrl
                  )}" target="_blank" rel="noreferrer">Открыть статью</a>`
                : ""
            }
          </div>
        </article>
      `
    )
    .join("");
}

async function markNodeSeen() {
  try {
    const pilotId = await getDemoPilotId();
    await apiJson(`/hangar/pilots/${pilotId}/seen`, {
      method: "POST",
      body: { nodeSlug: "spektr-rg" }
    });
  } catch {}
}

async function loadTimelinePayload() {
  const apiUrl = new URL("../api/spectrum-rg/timeline", window.location.href).toString();

  try {
    return await apiJson(apiUrl);
  } catch {
    return apiJson("./data/spectrum-rg-timeline-live.json");
  }
}

async function loadTimeline() {
  try {
    const timeline = await loadTimelinePayload();

    document.title = `Хронология ${timeline.mission.name}`;
    if (timelineTitle) {
      timelineTitle.textContent = timeline.mission.name;
    }
    if (timelineYear) {
      timelineYear.textContent = timeline.mission.year;
    }

    renderTabs(timeline.tabs);
    renderSources(timeline.sources);
    renderEvents(timeline.events);
    await markNodeSeen();
  } catch {
    renderSources([]);
    renderEvents([]);
  }
}

runPageEnterTransition();
enhanceTransitionLinks();
loadTimeline();
