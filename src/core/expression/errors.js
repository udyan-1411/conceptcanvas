// A custom error type that carries a machine-readable `code`
// (for tests and the UI) next to the human-readable `message`.

export class ExpressionError extends Error {
  constructor(code, message, position = null) {
    super(message)
    this.name = 'ExpressionError'
    this.code = code
    this.position = position // character position for syntax errors, otherwise null
  }
}