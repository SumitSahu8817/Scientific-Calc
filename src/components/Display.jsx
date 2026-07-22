import React, { useRef, useEffect } from 'react';

const Display = ({ expression, result, isDegree, memory, onToggleMode }) => {
  const exprEndRef = useRef(null);

  // Scroll expression display to the right as it gets longer
  useEffect(() => {
    if (exprEndRef.current) {
      exprEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'end' });
    }
  }, [expression]);

  return (
    <div className="calc-display-container">
      {/* Top Header Row of Display */}
      <div className="display-header">
        <button 
          onClick={onToggleMode} 
          className={`mode-toggle-btn ${isDegree ? 'mode-deg' : 'mode-rad'}`}
          title="Click to toggle Degree / Radian mode"
        >
          {isDegree ? 'DEG' : 'RAD'}
        </button>
        {memory !== null && (
          <div className="memory-indicator" title={`Stored value: ${memory}`}>
            M
          </div>
        )}
      </div>

      {/* Math Expression Screen Area */}
      <div className="expression-wrapper">
        <div className="expression-content">
          {expression ? (
            <>
              {expression}
              <span className="typing-cursor">|</span>
            </>
          ) : (
            <span className="expression-placeholder">0</span>
          )}
          <span ref={exprEndRef} />
        </div>
      </div>

      {/* Calculation Output Screen Area */}
      <div className="result-wrapper">
        <div className={`result-content ${result.length > 18 ? 'font-xs' : result.length > 12 ? 'font-sm' : result.length > 8 ? 'font-md' : ''}`}>
          {result || '0'}
        </div>
      </div>
    </div>
  );
};

export default Display;
