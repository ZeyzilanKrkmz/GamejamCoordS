"use client";

import { ScoringForm } from "./ScoringForm";
import { requestGamePreview, saveDraftScores, submitScores } from "./actions";
import type { ScoreSheet } from "./types";

export function ScoringFormConnected({ sheet }: { sheet: ScoreSheet }) {
  const id = sheet.assignmentId;
  return <ScoringForm sheet={sheet} onSaveDraft={(s, c) => saveDraftScores(id, s, c)} onSubmit={(s, c) => submitScores(id, s, c)} onPreview={() => requestGamePreview(id)} />;
}
