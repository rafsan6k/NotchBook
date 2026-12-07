export type AngleMode = 'DEG' | 'RAD';

type Token =
  | { type: 'number'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' | '%' | '!' | 'neg' }
  | { type: 'lparen' }
  | { type: 'rparen' };

export interface CalcEvaluationResult {
  ok: true;
  value: number;
  formatted: string;
}

export interface CalcEvaluationError {
  ok: false;
  error: string;
}

export type CalcResult = CalcEvaluationResult | CalcEvaluationError;

const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sqrt',
  'cbrt',
  'abs',
  'ln',
  'log',
  'log2',
  'exp',
]);

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

function tokenize(expr: string, ansValue: number): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Number literal (supports scientific notation like 1.5e-3)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let seenDot = false;
      while (i < s.length && (/[0-9]/.test(s[i]) || (s[i] === '.' && !seenDot))) {
        if (s[i] === '.') seenDot = true;
        numStr += s[i];
        i++;
      }
      if (numStr === '.') {
        throw new Error('Invalid decimal number.');
      }
      // Scientific notation e.g. 1e5 or 1.2e-4
      if (i < s.length && (s[i] === 'e' || s[i] === 'E')) {
        const next = s[i + 1];
        if (next && (/[0-9]/.test(next) || ((next === '+' || next === '-') && /[0-9]/.test(s[i + 2] ?? '')))) {
          numStr += s[i];
          i++;
          if (s[i] === '+' || s[i] === '-') {
            numStr += s[i];
            i++;
          }
          while (i < s.length && /[0-9]/.test(s[i])) {
            numStr += s[i];
            i++;
          }
        }
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) {
        throw new Error('Number is out of finite range.');
      }
      tokens.push({ type: 'number', value: val });
      continue;
    }

    // Identifiers (functions or constants)
    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < s.length && /[a-zA-Z0-9]/.test(s[i])) {
        ident += s[i];
        i++;
      }
      const lower = ident.toLowerCase();
      if (lower === 'ans') {
        tokens.push({ type: 'number', value: ansValue });
      } else if (lower in CONSTANTS) {
        tokens.push({ type: 'number', value: CONSTANTS[lower] });
      } else if (FUNCTIONS.has(lower)) {
        tokens.push({ type: 'ident', value: lower });
      } else {
        throw new Error(`Unknown function or constant: "${ident}".`);
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === 'π') {
      tokens.push({ type: 'number', value: Math.PI });
      i++;
      continue;
    }
    if (ch === '×') {
      tokens.push({ type: 'op', value: '*' });
      i++;
      continue;
    }
    if (ch === '÷') {
      tokens.push({ type: 'op', value: '/' });
      i++;
      continue;
    }
    if (ch === '−') {
      tokens.push({ type: 'op', value: '-' });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === '%' || ch === '!') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    throw new Error(`Unexpected character "${ch}" in expression.`);
  }

  // Validate structural pairs and insert implicit multiplication (e.g. 2pi, 2(3+4), (2)(3), 2sin(30))
  const expanded: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    const prev = expanded[expanded.length - 1];

    if (prev && prev.type === 'lparen' && curr.type === 'rparen') {
      throw new Error('Empty parentheses "()" are not valid.');
    }

    if (prev) {
      const prevIsValue =
        prev.type === 'number' || prev.type === 'rparen' || (prev.type === 'op' && (prev.value === '!' || prev.value === '%'));
      const currStartsValue = curr.type === 'number' || curr.type === 'ident' || curr.type === 'lparen';
      if (prevIsValue && currStartsValue) {
        expanded.push({ type: 'op', value: '*' });
      }
    }

    // Detect unary minus or plus
    if (curr.type === 'op' && (curr.value === '-' || curr.value === '+')) {
      const prevIsPrefixBoundary = !prev || prev.type === 'lparen';
      const prevIsBinaryOrNeg =
        prev?.type === 'op' && prev.value !== '!' && prev.value !== '%';

      if (prevIsPrefixBoundary || prevIsBinaryOrNeg) {
        if (curr.value === '+') {
          if (prevIsBinaryOrNeg) {
            throw new Error(`Unexpected operator "${curr.value}" after "${prev.value}".`);
          }
          // unary '+' at start or after '(' is a valid no-op
          continue;
        }
        // curr.value === '-'
        if (prev?.type === 'op' && (prev.value === 'neg' || prev.value === '+' || prev.value === '-')) {
          throw new Error(`Unexpected "${curr.value}" after "${prev.value === 'neg' ? '-' : prev.value}". Use parentheses such as "-(-3)".`);
        }
        expanded.push({ type: 'op', value: 'neg' });
        continue;
      }
    }
    expanded.push(curr);
  }

  return expanded;
}

