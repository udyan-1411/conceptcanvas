import { describe, it, expect } from 'vitest'
import { parseExpression, makeEvaluator, defaultParameterValues } from './index.js'

// Helpers: keep the tests short and readable.
function parseOk(source) {
  const result = parseExpression(source)
  if (!result.ok) throw new Error(`Expected "${source}" to parse, but got: ${result.error.message}`)
  return result.expression
}
function errorCode(source) {
  const result = parseExpression(source)
  return result.ok ? 'NO_ERROR' : result.error.code
}
function evaluateAt(source, params, x) {
  return makeEvaluator(parseOk(source), params)(x)
}

describe('parameter detection', () => {
  it('finds A, w, p in A*sin(w*x+p), in order of appearance', () => {
    expect(parseOk('A*sin(w*x+p)').parameters).toEqual(['A', 'w', 'p'])
  })
  it('finds a, b, c in a*x^2+b*x+c', () => {
    expect(parseOk('a*x^2+b*x+c').parameters).toEqual(['a', 'b', 'c'])
  })
  it('lists a repeated parameter only once', () => {
    expect(parseOk('a*x+a').parameters).toEqual(['a'])
  })
  it('finds no parameters when there are none', () => {
    expect(parseOk('2x+1').parameters).toEqual([])
    expect(parseOk('x^2').parameters).toEqual([])
  })
  it('does not treat the variable or constants as parameters', () => {
    expect(parseOk('sin(pi*x)+e+tau').parameters).toEqual([])
  })
  it('supports implicit multiplication written with spaces', () => {
    expect(parseOk('A sin(w x + p)').parameters).toEqual(['A', 'w', 'p'])
  })
  it('treats a multi-letter name as ONE parameter (no automatic splitting)', () => {
    expect(parseOk('wx*x').parameters).toEqual(['wx'])
  })
  it('accepts Greek letters as parameter names', () => {
    expect(parseOk('θ*x').parameters).toEqual(['θ'])
  })
  it('gives every parameter a default value of 1', () => {
    expect(defaultParameterValues(['A', 'w'])).toEqual({ A: 1, w: 1 })
  })
})

describe('expression evaluation', () => {
  it('evaluates 2x+1 at x=3 (implicit multiplication with a number)', () => {
    expect(evaluateAt('2x+1', {}, 3)).toBe(7)
  })
  it('supports implicit multiplication with brackets: 2(x+1)', () => {
    expect(evaluateAt('2(x+1)', {}, 3)).toBe(8)
  })
  it('evaluates A*sin(w*x+p) with given parameters', () => {
    expect(evaluateAt('A*sin(w*x+p)', { A: 2, w: 3, p: 0 }, Math.PI / 6)).toBeCloseTo(2, 10)
  })
  it('re-uses one parsed expression with different parameter values', () => {
    const expression = parseOk('a*x')
    expect(makeEvaluator(expression, { a: 2 })(5)).toBe(10)
    expect(makeEvaluator(expression, { a: -3 })(5)).toBe(-15)
  })
  it('follows the correct precedence rules', () => {
    expect(evaluateAt('-x^2', {}, 3)).toBe(-9) // -(x^2), not (-x)^2
    expect(evaluateAt('2^3^2', {}, 0)).toBe(512) // right-associative: 2^(3^2)
    expect(evaluateAt('1+2*3', {}, 0)).toBe(7)
  })
  it('knows the constants pi and e', () => {
    expect(evaluateAt('pi', {}, 0)).toBeCloseTo(Math.PI, 12)
    expect(evaluateAt('e^x', {}, 1)).toBeCloseTo(Math.E, 12)
  })
  it('works with several arguments: log(x, base), max', () => {
    expect(evaluateAt('log(x, 2)', {}, 8)).toBeCloseTo(3, 12)
    expect(evaluateAt('max(x, 2, 5)', {}, 3)).toBe(5)
  })
  it('returns Infinity for 1/x at x=0', () => {
    expect(evaluateAt('1/x', {}, 0)).toBe(Infinity)
  })
  it('returns NaN (no point) when the result is not a real number', () => {
    expect(evaluateAt('sqrt(x)', {}, -1)).toBeNaN()
    expect(evaluateAt('log(x)', {}, -1)).toBeNaN()
    expect(evaluateAt('(x)^(1/3)', {}, -8)).toBeNaN() // principal value is complex
  })
  it('gives the real cube root with cbrt', () => {
    expect(evaluateAt('cbrt(x)', {}, -8)).toBeCloseTo(-2, 12)
  })
  it('throws a clear error if a parameter value is missing', () => {
    expect(() => makeEvaluator(parseOk('a*x'), {})).toThrow(/parameter "a"/)
  })
})

