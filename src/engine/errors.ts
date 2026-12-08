/** Errors raised by the mathematical engine for invalid student input or unsupported forms. */
export class MathInputError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MathInputError'
  }
}
