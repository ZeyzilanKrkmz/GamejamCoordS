"use client";

import { SubmissionPanel } from "./SubmissionPanel";
import { finalizeVersion, requestPreviewUrl, uploadVersion } from "./actions";
import type { SubmissionOverview } from "./types";

/** Sunucu eylemlerine bağlı panel. File → FormData dönüşümü istemcide yapılır. */
export function SubmissionPanelConnected({ overview }: { overview: SubmissionOverview }) {
  return (
    <SubmissionPanel overview={overview}
      onUpload={(file) => { const fd = new FormData(); fd.set("file", file); return uploadVersion(fd); }}
      onFinalize={finalizeVersion} onPreview={requestPreviewUrl} />
  );
}
