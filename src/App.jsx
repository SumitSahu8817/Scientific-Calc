import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Trash2, X } from 'lucide-react';
import Display from './components/Display';
import Keypad from './components/Keypad';
import HistoryPanel from './components/HistoryPanel';
import { evaluateExpression } from './utils/calculator';
import './App.css';

const App = () => {
  // 1. Persistent State Initialization
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [isEvaluated, setIsEvaluated] = useState(false);
  const [activeTab, setActiveTab] = useState('basic'); // 'basic' or 'scientific' for mobile layout
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [isDegree, setIsDegree] = useState(() => {
    return localStorage.getItem('calc_is_degree') === 'true';
  });

  const [memory, setMemory] = useState(() => {
    const stored = localStorage.getItem('calc_memory');
    return stored ? parseFloat(stored) : null;
  });

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('calc_history') || '[]');
    } catch {
      return [];
    }
  });

  // 2. Synchronize Persistent States to Local Storage
  useEffect(() => {
    localStorage.setItem('calc_is_degree', isDegree);
  }, [isDegree]);

  useEffect(() => {
    if (memory === null) {
      localStorage.removeItem('calc_memory');
    } else {
      localStorage.setItem('calc_memory', memory.toString());
    }
  }, [memory]);

  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(history));
  }, [history]);

  // Helper: Append evaluation to history log
  const addToHistory = (expr, res) => {
    if (!expr.trim() || res === 'Error') return;
    setHistory(prev => [
      { id: Date.now(), expression: expr, result: res },
      ...prev.slice(0, 49) // Keep last 50 calculations
    ]);
  };

  // 3. Calculator Core Input Handlers
  const handleBackspace = () => {
    setExpression(prev => {
      if (!prev) return '';
      // Delete whole scientific function prefixes at the end of expression
      const funcMatch = prev.match(/(?:sin|cos|tan|asin|acos|atan|log|ln|abs|sqrt)\($/);
      if (funcMatch) {
        return prev.slice(0, -funcMatch[0].length);
      }
      return prev.slice(0, -1);
    });
  };

  const handleEvaluate = () => {
    if (!expression.trim()) return;
    
    // Check balanced parentheses (convenience check to help mathjs evaluate cleanly)
    let openCount = (expression.match(/\(/g) || []).length;
    let closeCount = (expression.match(/\)/g) || []).length;
    let balancedExpr = expression;
    
    // Automatically close open parentheses at the end if the user forgot
    if (openCount > closeCount) {
      balancedExpr += ')'.repeat(openCount - closeCount);
    }

    const evalResult = evaluateExpression(balancedExpr, isDegree);
    setResult(evalResult);
    setIsEvaluated(true);
    addToHistory(expression, evalResult);
  };

  const handleSignToggle = () => {
    if (isEvaluated) {
      const toggled = result.startsWith('-') ? result.substring(1) : '-' + result;
      setResult(toggled);
      setExpression(toggled);
      setIsEvaluated(false);
      return;
    }

    setExpression(prev => {
      if (!prev) return '-';

      // Ends in standard positive number -> make it negative inside parenthesis
      const posMatch = prev.match(/(\d+(?:\.\d+)?)$/);
      if (posMatch) {
        const num = posMatch[1];
        return prev.slice(0, -num.length) + `(-${num})`;
      }

      // Ends in negative number wrapped in parenthesis -> make positive
      const parenNegMatch = prev.match(/\(-\s*(\d+(?:\.\d+)?)\)$/);
      if (parenNegMatch) {
        return prev.slice(0, -parenNegMatch[0].length) + parenNegMatch[1];
      }

      // Ends in negative number without parenthesis -> make positive
      const negMatch = prev.match(/-\s*(\d+(?:\.\d+)?)$/);
      if (negMatch) {
        return prev.slice(0, -negMatch[0].length) + negMatch[1];
      }

      // Operator at end -> append '-'
      if (/[+\-*/×÷(^]$/.test(prev.trim())) {
        return prev + '-';
      }

      return prev + '-';
    });
  };

  const handleMemory = (type) => {
    if (type === 'MC') {
      setMemory(null);
      return;
    }

    if (type === 'MR') {
      if (memory === null) return;
      setExpression(prev => {
        let current = prev;
        if (isEvaluated) {
          setIsEvaluated(false);
          current = '';
        }
        return current + memory;
      });
      return;
    }

    // MS, M+, M- evaluate current expression first
    let valToUse = 0;
    let evalRes = result;

    if (expression.trim() !== '') {
      evalRes = evaluateExpression(expression, isDegree);
      if (evalRes === 'Error') {
        setResult('Error');
        return;
      }
      setResult(evalRes);
      setIsEvaluated(true);
      addToHistory(expression, evalRes);
    }

    valToUse = parseFloat(evalRes);
    if (isNaN(valToUse)) valToUse = 0;

    if (type === 'MS') {
      setMemory(valToUse);
    } else if (type === 'M+') {
      setMemory(prev => (prev || 0) + valToUse);
    } else if (type === 'M-') {
      setMemory(prev => (prev || 0) - valToUse);
    }
  };

  const handleKeyClick = (value) => {
    if (value === 'AC') {
      setExpression('');
      setResult('');
      setIsEvaluated(false);
    } else if (value === 'C') {
      setExpression('');
      setIsEvaluated(false);
    } else if (value === 'BACKSPACE') {
      handleBackspace();
    } else if (value === '=') {
      handleEvaluate();
    } else if (value === '±') {
      handleSignToggle();
    } else if (['MC', 'MR', 'M+', 'M-', 'MS'].includes(value)) {
      handleMemory(value);
    } else {
      // Normal input buttons (operators, functions, numbers, decimal)
      setExpression(prev => {
        let current = prev;
        
        // If an expression is already evaluated and we input a new digit/function, clear and start fresh.
        // If we input an operator, chain it to the computed result.
        if (isEvaluated) {
          setIsEvaluated(false);
          const isOperator = ['+', '-', '×', '÷', '^', '%', ' mod '].includes(value);
          if (isOperator) {
            current = result;
          } else {
            current = '';
          }
        }

        // Special expansion for exponent format
        if (value === 'EXP') {
          return current + 'e+'; // standard exponential notation helper
        }

        return current + value;
      });
    }
  };

  // 4. Keyboard Listener Hook
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Skip if browser command modifiers are pressed
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;

      if (key === 'Enter') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        handleKeyClick('AC');
      } else if (key === 'Delete') {
        e.preventDefault();
        handleKeyClick('C');
      } else if (key === '*') {
        e.preventDefault();
        handleKeyClick('×');
      } else if (key === '/') {
        e.preventDefault();
        handleKeyClick('÷');
      } else if (key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'p' || key === 'P') {
        // shortcut for Pi
        e.preventDefault();
        handleKeyClick('π');
      } else if (/^[0-9.+\-^%()]$/.test(key)) {
        e.preventDefault();
        handleKeyClick(key);
      } else if (/^[a-zA-Z]$/.test(key)) {
        // Allow user to write raw letters for custom scientific entries (e.g. sin, cos, log)
        e.preventDefault();
        setExpression(prev => {
          let current = prev;
          if (isEvaluated) {
            setIsEvaluated(false);
            current = '';
          }
          return current + key;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expression, result, isEvaluated, isDegree, memory]);

  // 5. History panel interactions
  const handleSelectHistoryEntry = (entry) => {
    setExpression(entry.expression);
    setResult(entry.result);
    setIsEvaluated(true);
    setIsHistoryOpen(false); // Close sidebar on mobile/desktop after selection
  };

  const handleDeleteHistoryEntry = (id) => {
    setHistory(prev => prev.filter(entry => entry.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="app-calc-layout">
      {/* Background gradients */}
      <div className="glow-effect main-glow"></div>
      
      <div className="calc-card-container">
        {/* Top toolbar */}
        <div className="calc-header-toolbar">
          <span className="calc-logo-text">AESTHETIC CALC</span>
          <button 
            onClick={() => setIsHistoryOpen(!isHistoryOpen)} 
            className="history-toggle-icon-btn"
            title="Open calculation history"
          >
            <HistoryIcon size={20} />
          </button>
        </div>

        {/* Display screen */}
        <Display 
          expression={expression}
          result={result}
          isDegree={isDegree}
          memory={memory}
          onToggleMode={() => setIsDegree(!isDegree)}
        />

        {/* Interactive Keypad */}
        <Keypad 
          onKeyClick={handleKeyClick}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>

      {/* Slide-out History sidebar */}
      <HistoryPanel 
        history={history}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onClearHistory={handleClearHistory}
        onDeleteEntry={handleDeleteHistoryEntry}
        onSelectEntry={handleSelectHistoryEntry}
      />
    </div>
  );
};

export default App;
