// The "allow-list": the only things a user's expression may contain.
// Anything not listed here is rejected. This is the heart of our security.

export const MAX_EXPRESSION_LENGTH = 200

// Named constants. Anything else that is not the variable is a parameter.
export const ALLOWED_CONSTANTS = new Set(['pi', 'e', 'tau'])

// Names that can never be parameters.
export const RESERVED_NAMES = new Set(['Infinity', 'NaN', 'undefined', 'null', 'true', 'false'])

// Allowed functions, as: name -> [minimum arguments, maximum arguments]
export const ALLOWED_FUNCTIONS = new Map([
  ['sin', [1, 1]], ['cos', [1, 1]], ['tan', [1, 1]],
  ['sec', [1, 1]], ['csc', [1, 1]], ['cot', [1, 1]],
  ['asin', [1, 1]], ['acos', [1, 1]], ['atan', [1, 1]], ['atan2', [2, 2]],
  ['sinh', [1, 1]], ['cosh', [1, 1]], ['tanh', [1, 1]],
  ['asinh', [1, 1]], ['acosh', [1, 1]], ['atanh', [1, 1]],
  ['exp', [1, 1]],
  ['log', [1, 2]], // log(x) is the natural log; log(x, base) is also allowed
  ['log10', [1, 1]], ['log2', [1, 1]],
  ['sqrt', [1, 1]], ['cbrt', [1, 1]],
  ['abs', [1, 1]], ['sign', [1, 1]],
  ['floor', [1, 1]], ['ceil', [1, 1]], ['round', [1, 2]],
  ['mod', [2, 2]],
  ['min', [1, Infinity]], ['max', [1, Infinity]],
])

export const ALLOWED_BINARY_OPERATORS = new Set(['+', '-', '*', '/', '^'])
export const ALLOWED_UNARY_OPERATORS = new Set(['+', '-'])