describe('invalid input', () => {
  it('never throws, it returns an error object', () => {
    expect(() => parseExpression('2x+')).not.toThrow()
    expect(() => parseExpression(undefined)).not.toThrow()
    expect(() => parseExpression(42)).not.toThrow()
  })
  it('rejects empty input', () => {
    expect(errorCode('')).toBe('EMPTY')
    expect(errorCode('   ')).toBe('EMPTY')
  })
  it('rejects syntax errors and reports a position', () => {
    expect(errorCode('2x+')).toBe('SYNTAX')
    expect(errorCode('sin(x')).toBe('SYNTAX')
    const result = parseExpression('2x+')
    expect(typeof result.error.position).toBe('number')
  })
  it('rejects Asin(wx+p) and suggests A*sin', () => {
    const result = parseExpression('Asin(wx+p)')
    expect(result.ok).toBe(false)
    expect(result.error.code).toBe('UNKNOWN_FUNCTION')
    expect(result.error.message).toContain('A*sin(...)')
  })
    it('suggests the right spelling for ln, arcsin and Sin', () => {
    expect(parseExpression('ln(x)').error.message).toContain('Did you mean log(...)')
    expect(parseExpression('arcsin(x)').error.message).toContain('asin(...)')
    expect(parseExpression('Sin(x)').error.message).toContain('sin(...)')
  })
  it('rejects x(x+1) because x is not a function', () => {
    expect(errorCode('x(x+1)')).toBe('UNKNOWN_FUNCTION')
  })
  it('rejects the wrong number of arguments', () => {
    expect(errorCode('sin()')).toBe('BAD_ARGUMENT_COUNT')
    expect(errorCode('sin(x, 2)')).toBe('BAD_ARGUMENT_COUNT')
    expect(errorCode('atan2(x)')).toBe('BAD_ARGUMENT_COUNT')
  })
  it('rejects a function name used without brackets', () => {
    expect(errorCode('sin + 1')).toBe('FUNCTION_AS_VARIABLE')
  })
  it('rejects "y = ..." assignments with a helpful code', () => {
    expect(errorCode('y = 2x')).toBe('ASSIGNMENT')
  })
  it('rejects expressions that are too long', () => {
    expect(errorCode('x+'.repeat(150) + 'x')).toBe('TOO_LONG')
  })
})

describe('security validation', () => {
  // Every one of these must be refused; none may be evaluated.
  const dangerous = [
    'import(1)',
    'evaluate("2+2")',
    'parse("x")',
    'simplify("x")',
    'createUnit("foo")',
    'help(sin)',
    'sin.constructor',
    'x.constructor',
    'x["constructor"]',
    'constructor',
    '__proto__',
    'toString',
    'x = 5',
    'f(x) = x^2',
    '1; 2',
    '[1, 2, 3]',
    '{a: 1}',
    '"hello"',
    'true',
    'x > 1 ? 1 : 2',
    '1:3',
    '5!',
    'x.y',
    'x[1]',
  ]
  for (const source of dangerous) {
    it(`rejects: ${source}`, () => {
      expect(parseExpression(source).ok).toBe(false)
    })
  }

  it('reports the right reason for the most important cases', () => {
    expect(errorCode('import(1)')).toBe('UNKNOWN_FUNCTION')
    expect(errorCode('evaluate("2+2")')).toBe('UNKNOWN_FUNCTION')
    expect(errorCode('x.constructor')).toBe('FORBIDDEN_SYNTAX')
    expect(errorCode('constructor')).toBe('RESERVED_NAME')
    expect(errorCode('__proto__')).toBe('RESERVED_NAME')
    expect(errorCode('x = 5')).toBe('ASSIGNMENT')
    expect(errorCode('1; 2')).toBe('FORBIDDEN_SYNTAX')
  })
})