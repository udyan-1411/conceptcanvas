import { parse } from 'mathjs'
import { MAX_EXPRESSION_LENGTH } from './allowed.js'
import { ExpressionError } from './errors.js'
import { validateTree } from './validate.js'

/**
 * Turns text such as "A*sin(w*x+p)" into a checked, compiled expression.
 *
 * Never throws for bad user input. It returns one of:
 *   { ok: true,  expression: { source, variable, parameters, tex, compiled } }
 *   { ok: false, error: { code, message, position } }
 */
export function parseExpression(source, { variable = 'x' } = {}) {
  try {
    if (typeof source !== 'string' || source.trim() === '') {
      throw new ExpressionError('EMPTY', 'Enter an expression, for example sin(x).')
    }
    if (source.length > MAX_EXPRESSION_LENGTH) {
      throw new ExpressionError('TOO_LONG', `Expressions can be at most ${MAX_EXPRESSION_LENGTH} characters long.`)
    }

    let tree
    try {
      tree = parse(source)
    } catch (err) {
      // Math.js appends "(char 5)" to its messages; we remove it and keep the position separately.
      const message = String(err.message).replace(/\s*\(char \d+\)\s*$/, '')
      throw new ExpressionError('SYNTAX', message, err.char ?? null)
    }

    const { parameters } = validateTree(tree, variable)

    return {
      ok: true,
      expression: {
        source,
        variable,
        parameters,
        tex: tree.toTex(), // for displaying the equation with KaTeX later
        compiled: tree.compile(),
      },
    }
  } catch (err) {
    if (err instanceof ExpressionError) {
      return { ok: false, error: { code: err.code, message: err.message, position: err.position } }
    }
    console.error('Unexpected error while parsing expression:', err)
    return { ok: false, error: { code: 'INTERNAL', message: 'Something went wrong while reading this expression.', position: null } }
  }
}