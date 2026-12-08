import { Exact } from '../arithmetic/exact.ts'
import { Rational } from '../arithmetic/rational.ts'
import { MathInputError } from '../errors.ts'
import { LIMITS } from '../limits.ts'

export type Expr =
  | { type: 'num'; value: Exact }
  | { type: 'var'; name: string }
  | { type: 'add'; args: Expr[] }
  | { type: 'mul'; args: Expr[] }
  | { type: 'neg'; arg: Expr }
  | { type: 'div'; left: Expr; right: Expr }
  | { type: 'pow'; base: Expr; exp: Expr }
  | { type: 'sqrt'; arg: Expr }

type Token =
  | { kind: 'num'; value: string }
  | { kind: 'id'; value: string }
  | { kind: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { kind: 'sqrt' }
  | { kind: 'lp' }
  | { kind: 'rp' }

const FUNCTIONS = new Set(['sqrt'])

export function normaliseMathInput(input: string): string {
  return input
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[\u00d7\u22c5\u00b7\u2217*]/g, '*')
    .replace(/[\u00f7]/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\s+/g, '')
}

export function parseExpression(input: string): Expr {
  if (input.length > LIMITS.maxExpressionLength) {
    throw new MathInputError('This expression is longer than the supported limit.')
  }
  const source = normaliseMathInput(input)
  if (source.length === 0) throw new MathInputError('Enter a mathematical expression.')
  const tokens = insertImplicit(lex(source))
  if (tokens.length > LIMITS.maxTokens) {
    throw new MathInputError('This expression is more complicated than the supported limit.')
  }
  let index = 0
  let depth = 0

  const peek = (): Token | undefined => tokens[index]
  const eat = (): Token => {
    const token = tokens[index]
    if (!token) throw new MathInputError('The expression ended unexpectedly.')
    index += 1
    return token
  }

  const enter = () => {
    depth += 1
    if (depth > LIMITS.maxParseDepth) throw new MathInputError('This expression is nested too deeply.')
  }
  const leave = () => {
    depth -= 1
  }

  const parseAdd = (): Expr => {
    enter()
    let left = parseMul()
    while (true) {
      const op = peek()
      if (op?.kind !== 'op' || (op.value !== '+' && op.value !== '-')) break
      eat()
      const right = parseMul()
      left = op.value === '+' ? binaryAdd(left, right) : binaryAdd(left, { type: 'neg', arg: right })
    }
    leave()
    return left
  }

  const parseMul = (): Expr => {
    let left = parseFactor()
    while (true) {
      const op = peek()
      if (op?.kind !== 'op' || (op.value !== '*' && op.value !== '/')) break
      eat()
      const right = parseFactor()
      left = op.value === '*' ? binaryMul(left, right) : { type: 'div', left, right }
    }
    return left
  }

  const parseFactor = (): Expr => {
    const token = peek()
    if (token?.kind === 'op' && token.value === '+') {
      eat()
      return parseFactor()
    }
    if (token?.kind === 'op' && token.value === '-') {
      eat()
      return { type: 'neg', arg: parseFactor() }
    }
    if (token?.kind === 'sqrt') {
      eat()
      const argument = parsePrimary()
      let node: Expr = { type: 'sqrt', arg: argument }
      if (peek()?.kind === 'op' && (peek() as { value: string }).value === '^') {
        eat()
        node = { type: 'pow', base: node, exp: parseFactor() }
      }
      return node
    }
    let base = parsePrimary()
    if (peek()?.kind === 'op' && (peek() as { value: string }).value === '^') {
      eat()
      base = { type: 'pow', base, exp: parseFactor() }
    }
    return base
  }

  const parsePrimary = (): Expr => {
    const token = eat()
    if (token.kind === 'num') return { type: 'num', value: Exact.rational(Rational.parseDecimal(token.value)) }
    if (token.kind === 'id') {
      if (token.value === 'i') return { type: 'num', value: Exact.i() }
      if (/^[A-Za-z]$/.test(token.value)) return { type: 'var', name: token.value }
      if (FUNCTIONS.has(token.value)) {
        if (peek()?.kind !== 'lp') throw new MathInputError(`Use ${token.value}(...) for this function.`)
        eat()
        const argument = parseAdd()
        if (peek()?.kind !== 'rp') throw new MathInputError('A closing parenthesis is missing.')
        eat()
        return { type: 'sqrt', arg: argument }
      }
      throw new MathInputError(`“${token.value}” is not part of the supported mathematical grammar.`)
    }
    if (token.kind === 'lp') {
      const expression = parseAdd()
      if (peek()?.kind !== 'rp') throw new MathInputError('A closing parenthesis is missing.')
      eat()
      return expression
    }
    throw new MathInputError('The expression could not be read. Check the symbols and parentheses.')
  }

  const expression = parseAdd()
  if (index !== tokens.length) throw new MathInputError('Some of this expression could not be read.')
  return expression
}

