function buildSegments(transcript, indicators) {
  if (!transcript) {
    return [];
  }

  const sortedIndicators = [...indicators].sort((a, b) => a.start - b.start);
  const segments = [];
  let cursor = 0;

  sortedIndicators.forEach((indicator, index) => {
    const start = Math.max(cursor, indicator.start);
    const end = Math.max(start, indicator.end);

    if (start > cursor) {
      segments.push({
        key: `plain-${cursor}`,
        text: transcript.slice(cursor, start),
        highlight: false,
      });
    }

    if (end > start) {
      segments.push({
        key: `alert-${index}-${start}`,
        text: transcript.slice(start, end),
        highlight: true,
        indicator,
      });
      cursor = end;
    }
  });

  if (cursor < transcript.length) {
    segments.push({
      key: `plain-tail-${cursor}`,
      text: transcript.slice(cursor),
      highlight: false,
    });
  }

  return segments;
}

export function TranscriptPanel({ transcript, indicators = [] }) {
  const segments = buildSegments(transcript, indicators);

  return (
    <div className="glass-panel p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="section-title">Live Transcript</p>
          <p className="mt-2 text-sm text-ink/65">Suspicious words and phrases are highlighted in amber.</p>
        </div>
        <span className="badge-chip">{indicators.length} indicator(s)</span>
      </div>

      <div className="min-h-[220px] rounded-3xl border border-ink/10 bg-white px-5 py-4 text-[15px] leading-7 text-ink/85">
        {segments.length ? (
          segments.map((segment) =>
            segment.highlight ? (
              <mark
                key={segment.key}
                className="rounded-md bg-amber-200/80 px-1.5 py-0.5 font-semibold text-ink"
                title={segment.indicator.description}
              >
                {segment.text}
              </mark>
            ) : (
              <span key={segment.key}>{segment.text}</span>
            ),
          )
        ) : (
          <p className="text-ink/45">
            Transcript will appear here once a microphone stream, uploaded file, or demo scenario is processed.
          </p>
        )}
      </div>
    </div>
  );
}

