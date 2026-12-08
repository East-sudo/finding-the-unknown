import type { Chapter, Course } from '../types/course.ts'

const chapters: Chapter[] = [
  {
    id: 'nature',
    number: 1,
    title: 'The nature of the mathematical problem',
    summary: 'Two constraints can determine a pair of numbers. One constraint cannot.',
    concepts: ['constraints'],
    sections: [
      {
        id: 'known-unknown',
        title: 'Known and unknown quantities',
        blocks: [
          { type: 'p', text: 'A quantity is unknown when its value is not yet named, not when it is arbitrary. In this course the unknowns are two numbers, called $a$ and $b$. The letters are names. They do not by themselves say whether the numbers are positive, whole, or even real.' },
          { type: 'p', text: 'A known quantity is data. The sum $S$ and the product $P$ will be known. The work is to recover $a$ and $b$ from those data, to check the recovery, and to decide whether another pair could have produced the same data.' },
          { type: 'callout', tone: 'definition', title: 'The two equations', text: 'The whole course is about the simultaneous constraints $a + b = S$ and $ab = P$. The symbol $S$ names the sum. The symbol $P$ names the product. The equations say that the pair meets both conditions at once.' },
        ],
      },
      {
        id: 'constraints',
        title: 'Why one constraint is not enough',
        blocks: [
          { type: 'p', text: 'Suppose only $a + b = 11$ is known. Choosing $a = 2$ forces $b = 9$. Choosing $a = 4$ forces $b = 7$. Choosing $a = 5.5$ forces $b = 5.5$. Each choice satisfies the sum. The sum is one constraint and it leaves one free choice. A single equation in two unknowns does not determine the unknowns.' },
          { type: 'p', text: 'The product is a second constraint. It does not politely agree with every pair that already has the right sum. The pair 2 and 9 multiplies to 18, not to 24. The pair 5 and 6 multiplies to 30. Satisfying the sum and satisfying the product are independent demands. That is why guessing a pair which adds correctly can still fail, and why a method has to serve both demands at once.' },
          { type: 'p', text: 'A candidate is a pair someone proposes. A verified solution is a pair that has been substituted back into both equations. Verification is not pedantry: two different-looking expressions can be proposed, and only substitution shows whether both constraints hold. Later, the discriminant will also show whether any other real pair could work.' },
          { type: 'model', model: 'constraint-explorer' },
          { type: 'question', id: 'q-concept-01' },
          { type: 'question', id: 'q-p01' },
        ],
      },
    ],
  },
  {
    id: 'enumeration',
    number: 2,
    title: 'Systematic enumeration and elimination',
    summary: 'When the product is a positive integer, its factor pairs can be listed completely.',
    concepts: ['factor-pairs', 'divisibility', 'square-root-bound'],
    sections: [
      {
        id: 'factors',
        title: 'Factors, primes and pairs',
        blocks: [
          { type: 'p', text: 'A positive factor of a positive integer $P$ is a positive integer that divides $P$ exactly. A factor pair is two positive integers whose product is $P$. Multiplication is commutative, so 3 × 8 and 8 × 3 are the same unordered pair. Listing both would double-count, not discover a new solution.' },
          { type: 'p', text: 'A prime number is an integer greater than 1 with no positive factor other than 1 and itself. A composite number is an integer greater than 1 that is not prime. The number 1 is neither: it has only one positive divisor, so it fails the definition of prime, and it has no factorisation into smaller integers greater than 1, so it is not composite. Zero is different again. Every integer divides 0, so 0 has no finite list of positive factor pairs. It is kept out of the enumeration.' },
          { type: 'model', model: 'factor-array' },
          { type: 'model', model: 'prime-tree' },
        ],
      },
      {
        id: 'stopping-rule',
        title: 'The square-root stopping rule',
        blocks: [
          { type: 'p', text: 'An enumeration is complete only when every pair that exists has been considered, and a stopping rule says why no further pair is hiding. The rule is not “stop when you feel you have enough”.' },
          { type: 'proof', title: 'Every positive pair has a factor at or below √P', steps: [
            { title: 'Order the pair', text: 'Let $P$ be a positive integer and let $a$ and $b$ be positive integers with $ab = P$ and $a \\le b$.' },
            { title: 'Compare squares', text: 'Because $a \\le b$ and $a$ is positive, multiplying by $a$ preserves the inequality: $a^2 \\le ab$.', latex: 'a^2 \\le ab = P' },
            { title: 'Take square roots', text: 'The positive square root is an increasing function, so $a \\le \\sqrt{P}$. The largest integer that must be tested is the greatest integer not exceeding $\\sqrt{P}$.', latex: 'a \\le \\sqrt{P}' },
            { title: 'Why the bound is enough', text: 'Any factor larger than $\\sqrt{P}$ is the partner of a smaller factor already tested. Continuing past the bound only reverses pairs. A square pair such as $6 \\times 6$ appears once, when $a = b = \\sqrt{P}$.' },
          ] },
          { type: 'model', model: 'factor-pair-explorer' },
          { type: 'elimination' },
          { type: 'question', id: 'q-concept-02' },
          { type: 'question', id: 'q-multi-1' },
        ],
      },
    ],
  },
  {
    id: 'patterns',
    number: 3,
    title: 'Hidden numerical patterns',
    summary: 'For a fixed positive product, the sum is smallest when the numbers are equal.',
    concepts: ['area-perimeter'],
    sections: [
      {
        id: 'rectangle',
        title: 'Area, perimeter and difference',
        blocks: [
          { type: 'p', text: 'If $a$ and $b$ are the side lengths of a rectangle, the product $ab$ is the area and the sum $a + b$ is half the perimeter. Fixing the area does not fix the shape. A long thin rectangle and a square can have the same area and very different perimeters.' },
          { type: 'p', text: 'The algebraic link is an identity, true whenever the symbols name numbers:' },
          { type: 'math', latex: 'S^2 = (a - b)^2 + 4P' },
          { type: 'p', text: 'It comes from expanding $S^2 = (a + b)^2 = a^2 + 2ab + b^2$ and $(a - b)^2 = a^2 - 2ab + b^2$, then adding the second to $4ab$ or rearranging the first. If $P$ is a fixed positive number and $a$ and $b$ are positive, then $(a - b)^2$ is at least zero. The sum $S$ is therefore at least $2\\sqrt{P}$, with equality exactly when $a = b$. The square is the rectangle of least perimeter for a given area. Moving the side lengths apart increases the sum.' },
          { type: 'model', model: 'constant-area' },
          { type: 'model', model: 'sum-dimension-graph' },
        ],
      },
      {
        id: 'am-gm',
        title: 'The arithmetic–geometric mean inequality',
        blocks: [
          { type: 'p', text: 'The same inequality can be written for any positive real numbers, not only for the sides of a rectangle. The arithmetic mean is $(a + b)/2$. The geometric mean is $\\sqrt{ab}$. The identity $(\\sqrt{a} - \\sqrt{b})^2 \\ge 0$ expands to $a + b \\ge 2\\sqrt{ab}$, which is the AM–GM inequality. Equality holds precisely when $\\sqrt{a} = \\sqrt{b}$, that is when $a = b$.' },
          { type: 'model', model: 'am-gm' },
          { type: 'question', id: 'q-concept-03' },
        ],
      },
    ],
  },
  {
    id: 'signs',
    number: 4,
    title: 'Negative numbers and sign deduction',
    summary: 'The product decides whether the signs agree. The sum decides which magnitude is larger.',
    concepts: ['sign-deduction'],
    sections: [
      {
        id: 'sign-cases',
        title: 'What the signs are forced to do',
        blocks: [
          { type: 'p', text: 'The sign of a product is determined by the signs of the factors. A positive product means the two numbers have the same sign: both positive, or both negative. A negative product means they have opposite signs. This is not an extra rule bolted on afterwards. It is what multiplication of signed numbers means.' },
          { type: 'p', text: 'If the signs differ, the sum has the sign of the number with the greater absolute value, because that number contributes more to the sum than the other takes away. If the absolute values are equal and the signs differ, the sum is zero. If the product is zero, at least one number is zero, and the language of “same sign” or “opposite sign” no longer classifies the pair.' },
          { type: 'list', items: [
            'Positive sum and positive product: both numbers positive.',
            'Negative sum and positive product: both numbers negative.',
            'Positive sum and negative product: opposite signs, and the positive number has greater magnitude.',
            'Negative sum and negative product: opposite signs, and the negative number has greater magnitude.',
            'Zero sum: the numbers are equal in magnitude and opposite in sign, so the product is negative or both are zero.',
            'Zero product: at least one number is zero. The other is the sum.',
          ] },
          { type: 'callout', tone: 'caution', title: 'Signs do not guarantee existence', text: 'The sign conditions are necessary for real numbers, but they are not sufficient. Sum 10 and product 26 ask for the same sign and a positive sum, yet the discriminant is negative. No real pair exists. Sign deduction narrows the search. It does not replace the discriminant.' },
          { type: 'model', model: 'sign-explorer' },
          { type: 'question', id: 'q-p04' },
          { type: 'question', id: 'q-p05' },
          { type: 'question', id: 'q-p08' },
        ],
      },
    ],
  },
  {
    id: 'direct',
    number: 5,
    title: 'The direct mathematical method',
    summary: 'The sum and the product determine the square of the difference, and then the two numbers.',
    concepts: ['identities', 'midpoint', 'direct-method'],
    sections: [
      {
        id: 'derivation',
        title: 'From the two squares to the formula',
        blocks: [
          { type: 'p', text: 'Start from the constraints $a + b = S$ and $ab = P$. The square of a sum is an identity: $(a + b)^2 = a^2 + 2ab + b^2$. The square of a difference is the companion identity $(a - b)^2 = a^2 - 2ab + b^2$. Nothing here has used the particular values of $S$ and $P$. The identities are true before the problem is specialised.' },
          { type: 'p', text: 'Subtract them. The terms $a^2$ and $b^2$ cancel. The cross terms are $+2ab$ in the first identity and $-2ab$ in the second, so their difference is $4ab$. That is why $(a + b)^2 - (a - b)^2 = 4ab$. Rearrangement gives $(a - b)^2 = (a + b)^2 - 4ab$. Substitution is now legitimate, because $a + b$ and $ab$ are known: $(a - b)^2 = S^2 - 4P$.' },
          { type: 'p', text: 'For real numbers, a square is non-negative, so real solutions require $D = S^2 - 4P \\ge 0$. Then $|a - b| = \\sqrt{D}$. The numbers lie equally far from their midpoint. The midpoint is $S/2$, because if the numbers are $m - r$ and $m + r$ their sum is $2m$. Taking $r = \\sqrt{D}/2$ gives' },
          { type: 'math', latex: 'a = \\dfrac{S + \\sqrt{S^2 - 4P}}{2},\\qquad b = \\dfrac{S - \\sqrt{S^2 - 4P}}{2}' },
          { type: 'p', text: 'Here $a$ denotes the larger real number when there are two. The division by two is not optional. Adding the square root to the sum produces twice the larger number. For $S = 11$ and $P = 24$, $D = 121 - 96 = 25$, the difference is 5, the midpoint is $5.5$, and the numbers are 8 and 3.' },
          {
            type: 'proof',
            title: 'The direct formula, in order',
            steps: [
              { title: 'The two square identities', text: 'Expand from the distributive law. These are identities: they hold for every pair of real numbers, independently of the constraints.', latex: '(a+b)^2 = a^2 + 2ab + b^2,\\qquad (a-b)^2 = a^2 - 2ab + b^2' },
              { title: 'Subtract', text: 'The squares of a and of b cancel. The cross terms differ by sign, so +2ab − (−2ab) = 4ab.', latex: '(a+b)^2 - (a-b)^2 = 4ab' },
              { title: 'Rearrange and substitute', text: 'Move the difference square to the left and replace the known sum and product. The result is the square of the difference, not yet the difference itself.', latex: '(a-b)^2 = S^2 - 4P' },
              { title: 'Take the non-negative root', text: 'A real square cannot be negative. When D ≥ 0, the absolute difference is the non-negative square root. The sign of a − b is a choice of order, so the unordered pair is what the constraints determine.', latex: '|a-b| = \\sqrt{S^2 - 4P}' },
              { title: 'Recover each number', text: 'The midpoint is half the sum. Add and subtract half the absolute difference, which is the same as adding and subtracting the square root and then dividing by two.', latex: 'a,b = \\dfrac{S \\pm \\sqrt{S^2 - 4P}}{2}' },
            ],
          },
          { type: 'model', model: 'squared-identity' },
          { type: 'model', model: 'identity-comparison' },
          { type: 'model', model: 'midpoint-explorer' },
          { type: 'model', model: 'direct-solution' },
        ],
      },
      {
        id: 'worked-examples',
        title: 'Worked examples',
        blocks: [
          { type: 'example', title: 'Two positive integers', prompt: 'Sum 11, product 24.', steps: [{ text: 'D = 121 − 96 = 25.', latex: '\\sqrt{D} = 5' }, { text: 'The numbers are (11 ± 5)/2.' }], conclusion: '8 and 3. Both constraints check: 8 + 3 = 11 and 8 × 3 = 24.' },
          { type: 'example', title: 'Two negative integers', prompt: 'Sum −13, product 36.', steps: [{ text: 'A positive product with a negative sum means both numbers are negative.', latex: 'D = 169 - 144 = 25' }], conclusion: '(−13 ± 5)/2 gives −4 and −9.' },
          { type: 'example', title: 'Opposite signs', prompt: 'Sum 5, product −24.', steps: [{ text: 'The product is negative, so the signs differ. The positive sum says the positive number has greater magnitude.', latex: 'D = 25 + 96 = 121' }], conclusion: '(5 ± 11)/2 gives 8 and −3.' },
          { type: 'example', title: 'Equal numbers, zero, and a fraction', prompt: 'Compare three small cases.', steps: [{ text: 'Sum 14 and product 49 give D = 0, so both numbers are 7.' }, { text: 'Sum 8 and product 0 give 8 and 0.' }, { text: 'Sum 0 and product 0 give 0 and 0.' }, { text: 'Sum 2 and product 3/4 give D = 1, so the numbers are 3/2 and 1/2.' }], conclusion: 'Equal numbers, a zero factor and rational non-integers are the same formula, not special tricks.' },
          { type: 'example', title: 'An irrational pair and a large integer pair', prompt: 'Sum 7 and product 11; then sum 1000 and product 249999.', steps: [{ text: 'D = 49 − 44 = 5, which is not a square.', latex: '\\dfrac{7 \\pm \\sqrt{5}}{2}' }, { text: 'D = 1,000,000 − 999,996 = 4.', latex: '\\dfrac{1000 \\pm 2}{2}' }], conclusion: 'The first pair stays exact as (7 ± √5)/2. The second pair is 501 and 499. A rounded decimal is an approximation, not a replacement for the exact form.' },
          { type: 'question', id: 'q-p11' },
          { type: 'question', id: 'q-p12' },
          { type: 'question', id: 'q-error-01' },
        ],
      },
    ],
  },
  {
    id: 'discriminant',
    number: 6,
    title: 'The discriminant',
    summary: 'D = S² − 4P classifies the pair and, for integers, often decides whether the pair is integral.',
    concepts: ['discriminant', 'number-classification', 'complex-numbers'],
    sections: [
      {
        id: 'meaning',
        title: 'What the discriminant knows',
        blocks: [
          { type: 'p', text: 'The number $D = S^2 - 4P$ is called the discriminant because it discriminates among cases. From the derivation, $D = (a - b)^2$ whenever $a$ and $b$ are the two numbers. That single fact explains the three cases. If $D > 0$, the numbers differ by a positive real amount, so there are two distinct real values. If $D = 0$, the difference is zero and the value $S/2$ is repeated. If $D < 0$, a real square would be negative, which is impossible, so there is no real solution.' },
          { type: 'p', text: 'When $S$ and $P$ are integers, the solutions are integers exactly when $D$ is the square of an integer $k$ of the same parity as $S$. The proof is short. From $S^2 - k^2 = 4P$, $S^2 - k^2$ is divisible by 4. Squares modulo 4 are 0 or 1, and their difference is divisible by 4 only if $S$ and $k$ are both even or both odd: they have the same parity. Then $S + k$ and $S - k$ are both even, so dividing by 2 produces integers. If $D$ is positive but not a perfect square, the square root is irrational and the solutions are irrational. A positive integer discriminant is not, by itself, a promise of integer solutions.' },
          { type: 'model', model: 'discriminant-lab' },
          { type: 'model', model: 'parameter-space' },
          { type: 'question', id: 'q-concept-04' },
          { type: 'question', id: 'q-n02' },
        ],
      },
      {
        id: 'number-sets',
        title: 'Kinds of number, and an optional complex extension',
        blocks: [
          { type: 'p', text: 'Integers sit inside the rational numbers, which sit inside the real numbers, which sit inside the complex numbers. Each inclusion is proper. $1/2$ is rational but not an integer. $\\sqrt{5}$ is real but not rational. $3 + 2i$ is complex but not real. Classifying a solution means naming the smallest of these sets that contains it, when that is the question being asked.' },
          { type: 'model', model: 'number-classification' },
          { type: 'callout', tone: 'note', title: 'Extension, not core GCSE', text: 'If D is negative one may still write (S ± i√(−D))/2, using i² = −1. For S = 6 and P = 13 this produces 3 ± 2i. The complex plane shows the conjugates. None of this is required for the GCSE argument that there is no real solution.' },
          { type: 'model', model: 'complex-plane' },
          { type: 'question', id: 'q-choice-12' },
        ],
      },
    ],
  },
  {
    id: 'quadratic',
    number: 7,
    title: 'The connection with quadratic equations',
    summary: 'The unknown numbers are the roots of one quadratic, and the quadratic formula is the same method.',
    concepts: ['quadratic-roots', 'completing-square', 'vieta'],
    sections: [
      {
        id: 'same-equation',
        title: 'Both unknowns are roots',
        blocks: [
          { type: 'p', text: 'From $a + b = S$, rearrange to $b = S - a$. Substitute into the product: $a(S - a) = P$. Expand and rearrange: $a^2 - Sa + P = 0$. The same algebra with the letters swapped shows that $b$ satisfies the same equation. The two unknown numbers are the two roots of $x^2 - Sx + P = 0$. This is why a method for pairs and a method for quadratic equations are not two subjects. They are one structure read in two directions.' },
          { type: 'p', text: 'Completing the square derives the general formula without skipping the middle. For $x^2 + bx + c = 0$, move $c$, add $(b/2)^2$ to both sides, and the left side is $(x + b/2)^2$. For $Ax^2 + Bx + C = 0$ with $A \\ne 0$, divide by $A$ first, or complete the square after factoring $A$ from the terms that contain $x$. The result is' },
          { type: 'math', latex: 'x = \\dfrac{-B \\pm \\sqrt{B^2 - 4AC}}{2A}' },
          { type: 'p', text: 'Now substitute $A = 1$, $B = -S$ and $C = P$. Then $-B = S$ and $B^2 - 4AC = S^2 - 4P$. The quadratic formula becomes the sum-and-product formula exactly, not approximately. The axis of symmetry of $y = x^2 - Sx + P$ is $x = S/2$, the midpoint. The turning-point height is $-D/4$.' },
          { type: 'model', model: 'quadratic-graph' },
          { type: 'model', model: 'completing-square' },
        ],
      },
      {
        id: 'vieta',
        title: "Vieta's formulas",
        blocks: [
          { type: 'p', text: 'For $Ax^2 + Bx + C = 0$, divide by $A$ and compare with $x^2 - (\\text{sum})x + \\text{product} = 0$. The sum of the roots is $-B/A$ and the product is $C/A$. These relationships can be read without solving. They are the reason the coefficient of $x$ and the constant term in a monic quadratic are so informative: they are the sum and product of the roots, up to a sign that must be watched.' },
          { type: 'question', id: 'q-concept-08' },
          { type: 'question', id: 'q-n20' },
        ],
      },
    ],
  },
  {
    id: 'factorisation',
    number: 8,
    title: 'Applying the method to factorisation',
    summary: 'Factorising a quadratic is recovering bracket constants from a sum and a product.',
    concepts: ['monic-factorisation', 'non-monic-factorisation', 'common-factors', 'bracket-roots'],
    sections: [
      {
        id: 'expansion',
        title: 'Why the coefficients are a sum and a product',
        blocks: [
          { type: 'p', text: 'Expand $(x + a)(x + b) = x^2 + (a + b)x + ab$. The coefficient of $x$ is the sum of the bracket constants. The constant term is their product. Factorising $x^2 + Sx + P$ is therefore the original problem: find bracket constants with sum $S$ and product $P$. The letters $a$ and $b$ here are constants in brackets, not the roots.' },
          { type: 'callout', tone: 'caution', title: 'Brackets are not roots', text: '(x + 3)(x + 8) has bracket constants 3 and 8. The equation (x + 3)(x + 8) = 0 has roots −3 and −8. The sign changes because a factor x + 3 is zero when x = −3. Confusing the two is the most common algebraic slip in this chapter.' },
          { type: 'model', model: 'algebra-grid' },
          { type: 'model', model: 'reverse-factorisation' },
          { type: 'question', id: 'q-concept-06' },
          { type: 'question', id: 'q-alg-01' },
        ],
      },
      {
        id: 'cases',
        title: 'The cases worth distinguishing',
        blocks: [
          { type: 'p', text: 'A positive monic quadratic such as $x^2 + 11x + 24$ has positive bracket constants when it factors. A negative middle coefficient, as in $x^2 - 13x + 36$, means the bracket constants are both negative if the constant term is positive. A negative constant term, as in $x^2 + 5x - 24$, forces opposite signs. A perfect square such as $x^2 + 12x + 36 = (x + 6)^2$ is the repeated case $D = 0$. A difference of squares $x^2 - 49 = (x - 7)(x + 7)$ is the zero-sum case.' },
          { type: 'p', text: 'Some quadratics do not factorise over the integers. $x^2 + x + 1$ has discriminant $-3$. It has no integer bracket constants, and it has no real linear factors either. Others factorise over the reals with irrational constants, such as $x^2 - 2 = (x - \\sqrt{2})(x + \\sqrt{2})$, but not over the integers. “Does not factorise” is ambiguous until one says over which numbers.' },
          { type: 'p', text: 'A non-monic quadratic may have a common factor in all three coefficients, as in $3x^2 + 21x + 30 = 3(x^2 + 7x + 10) = 3(x + 2)(x + 5)$. Leaving $(3x + 6)(x + 5)$ is equivalent but not complete: the bracket $3x + 6$ still contains a common factor. Factorisation by grouping is the same idea as the AC method. For $Ax^2 + Bx + C$, find integers that add to $B$ and multiply to $AC$, rewrite the middle term as that sum, group, and extract the shared bracket. The order of the two middle integers does not matter. For $6x^2 + 11x + 3$, the split 9 and 2 gives $(2x + 3)(3x + 1)$.' },
          { type: 'model', model: 'ac-method' },
          { type: 'question', id: 'q-alg-06' },
          { type: 'question', id: 'q-alg-08' },
          { type: 'question', id: 'q-error-03' },
        ],
      },
    ],
  },
  {
    id: 'strategies',
    number: 9,
    title: 'Comparing mathematical strategies',
    summary: 'A method is chosen because of the structure of the problem, not because it is fashionable.',
    concepts: ['strategy'],
    sections: [
      {
        id: 'choice',
        title: 'What each method is for',
        blocks: [
          { type: 'p', text: 'Trial and error proposes a pair and checks it. It can find an answer and cannot, by itself, prove that the list is finished. Systematic enumeration repairs that when the integer factor list is short: the square-root bound makes the list finite and complete. Elimination is enumeration with the sum used as a filter. Sign deduction reduces the list before any arithmetic, and it is essential when the product is negative. Prime factorisation rebuilds pairs from primes when the integer is awkward but not enormous.' },
          { type: 'p', text: 'Pattern recognition notices a difference of squares, a perfect square, or a common factor. Sum-and-difference reasoning, the direct square-root formula, is efficient when the product is large, when the solution may be irrational, or when a proof of uniqueness is required. The quadratic formula is that same method after the polynomial has been written in general coefficients. A negative discriminant ends the search for real factors. A non-monic quadratic calls for a common factor first, then the AC method or the formula.' },
          { type: 'p', text: 'Enumeration is quicker for sum 11 and product 24. Direct deduction is quicker for sum 1000 and product 249999, where $D = 4$. Several choices can be defensible. The error is to treat a slow method as invalid, or a fast method as a proof when its hypotheses were never checked.' },
          { type: 'model', model: 'strategy-selector' },
          { type: 'question', id: 'q-choice-11' },
        ],
      },
    ],
  },
  {
    id: 'practice',
    number: 10,
    title: 'Practice and assessment',
    summary: 'Practice is varied on purpose. An incorrect answer is information about a step, not a verdict on ability.',
    concepts: ['strategy'],
    sections: [
      {
        id: 'how-to-practise',
        title: 'How the practice is organised',
        blocks: [
          { type: 'p', text: 'The practice centre mixes authored questions with questions generated from a known pair, so every generated problem has a solution that was built before it was shown. Difficulty means a change in structure: signs, irrational values, non-monic coefficients, or a demand for a reason. It does not mean “use larger numbers” alone.' },
          { type: 'p', text: 'Hints are staged. The first is a direction, the second a relationship, the third a partial calculation, and the fourth detailed guidance. The worked solution stays hidden until you ask for it. Hint use is recorded separately from whether the answer became correct. There is no timer.' },
          { type: 'p', text: 'Open explanations are not pretended to be marked by a machine. They use a rubric and a model answer, and you compare your own writing with them. The formal assessment uses only answers that can be checked exactly: numbers, pairs, expressions, choices, selections, orders and steps. It is evidence of performance on these tasks. It is not a measure of mathematical intelligence.' },
          { type: 'question', id: 'q-p14' },
          { type: 'question', id: 'q-alg-03' },
          { type: 'question', id: 'q-step-01' },
        ],
      },
    ],
  },
  {
    id: 'extension',
    number: 11,
    title: 'Advanced extension challenges',
    summary: 'Optional problems that reuse the same structure on harder ground.',
    concepts: ['direct-method', 'complex-numbers', 'area-perimeter'],
    sections: [
      {
        id: 'challenges',
        title: 'Challenges',
        blocks: [
          { type: 'p', text: 'These problems are optional. Each hint stays concealed until you request the ladder in the practice items, and the worked solution is the solution text of the question rather than a spoiler on this page.' },
          { type: 'p', text: 'Large-number deduction: sum 1000 and product 249999. Area and perimeter: a rectangle has area 48 and perimeter 28, so the side lengths add to 14 and multiply to 48. Impossibility: sum 10 and product 26. Derive $a^2 + b^2 = S^2 - 2P$ by expanding the square of the sum and subtracting twice the product. Derive $a^3 + b^3 = S^3 - 3PS$ from the sum of cubes identity $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$. For a fixed positive sum, the product of two positive numbers is greatest when the numbers are equal, which is AM–GM read in the other direction. For a fixed positive product, the positive sum is least in that same case. Complex solutions and the construction of a problem with a chosen discriminant are the last extensions: choose the roots, or choose $D$, and the constraints are then determined.' },
          { type: 'question', id: 'q-p12' },
          { type: 'question', id: 'q-n01' },
          { type: 'reflection', id: 'ext-sum-of-squares', concept: 'direct-method', prompt: 'Derive a² + b² from S and P.', prompts: ['Expand (a + b)².', 'Decide what must be subtracted to leave a² + b².'], model: 'a² + b² = (a + b)² − 2ab = S² − 2P. For 3 and 8, S² − 2P = 121 − 48 = 73, and 9 + 64 = 73.' },
        ],
      },
    ],
  },
  {
    id: 'mastery',
    number: 12,
    title: 'Conceptual mastery',
    summary: 'Say why the results hold. The model answers are for comparison after you have written.',
    concepts: ['constraints', 'square-root-bound', 'discriminant', 'bracket-roots'],
    sections: [
      {
        id: 'reflections',
        title: 'Explanations',
        blocks: [
          { type: 'p', text: 'Write before you open the model. Rate your confidence afterwards. A low rating with a sound explanation, or a high rating with a gap, is useful information. The rating is not added to the assessment score.' },
          { type: 'reflection', id: 'why-sum', concept: 'constraints', prompt: 'Why does knowing only the sum fail to determine two unknown numbers?', prompts: ['How many pairs have a given sum?', 'What kind of object is the solution set of one equation in two unknowns?'], model: 'a + b = S is one linear condition. One variable may be chosen freely and the other is then fixed, so there are infinitely many real pairs.' },
          { type: 'reflection', id: 'why-root', concept: 'square-root-bound', prompt: 'Why can enumeration stop at the square root?', prompts: ['Which factor is assumed smaller?', 'Which inequality produces a ≤ √P?'], model: 'If 0 < a ≤ b and ab = P, then a² ≤ P, so a ≤ √P. Every later factor repeats an earlier pair in reverse.' },
          { type: 'reflection', id: 'why-close', concept: 'area-perimeter', prompt: 'Why does a fixed positive product produce a smaller sum as positive factors move closer together?', prompts: ['Write S² in terms of (a − b)² and P.', 'What is the least value of a square?'], model: 'S² = (a − b)² + 4P. With P fixed, S² falls exactly when |a − b| falls, and the least sum occurs when a = b.' },
          { type: 'reflection', id: 'why-d', concept: 'discriminant', prompt: 'Why does the discriminant equal the square of the difference, and why does a negative value rule out real solutions?', prompts: ['Which identities are subtracted?', 'What can a real square not be?'], model: 'Subtracting the squared identities gives (a − b)² = S² − 4P. A real square cannot be negative, so D < 0 yields no real pair.' },
          { type: 'reflection', id: 'why-mid', concept: 'midpoint', prompt: 'Why is the midpoint half the sum?', prompts: ['Write the numbers as m ± r.', 'Add them.'], model: '(m − r) + (m + r) = 2m, so m = S/2.' },
          { type: 'reflection', id: 'why-brackets', concept: 'bracket-roots', prompt: 'Why are bracket constants the negations of the quadratic roots?', prompts: ['When is x + 3 equal to zero?', 'What is the sum of the roots of (x + 3)(x + 8) = 0?'], model: 'x + 3 = 0 when x = −3. The roots of (x + a)(x + b) = 0 are −a and −b, while a and b remain the bracket constants whose sum and product are the coefficients.' },
          { type: 'reflection', id: 'why-ac', concept: 'non-monic-factorisation', prompt: 'Why does the AC method require a product of AC?', prompts: ['Expand (ax + p)(cx + q).', 'What is the product of the two middle contributions?'], model: 'The middle contributions are aq and pc. Their product is ac·pq = AC, and their sum is the middle coefficient B.' },
          { type: 'question', id: 'q-reflect-01' },
          { type: 'question', id: 'q-reflect-02' },
        ],
      },
    ],
  },
]

export const course: Course = {
  id: 'finding-the-unknown',
  title: 'Finding the Unknown',
  subtitle: 'The Mathematics of Sums, Products and Deduction',
  chapters,
}

export const sections = chapters.flatMap((chapter) => chapter.sections.map((section) => ({ ...section, chapterId: chapter.id, chapter })))

export function findSection(chapterId: string, sectionId: string) {
  const chapter = chapters.find((item) => item.id === chapterId)
  const section = chapter?.sections.find((item) => item.id === sectionId)
  if (!chapter || !section) return null
  return { chapter, section }
}
