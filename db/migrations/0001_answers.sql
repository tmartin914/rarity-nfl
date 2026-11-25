-- One row per daily question a player finishes. `player` is a random ID kept in localStorage; no accounts.
CREATE TABLE answers (
  player TEXT NOT NULL,
  day INTEGER NOT NULL,
  idx INTEGER NOT NULL,
  question_id TEXT NOT NULL,
  answer TEXT,
  score INTEGER NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('answered', 'gave_up', 'timed_out')),
  misses TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (player, day, idx)
);

CREATE INDEX answers_day ON answers (day);
CREATE INDEX answers_question ON answers (question_id, answer);
