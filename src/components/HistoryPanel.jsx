import React from 'react';

const HistoryPanel = ({ history, isOpen, onClose, onClearHistory, onDeleteEntry, onSelectEntry }) => {
  return (
    <div className={`history-sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <div className="history-header">
        <h2>History</h2>
        <button 
          onClick={onClose} 
          className="history-close-btn"
          title="Close history panel"
        >
          {/* SVG X Close */}
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div className="history-items-container">
        {history.length === 0 ? (
          <div className="history-empty-state">
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="history-empty-icon">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <p>No calculations yet</p>
          </div>
        ) : (
          history.map((entry) => (
            <div key={entry.id} className="history-item">
              <div 
                className="history-item-details"
                onClick={() => onSelectEntry(entry)}
                title="Click to load into calculator"
              >
                <span className="history-item-expr">{entry.expression}</span>
                <span className="history-item-res">= {entry.result}</span>
              </div>
              <button 
                onClick={() => onDeleteEntry(entry.id)} 
                className="history-delete-item-btn"
                title="Delete entry from history"
              >
                {/* Trash Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {history.length > 0 && (
        <div className="history-footer">
          <button 
            onClick={onClearHistory} 
            className="clear-history-btn"
            title="Delete all history"
          >
            Clear All History
          </button>
        </div>
      )}
    </div>
  );
};

export default HistoryPanel;
