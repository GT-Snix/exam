/* ========================================
   Context Builder
   Compiles ISS + News state into a
   structured JSON context for the AI
   ======================================== */

/**
 * Build context object from current state
 * This is the "AI agent" — context compiler, not autonomous
 */
export function buildContext(issStore, newsStore) {
  const context = {
    iss: {
      lat: issStore.current.lat,
      lng: issStore.current.lng,
      speed: issStore.current.speed,
      location: issStore.current.location,
      totalPositionsTracked: issStore.history.length,
      averageSpeed:
        issStore.speeds.length > 0
          ? Math.round(
              issStore.speeds.reduce((a, b) => a + b, 0) / issStore.speeds.length
            )
          : null,
      lastUpdate: issStore.current.timestamp
        ? new Date(issStore.current.timestamp).toISOString()
        : null,
    },
    news: newsStore.articles.slice(0, 5).map((a) => ({
      title: a.title,
      summary: a.summary?.substring(0, 150) || '',
      source: a.source,
      publishedAt: a.publishedAt,
    })),
    metadata: {
      dataTimestamp: new Date().toISOString(),
      issDataAvailable: issStore.current.lat !== null,
      newsCount: newsStore.articles.length,
    },
  };

  return context;
}

/**
 * Build the final prompt for Mistral
 */
export function buildPrompt(question, context) {
  return `<s>[INST] You are a restricted dashboard assistant for an ISS (International Space Station) tracking dashboard.

ONLY use the data below to answer. Do NOT use external knowledge. Do NOT guess. Keep answers short and factual.

If the answer is not present in the data, say "That data is not currently available in the dashboard."

=== DASHBOARD DATA ===
${JSON.stringify(context, null, 2)}
=== END DATA ===

User Question: ${question} [/INST]`;
}
