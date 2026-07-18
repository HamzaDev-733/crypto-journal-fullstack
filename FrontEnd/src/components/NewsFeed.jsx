// 1. Import React
import React from 'react';
import './NewsFeed.css';

// 2. NewsFeed Component
function NewsFeed({ news }) {
  return (
    <div className="glass-card cj-news">
      <h3 className="cj-news-title">
        <span className="live-dot"></span>
        Crypto News Feed
      </h3>

      {/* 3. News List */}
      <ul className="cj-news-list">
        {news.length > 0 ? (
          news.map((item, index) => (
            <li key={index} className="cj-news-item" style={{ '--row': index }}>
              {/* 4. News Title */}
              <strong>{item.title}</strong>
              <br />
              {/* 5. News Source */}
              <span className="cj-news-source">{item.source}</span>
              <br />
              {/* 6. News Link */}
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                Read more →
              </a>
            </li>
          ))
        ) : (
          <li className="cj-news-empty text-center">
            No news available.
          </li>
        )}
      </ul>
    </div>
  );
}

// 7. Export Component
export default NewsFeed;