function precedence(tok: Token): number {
  if (tok.type === 'ident') return 5;
  if (tok.type !== 'op') return 0;
  switch (tok.value) {
    case '+':
    case '-':
      return 1;
    case '*':
    case '/':
      return 2;
    case 'neg':
      return 3;
    case '^':
      return 4;
    case '!':
    case '%':
      return 6;
  }
}

function isRightAssociative(tok: Token): boolean {
  return tok.type === 'op' && (tok.value === '^' || tok.value === 'neg');
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Factorial is only defined for non-negative integers.');
  }
  if (n > 170) {
    throw new Error('Factorial overflow (maximum supported integer is 170).');
  }
  let res = 1;
  for (let k = 2; k <= n; k++) {
    res *= k;
  }
  return res;
}

function applyFunction(name: string, x: number, angleMode: AngleMode): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const fromRad = (rad: number) => (rad * 180) / Math.PI;

  switch (name) {
    case 'sin': {
      const rad = angleMode === 'DEG' ? toRad(x) : x;
      const val = Math.sin(rad);
      return Math.abs(val) < 1e-15 ? 0 : val;
    }
    case 'cos': {
      const rad = angleMode === 'DEG' ? toRad(x) : x;
      const val = Math.cos(rad);
      return Math.abs(val) < 1e-15 ? 0 : val;
    }
    case 'tan': {
      const rad = angleMode === 'DEG' ? toRad(x) : x;
      if (Math.abs(Math.cos(rad)) < 1e-14) {
        throw new Error('Tangent is undefined at odd multiples of 90° (π/2 rad).');
      }
      const val = Math.tan(rad);
      return Math.abs(val) < 1e-15 ? 0 : val;
    }
    case 'asin': {
      if (x < -1 || x > 1) throw new Error('asin domain error: input must be between -1 and 1.');
      const res = Math.asin(x);
      return angleMode === 'DEG' ? fromRad(res) : res;
    }
    case 'acos': {
      if (x < -1 || x > 1) throw new Error('acos domain error: input must be between -1 and 1.');
      const res = Math.acos(x);
      return angleMode === 'DEG' ? fromRad(res) : res;
    }
    case 'atan': {
      const res = Math.atan(x);
      return angleMode === 'DEG' ? fromRad(res) : res;
    }
    case 'sqrt':
      if (x < 0) throw new Error('Square root domain error: input cannot be negative.');
      return Math.sqrt(x);
    case 'cbrt':
      return Math.cbrt(x);
    case 'abs':
      return Math.abs(x);
    case 'ln':
      if (x <= 0) throw new Error('Logarithm domain error: input must be greater than 0.');
      return Math.log(x);
    case 'log':
      if (x <= 0) throw new Error('Logarithm domain error: input must be greater than 0.');
      return Math.log10(x);
    case 'log2':
      if (x <= 0) throw new Error('Logarithm domain error: input must be greater than 0.');
      return Math.log2(x);
    case 'exp':
      return Math.exp(x);
    default:
      throw new Error(`Unsupported function "${name}".`);
  }
}

export function formatCalculatorNumber(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  if (Object.is(n, -0)) return '0';
  const abs = Math.abs(n);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
    return n.toExponential(8).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(n.toPrecision(12));
  return String(rounded);
}

