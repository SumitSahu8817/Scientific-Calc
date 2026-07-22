import { create, all } from 'mathjs';

// Initialize mathjs instance
const math = create(all);

/**
 * Format a numeric result for clean display on the calculator.
 * Prevents floating point issues (e.g. 0.1 + 0.2 = 0.300000000004)
 * and uses scientific notation for very large/small values.
 */
export const formatResult = (num) => {
  if (typeof num !== 'number') return String(num);
  if (isNaN(num)) return 'Error';
  if (!isFinite(num)) {
    return num > 0 ? 'Infinity' : '-Infinity';
  }

  // Handle zero
  if (num === 0) return '0';

  // Scientific notation for very small/large numbers
  const absNum = Math.abs(num);
  if (absNum < 1e-10) {
    return num.toExponential(6);
  }
  if (absNum >= 1e15) {
    return num.toExponential(10);
  }

  // Round to 10 decimal places to eliminate floating point issues
  // then parse back to float to strip trailing zeros
  const rounded = Number(num.toFixed(10));
  return String(rounded);
};

/**
 * Clean the expression for mathjs parsing.
 * Maps visual calculator symbols to mathjs syntax.
 */
export const cleanExpression = (expr) => {
  if (!expr) return '';

  return expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/mod/g, '%') // mathjs uses % for modulo in some contexts or mod function
    .replace(/EXP/g, 'e') // EXP is scientific E notation (e.g. 2e3)
    .replace(/√\(/g, 'sqrt('); // Handle square root mapping
};

/**
 * Calculate the factorial of a number (supports decimals through gamma if needed,
 * but scientific calculators typically restrict to non-negative integers for n!).
 */
const factorial = (n) => {
  if (n < 0) throw new Error('Undefined');
  if (n !== Math.floor(n)) {
    // If mathjs has gamma, it evaluates non-integers, but we stick to integer factorial
    throw new Error('Integer required');
  }
  if (n > 170) return Infinity; // Avoid memory/overflow issues, 170! is ~7.2e306
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
};

/**
 * Evaluates a mathematical expression string using mathjs.
 * @param {string} expr - Expression to evaluate
 * @param {boolean} isDegree - Whether trig functions should evaluate in Degrees (vs Radians)
 * @returns {string} - The evaluated output or "Error"
 */
export const evaluateExpression = (expr, isDegree = false) => {
  const cleanedExpr = cleanExpression(expr);
  if (!cleanedExpr.trim()) return '';

  // Custom mathematical functions injected into mathjs scope
  const scope = {
    // Trigonometric functions (input in DEG converts to RAD)
    sin: (x) => isDegree ? math.sin(x * Math.PI / 180) : math.sin(x),
    cos: (x) => isDegree ? math.cos(x * Math.PI / 180) : math.cos(x),
    tan: (x) => {
      if (isDegree && (Math.abs(x) % 180 === 90)) {
        throw new Error('Undefined'); // Tan 90 is undefined
      }
      return isDegree ? math.tan(x * Math.PI / 180) : math.tan(x);
    },
    // Inverse Trigonometric functions (output converts to DEG if isDegree)
    asin: (x) => isDegree ? math.asin(x) * 180 / Math.PI : math.asin(x),
    acos: (x) => isDegree ? math.acos(x) * 180 / Math.PI : math.acos(x),
    atan: (x) => isDegree ? math.atan(x) * 180 / Math.PI : math.atan(x),

    // Logarithms
    log: (x) => {
      if (x <= 0) throw new Error('Invalid Input');
      return math.log10(x); // Standard calculator log is base 10
    },
    ln: (x) => {
      if (x <= 0) throw new Error('Invalid Input');
      return math.log(x); // ln is base e
    },

    // Absolute value and sqrt
    abs: (x) => math.abs(x),
    sqrt: (x) => {
      if (x < 0) throw new Error('Invalid Input'); // Real numbers only
      return math.sqrt(x);
    },

    // Factorial helper mapped
    fact: (x) => factorial(x),
  };

  try {
    // We replace n! with fact(n) to handle factorial cleanly in scope
    // Regex matches numbers, variables, or parenthesized expressions followed by !
    // e.g. 5! -> fact(5), (2+3)! -> fact((2+3))
    let parserExpr = cleanedExpr;

    // A recursive replacement of factorial notation to function call
    // Note: mathjs natively supports ! but wrapping it allows custom integer restriction and overflow control
    let prevExpr;
    do {
      prevExpr = parserExpr;
      // Replace nested parentheses factorial: e.g. (3+2)! -> fact(3+2)
      parserExpr = parserExpr.replace(/\(([^()]+)\)!/g, 'fact($1)');
      // Replace simple numbers/variables factorial: e.g. 5! -> fact(5) or pi! -> fact(pi)
      parserExpr = parserExpr.replace(/(\b\d+(?:\.\d+)?|\bpi|\be)!/g, 'fact($1)');
    } while (parserExpr !== prevExpr);

    const result = math.evaluate(parserExpr, scope);

    if (result === undefined || result === null) {
      return '';
    }

    // Handle complex numbers (reject them for standard real-valued scientific calc)
    if (result.isComplex || (typeof result === 'object' && result.im !== undefined && result.im !== 0)) {
      return 'Error';
    }

    // Handle matrices/arrays (if mathjs returns array)
    if (Array.isArray(result) || (result && result.isMatrix)) {
      return 'Error';
    }

    let numericVal;
    if (typeof result === 'number') {
      numericVal = result;
    } else if (result.toNumber && typeof result.toNumber === 'function') {
      numericVal = result.toNumber();
    } else if (result.valueOf && typeof result.valueOf === 'function') {
      numericVal = result.valueOf();
    } else {
      numericVal = parseFloat(result.toString());
    }

    return formatResult(numericVal);
  } catch (error) {
    console.error("Evaluation error details:", error);
    // Return friendly errors
    if (error.message && (
        error.message.includes('Undefined') || 
        error.message.includes('Infinity') ||
        error.message.includes('Integer required') ||
        error.message.includes('Invalid Input')
    )) {
      return 'Error';
    }
    return 'Error';
  }
};
