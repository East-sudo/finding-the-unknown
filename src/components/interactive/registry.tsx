import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { ModelId } from '../../types/course.ts'

export interface ModelMeta {
  id: ModelId
  title: string
  summary: string
  chapterId: string
  experiments: string[]
  Component: LazyExoticComponent<ComponentType>
}

function load(importer: () => Promise<{ default: ComponentType }>): LazyExoticComponent<ComponentType> {
  return lazy(importer)
}

export const modelCatalog: ModelMeta[] = [
  meta('constraint-explorer', 'Simultaneous constraint explorer', 'Change one number and watch which constraint survives.', 'nature', ['Set the sum to 11 and the product to 24.', 'Find a value of a that meets both.', 'Turn on prediction mode before moving the slider.'], () => import('./explorers.tsx').then((module) => ({ default: module.ConstraintExplorer }))),
  meta('factor-pair-explorer', 'Factor-pair explorer', 'List, sort and highlight positive factor pairs.', 'enumeration', ['Enter 24 and highlight sum 11.', 'Enter 36 and notice the square pair once.', 'Enter a prime and count the pairs.'], () => import('./explorers.tsx').then((module) => ({ default: module.FactorPairExplorer }))),
  meta('factor-array', 'Factor array visualiser', 'See multiplication as a rectangle of cells or a scaled rectangle.', 'enumeration', ['Compare 1 by 24 with 4 by 6.', 'Rotate an array.', 'Try a number above 80 and notice the scaled drawing.'], () => import('./explorers.tsx').then((module) => ({ default: module.FactorArray }))),
  meta('prime-tree', 'Prime factorisation tree', 'Split composite nodes until every leaf is prime.', 'enumeration', ['Factor 24 in two different orders.', 'Compare the prime leaves.', 'Try a prime and confirm it is already a leaf.'], () => import('./explorers.tsx').then((module) => ({ default: module.PrimeTree }))),
  meta('constant-area', 'Constant-area rectangle', 'Fix the area and vary one side.', 'patterns', ['Set the area to 24.', 'Make the rectangle a square.', 'Watch the perimeter fall as the sides approach each other.'], () => import('./geometry.tsx').then((module) => ({ default: module.ConstantAreaRectangle }))),
  meta('sum-dimension-graph', 'Sum-versus-dimension graph', 'The graph and the rectangle use the same width.', 'patterns', ['Drag the width and watch the point move.', 'Click the graph to move the rectangle.', 'Find the lowest point of the curve.'], () => import('./geometry.tsx').then((module) => ({ default: module.SumDimensionGraph }))),
  meta('am-gm', 'Arithmetic–geometric mean explorer', 'Compare the two means for positive numbers.', 'patterns', ['Set the numbers equal.', 'Make one number much larger than the other.', 'Read the inequality from the bars.'], () => import('./geometry.tsx').then((module) => ({ default: module.AmGmExplorer }))),
  meta('sign-explorer', 'Sign explorer', 'See how signs of a sum and a product arise.', 'signs', ['Try two negatives.', 'Try opposite signs.', 'Include a zero.'], () => import('./geometry.tsx').then((module) => ({ default: module.SignExplorer }))),
  meta('squared-identity', 'Squared identity visualiser', 'See (a + b)² as four regions, and (a − b)² without negative lengths.', 'direct', ['Change a and b.', 'Switch to the difference of squares.', 'Check the numerical expansion.'], () => import('./algebra.tsx').then((module) => ({ default: module.SquaredIdentity }))),
  meta('identity-comparison', 'Identity comparison', 'Step through the subtraction of the two square identities.', 'direct', ['Use next and previous without relying on playback.', 'Name the terms that cancel.', 'Pause the replay.'], () => import('./algebra.tsx').then((module) => ({ default: module.IdentityComparison }))),
  meta('midpoint-explorer', 'Midpoint and difference explorer', 'A midpoint and a distance determine one unordered pair.', 'direct', ['Set the midpoint to 5.5 and the distance to 2.5.', 'Set the distance to 0.', 'Change the sign of the situation by swapping labels mentally.'], () => import('./geometry.tsx').then((module) => ({ default: module.MidpointExplorer }))),
  meta('direct-solution', 'Direct mathematical solution', 'Calculate D, the difference, the midpoint and the two numbers.', 'direct', ['Reset to 11 and 24.', 'Step through the guided calculation.', 'Try a negative discriminant.'], () => import('./algebra.tsx').then((module) => ({ default: module.DirectSolutionExplorer }))),
  meta('discriminant-lab', 'Discriminant laboratory', 'Classify a sum and product and see the quadratic.', 'discriminant', ['Compare D positive, zero and negative.', 'Read the exact form beside the approximation.', 'Look at the roots on the number line when they are real.'], () => import('./algebra.tsx').then((module) => ({ default: module.DiscriminantLab }))),
  meta('parameter-space', 'Discriminant parameter space', 'The parabola P = S²/4 separates the cases.', 'discriminant', ['Click below, on and above the boundary.', 'Check the classification text after each click.', 'Enter S and P directly as well.'], () => import('./algebra.tsx').then((module) => ({ default: module.ParameterSpace }))),
  meta('number-classification', 'Number classification explorer', 'Place examples in the nested sets.', 'discriminant', ['Classify an integer, a non-integer rational, an irrational and a non-real number.', 'Use the diagram rather than colour alone.', 'Generate another example.'], () => import('./algebra.tsx').then((module) => ({ default: module.NumberClassificationExplorer }))),
  meta('complex-plane', 'Complex-plane explorer', 'An optional picture of a conjugate pair.', 'discriminant', ['Plot 3 + 2i.', 'Change the imaginary part and watch the conjugate.', 'Read the product, which is real.'], () => import('./algebra.tsx').then((module) => ({ default: module.ComplexPlaneExplorer }))),
  meta('quadratic-graph', 'Quadratic graph explorer', 'Roots, axis and turning point of y = x² − Sx + P.', 'quadratic', ['Use S = 11 and P = 24.', 'Move S and watch the axis.', 'Make D zero and then negative.'], () => import('./algebra.tsx').then((module) => ({ default: module.QuadraticGraphExplorer }))),
  meta('completing-square', 'Completing the square', 'A stepped numerical and symbolic argument.', 'quadratic', ['Keep the default coefficients, which recover x² − 11x + 24.', 'Go backwards a step.', 'Try a negative discriminant.'], () => import('./algebra.tsx').then((module) => ({ default: module.CompletingSquareModel }))),
  meta('algebra-grid', 'Algebraic area grid', 'Connect bracket constants, the expansion and the roots.', 'factorisation', ['Use 3 and 8.', 'Make one constant negative.', 'Name the roots as the negations of the constants.'], () => import('./factorWork.tsx').then((module) => ({ default: module.AlgebraGrid }))),
  meta('reverse-factorisation', 'Reverse factorisation workspace', 'From an expanded quadratic back to brackets.', 'factorisation', ['Try the guided mode.', 'Enter the brackets in the other order.', 'Leave a common factor inside a bracket and read the feedback.'], () => import('./factorWork.tsx').then((module) => ({ default: module.ReverseFactorisation }))),
  meta('ac-method', 'AC method workspace', 'Split the middle term in either order.', 'factorisation', ['Factor 6x² + 11x + 3.', 'Try 3x² + 21x + 30 and extract the common factor.', 'Swap the order of the split.'], () => import('./factorWork.tsx').then((module) => ({ default: module.AcMethodWorkspace }))),
  meta('strategy-selector', 'Mathematical strategy selector', 'Choose a defensible method and walk the decision tree.', 'strategies', ['Compare the small product 24 with the large product 249999.', 'Use the decision tree from the top.', 'Accept more than one method when the note does.'], () => import('./factorWork.tsx').then((module) => ({ default: module.StrategySelector }))),
]

function meta(
  id: ModelId,
  title: string,
  summary: string,
  chapterId: string,
  experiments: string[],
  importer: () => Promise<{ default: ComponentType }>,
): ModelMeta {
  return { id, title, summary, chapterId, experiments, Component: load(importer) }
}

export function modelById(id: string): ModelMeta | undefined {
  return modelCatalog.find((model) => model.id === id)
}
