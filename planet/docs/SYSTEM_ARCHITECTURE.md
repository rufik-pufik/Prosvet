# Новая архитектура Atlas Sfera

## Почему стек не менялся

Текущий стек `HTML + CSS + JavaScript + Three.js + Node.js` уже закрывает ключевые требования:

- хорошая визуализация;
- мобильный-first UX;
- WebGL без тяжелого фреймворка;
- понятный деплой;
- возможность развивать backend и data flow без миграции на React.

Переход на новый крупный стек здесь не дал бы пропорциональной пользы, а только увеличил бы риск и объем работ.

## Новая предметная модель

Проект перестроен вокруг собственных сущностей:

- `pilot` — профиль пользователя
- `voyage` — активная пользовательская сессия/маршрут
- `node` — контентный узел атласа
- `trace` — след миссии или объекта
- `deck` — набор вопросов для испытания
- `run` — одна попытка прохождения испытания
- `trailProgress` — накопленный прогресс по атласу

## Persistent и runtime-данные

### Persistent

Лежат в `backend/persistent`:

- `pilots.json`
- `voyages.json`
- `trail-progress.json`
- `academy-runs.json`

Это реальные данные, которые меняются во время использования.

### Runtime

Лежат в `backend/runtime`:

- `atlas-nodes.json`
- `trace-seeds.json`
- `challenge-decks.json`
- `source-catalog.json`

Это каталоги и подготовленные данные, которые редко меняются и не требуют реляционной БД.

## API

### Core

- `GET /core/boot`

Возвращает boot payload приложения и demo pilot.

### Dev-режим

Сейчас проект использует прозрачный demo pilot `pilot-aurora`, который приходит из `boot payload`.  
Это отделено от production-auth логики: frontend не генерирует “псевдопользователя” сам, а получает идентификатор из backend.

### Registry

- `GET /registry/nodes`
- `GET /registry/nodes/:slug`
- `GET /registry/nodes/:slug/trace`
- `GET /registry/sources`

Это backend-слой для каталога узлов, следов и источников.

### Academy

- `GET /academy/decks/:deckKey`
- `POST /academy/attempts`

Backend отдает вопросы без ответов и сам считает результат попытки.

### Hangar

- `GET /hangar/pilots/:pilotId`
- `POST /hangar/pilots/:pilotId/seen`
- `POST /hangar/pilots/:pilotId/stars`

Backend хранит и отдает persistent-профиль, а также фиксирует активность.

## Data flow

### Откуда берутся данные

- узлы атласа: `backend/runtime/atlas-nodes.json`
- след миссии: `backend/runtime/trace-seeds.json` + внешний источник для `СПЕКТР-РГ`
- вопросы испытания: `backend/runtime/challenge-decks.json`
- профиль и прогресс: `backend/persistent/*.json`
- источники: `backend/runtime/source-catalog.json`

### Где данные нормализуются

- внешний след `СПЕКТР-РГ` нормализуется на сервере в `backend/server.js`
- результат испытания считается в `backend/services/academy-service.js`
- агрегаты профиля считаются в `backend/services/hangar-service.js`

### Где кешируются

- live-след `СПЕКТР-РГ` кешируется в памяти сервера

### Что хранится постоянно

- пилот;
- маршрут;
- прогресс;
- результаты испытаний;
- накопленные импульсы;
- отмеченные звезды.

### Что вычисляется на лету

- completion ratio;
- score percent;
- pulse reward;
- recent runs;
- live trace payload после внешней нормализации.

## Связь frontend, backend и Three.js

- frontend рендерит экраны и продуктовую логику;
- backend отдает каталоги, профиль, прогресс, следы и результаты;
- Three.js отвечает за визуальный слой планеты/Луны и сохраняет wow-эффект продукта;
- data flow не завязан на 3D напрямую, поэтому продукт можно масштабировать контентно и функционально.

## Почему это остается оригинальным

- собственные route names;
- собственные сущности;
- собственный flow `архив -> карта -> досье -> след -> рубеж -> ангар`;
- собственная модель прогресса через `pulseTotal`, `clearedDecks`, `seenNodes`;
- backend не копирует шаблонный `users/quizzes/scores`, а строится вокруг предметной космической модели проекта.
