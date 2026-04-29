/**
 * Embedded data store for GitHub Pages
 * Contains all runtime and initial persistent data
 */

export const EMBEDDED_DATA = {
  nodes: [
    {
      "slug": "spektr-rg",
      "title": "СПЕКТР-РГ",
      "callSign": "Контур L2",
      "category": "рентгеновская обсерватория",
      "summary": "Российско-германская миссия для обзора Вселенной в рентгеновском диапазоне.",
      "orbitBand": "L2",
      "status": "активная научная фаза",
      "signalLevel": 92,
      "knowledgeTags": ["рентген", "обзор неба", "L2", "астрофизика"],
      "dossierPath": "./spectrum-rg.html",
      "traceKey": "trace-spektr-rg",
      "deckKey": "deck-l2-window",
      "sceneKey": "earth-orbit-watch"
    },
    {
      "slug": "arktika-m",
      "title": "Арктика-М",
      "callSign": "Полярный обзор",
      "category": "метеорологическая система",
      "summary": "Спутниковая система наблюдения Арктики и полярных регионов.",
      "orbitBand": "высокоэллиптическая орбита",
      "status": "наблюдение и мониторинг",
      "signalLevel": 71,
      "knowledgeTags": ["погода", "арктика", "наблюдение", "орбита"],
      "dossierPath": "./vault.html?focus=arktika-m",
      "traceKey": "trace-arktika-m",
      "deckKey": "deck-polar-watch",
      "sceneKey": "earth-polar-scan"
    },
    {
      "slug": "luna-25",
      "title": "Луна-25",
      "callSign": "Южный рубеж",
      "category": "автоматическая лунная станция",
      "summary": "Миссия к южнополярной области Луны и возвращение к лунным посадочным сценариям.",
      "orbitBand": "лунная траектория",
      "status": "исторический разбор",
      "signalLevel": 64,
      "knowledgeTags": ["Луна", "посадка", "навигация", "история"],
      "dossierPath": "./vault.html?focus=luna-25",
      "traceKey": "trace-luna-25",
      "deckKey": "deck-lunar-approach",
      "sceneKey": "moon-descent-line"
    }
  ],

  decks: [
    {
      "key": "deck-l2-window",
      "title": "Окно рентгеновщика",
      "nodeSlug": "spektr-rg",
      "brief": "Короткое испытание на понимание миссии, орбиты и научной роли СПЕКТР-РГ.",
      "rewardPulse": 120,
      "questions": [
        {
          "id": "q1",
          "prompt": "Для чего создавался СПЕКТР-РГ?",
          "answers": [
            "Для обзора Вселенной в рентгеновском диапазоне",
            "Для доставки грузов на орбиту",
            "Для исследования поверхности Марса"
          ],
          "correctIndex": 0,
          "explanation": "Основная задача миссии — рентгеновский обзор неба и поиск источников излучения."
        },
        {
          "id": "q2",
          "prompt": "Где работает обсерватория?",
          "answers": [
            "На геостационарной орбите",
            "Вблизи точки Лагранжа L2",
            "На поверхности Луны"
          ],
          "correctIndex": 1,
          "explanation": "Рабочая орбита миссии связана с точкой L2 системы Солнце-Земля."
        },
        {
          "id": "q3",
          "prompt": "Что особенно важно для такой орбиты?",
          "answers": [
            "Стабильные условия для длительных наблюдений",
            "Быстрый возврат аппарата на Землю",
            "Наличие плотной атмосферы"
          ],
          "correctIndex": 0,
          "explanation": "L2 удобна для продолжительных наблюдений и термостабильных условий."
        }
      ]
    }
  ],

  sources: [
    {
      "key": "lavochkin-trace",
      "name": "НПО Лавочкина",
      "kind": "официальная публикация о миссии",
      "url": "https://www.laspace.ru/ru/press/news/spektr-rg-vokrug-tochki-lagranzha-za-177-dney/",
      "usedFor": "нормализация следа миссии СПЕКТР-РГ"
    },
    {
      "key": "visible-earth",
      "name": "NASA Visible Earth",
      "kind": "визуальные данные и планетарные текстуры",
      "url": "https://visibleearth.nasa.gov/",
      "usedFor": "реалистичные текстуры Земли"
    },
    {
      "key": "launch-library",
      "name": "Launch Library 2",
      "kind": "открытый каталог запусков и миссий",
      "url": "https://thespacedevs.com/llapi",
      "usedFor": "следующий этап развития динамических запусков"
    }
  ],

  traces: {
    "trace-spektr-rg": {
      "title": "След миссии СПЕКТР-РГ",
      "year": "2019-н.в.",
      "sourceName": "НПО Лавочкина",
      "sourceUrl": "https://www.laspace.ru/ru/press/news/spektr-rg-vokrug-tochki-lagranzha-za-177-dney/",
      "events": [
        {
          "id": "launch",
          "day": "13",
          "month": "июля",
          "year": "2019",
          "title": "Запуск «Спектр-РГ»",
          "location": "Байконур, Казахстан",
          "description": "Ракета «Протон-М» вывела обсерваторию на траекторию перелета к точке L2."
        },
        {
          "id": "transfer",
          "day": "30",
          "month": "июля",
          "year": "2019",
          "title": "Проверка систем на перелете",
          "location": "Околоземное пространство",
          "description": "На переходной траектории начались проверочные наблюдения и подготовка научной аппаратуры."
        },
        {
          "id": "orbit",
          "day": "22",
          "month": "октября",
          "year": "2019",
          "title": "Выход на рабочую орбиту",
          "location": "Точка Лагранжа L2",
          "description": "Аппарат вышел на рабочую орбиту вокруг L2 системы Солнце-Земля."
        },
        {
          "id": "loop",
          "day": "16",
          "month": "апреля",
          "year": "2020",
          "title": "Первый виток вокруг L2",
          "location": "Дальняя орбита наблюдений",
          "description": "Обсерватория завершила первый виток вокруг L2 и успела осмотреть значительную часть небесной сферы."
        }
      ]
    },
    "trace-arktika-m": {
      "title": "След системы Арктика-М",
      "year": "2021-н.в.",
      "sourceName": "Роскосмос",
      "sourceUrl": "https://www.roscosmos.ru/",
      "events": [
        {
          "id": "launch",
          "day": "28",
          "month": "февраля",
          "year": "2021",
          "title": "Вывод на орбиту",
          "location": "Байконур",
          "description": "Спутник начал работу в интересах метеонаблюдения полярных регионов."
        }
      ]
    },
    "trace-luna-25": {
      "title": "След миссии Луна-25",
      "year": "2023",
      "sourceName": "Роскосмос",
      "sourceUrl": "https://www.roscosmos.ru/",
      "events": [
        {
          "id": "launch",
          "day": "11",
          "month": "августа",
          "year": "2023",
          "title": "Старт миссии",
          "location": "Восточный",
          "description": "Автоматическая станция отправилась к Луне для исследования южнополярной области."
        }
      ]
    }
  },

  initialPilots: [
    {
      "id": "pilot-aurora",
      "name": "Арина",
      "title": "Навигатор сигнала",
      "joinedAt": "2026-04-25T10:00:00.000Z",
      "activeVoyageId": "voyage-demo-1"
    }
  ],

  initialVoyages: [
    {
      "id": "voyage-demo-1",
      "pilotId": "pilot-aurora",
      "openedAt": "2026-04-25T10:00:00.000Z",
      "lastSeenAt": "2026-04-29T09:00:00.000Z",
      "status": "active"
    }
  ],

  initialProgress: [
    {
      "pilotId": "pilot-aurora",
      "seenNodes": ["spektr-rg"],
      "clearedDecks": [],
      "starredNodes": [],
      "pulseTotal": 40,
      "lastTraceKey": "trace-spektr-rg"
    }
  ]
};