export function evaluateConstant(expression: Expr): Exact {
  switch (expression.type) {
    case 'num':
      return expression.value
    case 'var':
      throw new MathInputError('This answer should be a number, not an expression in a variable.')
    case 'neg':
      return evaluateConstant(expression.arg).neg()
    case 'add':
      return expression.args.reduce((sum, part) => sum.add(evaluateConstant(part)), Exact.zero())
    case 'mul':
      return expression.args.reduce((product, part) => product.mul(evaluateConstant(part)), Exact.one())
    case 'div':
      return evaluateConstant(expression.left).div(evaluateConstant(expression.right))
    case 'pow': {
      const exponent = evaluateConstant(expression.exp)
      if (!exponent.isInteger()) throw new MathInputError('Only integer powers are supported.')
      const power = exponent.asRational().toBigInt()
      if (power < 0n || power > BigInt(LIMITS.maxExponent)) {
        throw new MathInputError('That power is outside the supported range.')
      }
      let result = Exact.one()
      let base = evaluateConstant(expression.base)
      let remaining = power
      while (remaining > 0n) {
        if (remaining % 2n === 1n) result = result.mul(base)
        remaining /= 2n
        if (remaining > 0n) base = base.mul(base)
      }
      return result
    }
    case 'sqrt':
      return evaluateConstant(expression.arg).sqrt()
  }
}

export function evaluateInput(input: string): Exact {
  return evaluateConstant(parseExpression(input))
}

function binaryAdd(left: Expr, right: Expr): Expr {
  return { type: 'add', args: [left, right] }
}

function binaryMul(left: Expr, right: Expr): Expr {
  return { type: 'mul', args: [left, right] }
}

function lex(source: string): Token[] {
  const tokens: Token[] = []
  let index = 0
  while (index < source.length) {
    const char = source[index]
    if (!char) break
    if (char === '+') tokens.push({ kind: 'op', value: '+' })
    else if (char === '-') tokens.push({ kind: 'op', value: '-' })
    else if (char === '*') tokens.push({ kind: 'op', value: '*' })
    else if (char === '/') tokens.push({ kind: 'op', value: '/' })
    else if (char === '^') tokens.push({ kind: 'op', value: '^' })
    else if (char === '(') tokens.push({ kind: 'lp' })
    else if (char === ')') tokens.push({ kind: 'rp' })
    else if (char === '√') tokens.push({ kind: 'sqrt' })
    else if (/[0-9.]/.test(char)) {
      let value = char
      index += 1
      while (index < source.length && /[0-9.]/.test(source[index] ?? '')) {
        value += source[index]
        index += 1
      }
      if (!/^\d+(\.\d+)?$/.test(value) || value.replace(/\D/g, '').length > LIMITS.maxIntegerDigits) {
        throw new MathInputError(`“${value}” is not a supported number.`)
      }
      tokens.push({ kind: 'num', value })
      continue
    } else if (/[A-Za-z]/.test(char)) {
      if (source.startsWith('sqrt', index) && !/[A-Za-z]/.test(source[index + 4] ?? '')) {
        tokens.push({ kind: 'id', value: 'sqrt' })
        index += 4
        continue
      }
      tokens.push({ kind: 'id', value: char })
      index += 1
      continue
    } else {
      throw new MathInputError(`The symbol “${char}” is not supported.`)
    }
    index += 1
  }
  return tokens
}

function insertImplicit(tokens: Token[]): Token[] {
  const result: Token[] = []
  for (const token of tokens) {
    const previous = result[result.length - 1]
    if (previous && canJoin(previous, token)) result.push({ kind: 'op', value: '*' })
    result.push(token)
  }
  return result
}

function canJoin(left: Token, right: Token): boolean {
  const leftAtom = left.kind === 'num' || left.kind === 'id' || left.kind === 'rp'
  const rightAtom = right.kind === 'num' || right.kind === 'id' || right.kind === 'lp' || right.kind === 'sqrt'
  if (!leftAtom || !rightAtom) return false
  if (left.kind === 'id' && left.value === 'sqrt' && right.kind === 'lp') return false
  if (left.kind === 'num' && right.kind === 'num') return false
  return true
}
