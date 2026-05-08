/* ========================================
   News Pipeline (cached system)
   - Fetches space news from Spaceflight News API
   - 15-minute TTL cache via localStorage
   - Client-side search & sort
   ======================================== */

const NEWS_API = 'https://saurav.tech/NewsAPI/top-headlines/category/science/us.json';
const CACHE_KEY = 'iss_dashboard_news_cache_v2';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in ms

/**
 * Get cached news from localStorage
 */
function getCachedNews() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cached = JSON.parse(raw);
    const age = Date.now() - cached.lastFetched;

    if (age > CACHE_TTL) return null; // Expired
    return cached;
  } catch {
    return null;
  }
}

/**
 * Store news in localStorage cache
 */
function setCachedNews(articles) {
  const payload = {
    articles,
    lastFetched: Date.now(),
  };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage full — ignore
  }
  return payload;
}

/**
 * Fetch space news articles
 * Uses cache with 15min TTL
 */
export async function fetchNews() {
  // Check cache first
  const cached = getCachedNews();
  if (cached) {
    return {
      articles: cached.articles,
      lastFetched: cached.lastFetched,
      fromCache: true,
    };
  }

  // Fetch fresh data
  const response = await fetch(NEWS_API);
  if (!response.ok) throw new Error(`News API error: ${response.status}`);

  const data = await response.json();

  // Extract up to 10 articles from NewsAPI format
  const articles = (data.articles || []).slice(0, 10).map((article, index) => ({
    id: String(index) + article.publishedAt,
    title: article.title,
    summary: article.description || article.content || '',
    url: article.url,
    imageUrl: article.urlToImage,
    source: article.source?.name || 'Science News',
    publishedAt: article.publishedAt,
  }));

  const stored = setCachedNews(articles);

  return {
    articles: stored.articles,
    lastFetched: stored.lastFetched,
    fromCache: false,
  };
}

/**
 * Client-side search filter
 */
export function searchArticles(articles, query) {
  if (!query || !query.trim()) return articles;

  const q = query.toLowerCase().trim();
  return articles.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.source.toLowerCase().includes(q)
  );
}

/**
 * Client-side sort
 */
export function sortArticles(articles, sortBy = 'newest') {
  const sorted = [...articles];
  switch (sortBy) {
    case 'oldest':
      sorted.sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));
      break;
    case 'newest':
    default:
      sorted.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
      break;
  }
  return sorted;
}
