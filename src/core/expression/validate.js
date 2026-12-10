import {
  ALLOWED_BINARY_OPERATORS,
  ALLOWED_CONSTANTS,
  ALLOWED_FUNCTIONS,
  ALLOWED_UNARY_OPERATORS,
  RESERVED_NAMES,
} from './allowed.js'
import { ExpressionError } from './errors.js'

// Letters (including Greek, e.g. θ), digits and underscores; cannot start with a digit.
const VALID_NAME = /^[\p{L}_][\p{L}\p{N}_]*$/u

// If someone writes "Asin(...)", suggest "A*sin(...)".
function multiplicationHint(name) {
  const functionNames = [...ALLOWED_FUNCTIONS.keys()].sort((a, b) => b.length - a.length)
  for (const fn of functionNames) {
    if (name.length > fn.length && name.endsWith(fn)) {
      const prefix = name.slice(0, -fn.length)
      return `Did you mean ${prefix}*${fn}(...)? `
    }
  }
  return ''
}
const ALIASES = { ln: 'log', lg: 'log10', arcsin: 'asin', arccos: 'acos', arctan: 'atan' }

// "ln" -> "log", "Sin" -> "sin". Returns '' when there is no obvious intended function.
function suggestSpelling(name) {
  if (Object.hasOwn(ALIASES, name)) return ALIASES[name]
  const lower = name.toLowerCase()
  return lower !== name && ALLOWED_FUNCTIONS.has(lower) && !multiplicationHint(name) ? lower : ''
}
/**
 * Walks the parsed expression tree and checks that every node is allowed.
 * It is "default deny": any node type not handled below is rejected.
 *
 * Returns { parameters } : the parameter names, in order of first appearance.
 * Throws ExpressionError if anything is not allowed.
 */
export function validateTree(tree, variable = 'x') {
  const parameters = []

  function visit(node) {
    switch (node.type) {
      case 'ConstantNode':
        if (typeof node.value !== 'number') {
          throw new ExpressionError('FORBIDDEN_SYNTAX', 'Only numbers are allowed as constants.')
        }
        return

      case 'SymbolNode':
        visitSymbol(node.name)
        return

      case 'ParenthesisNode':
        visit(node.content)
        return

      case 'OperatorNode': {
        const allowed = node.args.length === 1 ? ALLOWED_UNARY_OPERATORS : ALLOWED_BINARY_OPERATORS
        if (!allowed.has(node.op)) {
          throw new ExpressionError('FORBIDDEN_OPERATOR', `The operator "${node.op}" is not supported.`)
        }
        node.args.forEach(visit)
        return
      }

      case 'FunctionNode':
        visitFunction(node)
        return

      case 'AssignmentNode':
      case 'FunctionAssignmentNode':
        throw new ExpressionError(
          'ASSIGNMENT',
          'Write only the expression itself (for example 2*x+1), not "y = ..." or "f(x) = ...".',
        )

      default:
        throw new ExpressionError('FORBIDDEN_SYNTAX', `This kind of syntax is not supported (${node.type}).`)
    }
  }

  function visitSymbol(name) {
    if (name === variable || ALLOWED_CONSTANTS.has(name)) return

    if (ALLOWED_FUNCTIONS.has(name)) {
      throw new ExpressionError('FUNCTION_AS_VARIABLE', `"${name}" is a function. Write it with brackets, like ${name}(${variable}).`)
    }
    if (RESERVED_NAMES.has(name) || name in Object.prototype) {
      throw new ExpressionError('RESERVED_NAME', `"${name}" is a reserved name and cannot be used.`)
    }
    if (!VALID_NAME.test(name)) {
      throw new ExpressionError('INVALID_NAME', `"${name}" is not a valid name.`)
    }
    if (!parameters.includes(name)) parameters.push(name)
  }

  function visitFunction(node) {
    if (node.fn.type !== 'SymbolNode') {
      throw new ExpressionError('FORBIDDEN_SYNTAX', 'Only named functions such as sin(x) can be called.')
    }
    const name = node.fn.name
    const arity = ALLOWED_FUNCTIONS.get(name)

    if (!arity) {
      const spelling = suggestSpelling(name)
      throw new ExpressionError(
        'UNKNOWN_FUNCTION',
        spelling
          ? `Unknown function "${name}". Did you mean ${spelling}(...)?`
          : `Unknown function "${name}". ${multiplicationHint(name)}` +
              `To multiply, write ${name}*(...) with an explicit *.`,
      )
    }
    const [min, max] = arity
    const count = node.args.length
    if (count < min || count > max) {
      const expected = min === max ? `${min}` : max === Infinity ? `at least ${min}` : `${min} to ${max}`
      throw new ExpressionError('BAD_ARGUMENT_COUNT', `${name} expects ${expected} argument(s), but got ${count}.`)
    }
    node.args.forEach(visit)
  }

  visit(tree)
  return { parameters }
}