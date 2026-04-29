const path = require("path");
const crypto = require("crypto");
const { readJson, writeJson } = require("../lib/json-store");
const { recordDeckResult } = require("./hangar-service");

const runtimeDir = path.join(__dirname, "..", "runtime");
const persistentDir = path.join(__dirname, "..", "persistent");

function getDeckByKey(deckKey) {
  const store = readJson(path.join(runtimeDir, "challenge-decks.json"), { decks: [] });
  return store.decks.find((deck) => deck.key === deckKey) ?? null;
}

function getDeckForClient(deckKey) {
  const deck = getDeckByKey(deckKey);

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

function gradeAttempt({ pilotId, deckKey, answers }) {
  const deck = getDeckByKey(deckKey);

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
  const runStore = readJson(path.join(persistentDir, "academy-runs.json"), { runs: [] });
  const run = {
    id: crypto.randomUUID(),
    pilotId,
    deckKey,
    deckTitle: deck.title,
    scorePercent,
    pulseReward,
    correctCount,
    totalQuestions: deck.questions.length,
    createdAt: new Date().toISOString()
  };

  runStore.runs.push(run);
  writeJson(path.join(persistentDir, "academy-runs.json"), runStore);

  const progressSnapshot = recordDeckResult(pilotId, deckKey, scorePercent, pulseReward);

  return {
    run,
    progressSnapshot,
    breakdown
  };
}

module.exports = {
  getDeckForClient,
  gradeAttempt
};