export function evaluateExpression(
  expression: string,
  angleMode: AngleMode = 'DEG',
  ansValue: number = 0
): CalcResult {
  try {
    if (!expression.trim()) {
      return { ok: false, error: 'Enter an expression to calculate.' };
    }

    const tokens = tokenize(expression, ansValue);
    const output: Token[] = [];
    const ops: Token[] = [];

    for (const tok of tokens) {
      if (tok.type === 'number') {
        output.push(tok);
      } else if (tok.type === 'ident') {
        ops.push(tok);
      } else if (tok.type === 'lparen') {
        ops.push(tok);
      } else if (tok.type === 'rparen') {
        while (ops.length > 0 && ops[ops.length - 1].type !== 'lparen') {
          output.push(ops.pop()!);
        }
        if (ops.length === 0) {
          return { ok: false, error: 'Mismatched closing parenthesis ")".' };
        }
        ops.pop(); // discard '('
        if (ops.length > 0 && ops[ops.length - 1].type === 'ident') {
          output.push(ops.pop()!);
        }
      } else if (tok.type === 'op') {
        if (tok.value === '!' || tok.value === '%') {
          // Postfix operator
          while (ops.length > 0 && ops[ops.length - 1].type !== 'lparen' && precedence(ops[ops.length - 1]) >= precedence(tok)) {
            output.push(ops.pop()!);
          }
          output.push(tok);
        } else {
          while (
            ops.length > 0 &&
            ops[ops.length - 1].type !== 'lparen' &&
            (precedence(ops[ops.length - 1]) > precedence(tok) ||
              (precedence(ops[ops.length - 1]) === precedence(tok) && !isRightAssociative(tok)))
          ) {
            output.push(ops.pop()!);
          }
          ops.push(tok);
        }
      }
    }

    while (ops.length > 0) {
      const top = ops.pop()!;
      if (top.type === 'lparen') {
        return { ok: false, error: 'Unclosed opening parenthesis "(". Add a matching ")".' };
      }
      output.push(top);
    }

    const stack: number[] = [];
    for (const tok of output) {
      if (tok.type === 'number') {
        stack.push(tok.value);
      } else if (tok.type === 'ident') {
        if (stack.length < 1) {
          return { ok: false, error: `Missing argument for function "${tok.value}".` };
        }
        const a = stack.pop()!;
        stack.push(applyFunction(tok.value, a, angleMode));
      } else if (tok.type === 'op') {
        if (tok.value === 'neg') {
          if (stack.length < 1) return { ok: false, error: 'Invalid unary negation.' };
          stack.push(-stack.pop()!);
        } else if (tok.value === '!') {
          if (stack.length < 1) return { ok: false, error: 'Missing operand for factorial "!".' };
          stack.push(factorial(stack.pop()!));
        } else if (tok.value === '%') {
          if (stack.length < 1) return { ok: false, error: 'Missing operand for percentage "%".' };
          stack.push(stack.pop()! / 100);
        } else {
          if (stack.length < 2) {
            return { ok: false, error: `Missing operand for operator "${tok.value}".` };
          }
          const b = stack.pop()!;
          const a = stack.pop()!;
          let res: number;
          switch (tok.value) {
            case '+':
              res = a + b;
              break;
            case '-':
              res = a - b;
              break;
            case '*':
              res = a * b;
              break;
            case '/':
              if (b === 0) {
                return { ok: false, error: 'Cannot divide by zero.' };
              }
              res = a / b;
              break;
            case '^':
              if (a < 0 && !Number.isInteger(b)) {
                return { ok: false, error: 'Fractional power of a negative number is not a real number.' };
              }
              res = Math.pow(a, b);
              break;
          }
          if (!Number.isFinite(res)) {
            return { ok: false, error: 'Calculation overflowed finite numeric limits.' };
          }
          stack.push(res);
        }
      }
    }

    if (stack.length !== 1) {
      return { ok: false, error: 'Invalid expression syntax.' };
    }

    const finalVal = stack[0];
    if (!Number.isFinite(finalVal)) {
      return { ok: false, error: 'Result is out of finite bounds (overflow or undefined).' };
    }

    return {
      ok: true,
      value: finalVal,
      formatted: formatCalculatorNumber(finalVal),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to evaluate expression.',
    };
  }
}
