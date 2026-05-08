/* ========================================
   News Panel Component
   Space news with search & sort
   ======================================== */

import { useState, useMemo } from 'react';
import { useStore } from '../store/store';
import { searchArticles, sortArticles } from '../pipelines/newsPipeline';

function formatTimeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffHrs / 24);

  if (diffHrs < 1) return 'Just now';
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function NewsPanel() {
  const { state } = useStore();
  const { articles, lastFetched, fromCache, loading, error } = state.news;
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const filteredArticles = useMemo(() => {
    const searched = searchArticles(articles, searchQuery);
    return sortArticles(searched, sortBy);
  }, [articles, searchQuery, sortBy]);

  return (
    <div className="panel" id="news-panel">
      <div className="panel-header">
        <span className="panel-title">
          <span className="icon">📰</span> Space News
        </span>
        <span className={`panel-badge ${fromCache ? 'cached' : 'live'}`}>
          {fromCache ? 'CACHED' : 'FRESH'}
        </span>
      </div>

      <div className="news-search">
        <input
          id="news-search-input"
          type="text"
          placeholder="Search articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="panel-body">
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <span style={{ fontSize: '0.75rem' }}>Loading news...</span>
          </div>
        )}

        {error && (
          <div className="empty-state" style={{ color: 'var(--accent-danger)' }}>
            ⚠️ Failed to load news
          </div>
        )}

        {!loading && !error && filteredArticles.length === 0 && (
          <div className="empty-state">
            {searchQuery ? 'No articles match your search' : 'No articles available'}
          </div>
        )}

        <div className="news-list">
          {filteredArticles.map((article) => (
            <a
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-item"
              style={{ textDecoration: 'none' }}
            >
              <div className="news-item-title">{article.title}</div>
              <div className="news-item-meta">
                <span className="news-item-source">{article.source}</span>
                <span>•</span>
                <span className="news-item-date">
                  {formatTimeAgo(article.publishedAt)}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
