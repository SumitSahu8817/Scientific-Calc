import React from 'react';

const Keypad = ({ onKeyClick, activeTab, setActiveTab }) => {
  // Memory buttons row
  const memoryButtons = [
    { label: 'MC', value: 'MC', type: 'memory', title: 'Memory Clear' },
    { label: 'MR', value: 'MR', type: 'memory', title: 'Memory Recall' },
    { label: 'M+', value: 'M+', type: 'memory', title: 'Memory Add' },
    { label: 'M-', value: 'M-', type: 'memory', title: 'Memory Subtract' },
    { label: 'MS', value: 'MS', type: 'memory', title: 'Memory Store' }
  ];

  // Scientific buttons list
  const scientificButtons = [
    { label: 'sin', value: 'sin(', type: 'function', title: 'Sine (trig)' },
    { label: 'cos', value: 'cos(', type: 'function', title: 'Cosine (trig)' },
    { label: 'tan', value: 'tan(', type: 'function', title: 'Tangent (trig)' },
    { label: 'asin', value: 'asin(', type: 'function', title: 'Arcsine (inverse trig)' },
    { label: 'acos', value: 'acos(', type: 'function', title: 'Arccosine (inverse trig)' },
    { label: 'atan', value: 'atan(', type: 'function', title: 'Arctangent (inverse trig)' },
    
    { label: 'ln', value: 'ln(', type: 'function', title: 'Natural Logarithm (base e)' },
    { label: 'log', value: 'log(', type: 'function', title: 'Common Logarithm (base 10)' },
    { label: '√', value: '√(', type: 'function', title: 'Square Root' },
    { label: 'xʸ', value: '^', type: 'operator', title: 'Raise to Power (x^y)' },
    { label: 'eˣ', value: 'e^', type: 'function', title: 'e raised to power x' },
    { label: '10ˣ', value: '10^', type: 'function', title: '10 raised to power x' },
    
    { label: 'x²', value: '^2', type: 'operator', title: 'Square (x^2)' },
    { label: 'x³', value: '^3', type: 'operator', title: 'Cube (x^3)' },
    { label: '1/x', value: '1/(', type: 'function', title: 'Reciprocal (1/x)' },
    { label: '|x|', value: 'abs(', type: 'function', title: 'Absolute Value' },
    { label: 'n!', value: '!', type: 'operator', title: 'Factorial' },
    { label: 'mod', value: ' mod ', type: 'operator', title: 'Modulo remainder (x mod y)' },
    
    { label: 'π', value: 'π', type: 'constant', title: 'Pi constant (~3.14159)' },
    { label: 'e', value: 'e', type: 'constant', title: 'Euler\'s constant (~2.71828)' },
    { label: '(', value: '(', type: 'parenthesis', title: 'Open Parenthesis' },
    { label: ')', value: ')', type: 'parenthesis', title: 'Close Parenthesis' },
    { label: '%', value: '%', type: 'operator', title: 'Percentage' },
    { label: 'EXP', value: 'EXP', type: 'operator', title: 'Scientific Exponential notation' }
  ];

  // Basic buttons list
  const basicButtons = [
    { label: 'AC', value: 'AC', type: 'clear-all', title: 'All Clear' },
    { label: 'C', value: 'C', type: 'clear', title: 'Clear current expression' },
    { label: '⌫', value: 'BACKSPACE', type: 'backspace', title: 'Backspace' },
    { label: '÷', value: '÷', type: 'operator-core', title: 'Divide' },
    
    { label: '7', value: '7', type: 'number', title: 'Number 7' },
    { label: '8', value: '8', type: 'number', title: 'Number 8' },
    { label: '9', value: '9', type: 'number', title: 'Number 9' },
    { label: '×', value: '×', type: 'operator-core', title: 'Multiply' },
    
    { label: '4', value: '4', type: 'number', title: 'Number 4' },
    { label: '5', value: '5', type: 'number', title: 'Number 5' },
    { label: '6', value: '6', type: 'number', title: 'Number 6' },
    { label: '-', value: '-', type: 'operator-core', title: 'Subtract' },
    
    { label: '1', value: '1', type: 'number', title: 'Number 1' },
    { label: '2', value: '2', type: 'number', title: 'Number 2' },
    { label: '3', value: '3', type: 'number', title: 'Number 3' },
    { label: '+', value: '+', type: 'operator-core', title: 'Add' },
    
    { label: '±', value: '±', type: 'sign', title: 'Toggle sign (positive/negative)' },
    { label: '0', value: '0', type: 'number', title: 'Number 0' },
    { label: '.', value: '.', type: 'decimal', title: 'Decimal point' },
    { label: '=', value: '=', type: 'equals', title: 'Evaluate' }
  ];

  return (
    <div className="keypad-container">
      {/* Mobile view panel toggles */}
      <div className="keypad-mobile-toggle">
        <button 
          onClick={() => setActiveTab('basic')}
          className={`toggle-tab-btn ${activeTab === 'basic' ? 'tab-active' : ''}`}
        >
          Basic Calc
        </button>
        <button 
          onClick={() => setActiveTab('scientific')}
          className={`toggle-tab-btn ${activeTab === 'scientific' ? 'tab-active' : ''}`}
        >
          Scientific
        </button>
      </div>

      {/* Memory operation row - shown in both layout views */}
      <div className="memory-grid">
        {memoryButtons.map((btn) => (
          <button
            key={btn.value}
            onClick={() => onKeyClick(btn.value)}
            className={`key-btn key-memory`}
            title={btn.title}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Main layout grid */}
      <div className="keypad-layouts">
        {/* Scientific panel - visible on desktop always, visible on mobile if active tab is scientific */}
        <div className={`scientific-grid ${activeTab === 'scientific' ? 'mobile-visible' : 'mobile-hidden'}`}>
          {scientificButtons.map((btn) => (
            <button
              key={btn.label}
              onClick={() => onKeyClick(btn.value)}
              className={`key-btn key-scientific key-${btn.type}`}
              title={btn.title}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Basic panel - visible on desktop always, visible on mobile if active tab is basic */}
        <div className={`basic-grid ${activeTab === 'basic' ? 'mobile-visible' : 'mobile-hidden'}`}>
          {basicButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => onKeyClick(btn.value)}
              className={`key-btn key-${btn.type}`}
              title={btn.title}
            >
              {btn.value === 'BACKSPACE' ? (
                // SVG for backspace
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="backspace-svg">
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path>
                  <line x1="18" y1="9" x2="12" y2="15"></line>
                  <line x1="12" y1="9" x2="18" y2="15"></line>
                </svg>
              ) : btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Keypad;
