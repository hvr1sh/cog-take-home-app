import { transform } from 'sucrase';

/**
 * Source failed to parse. Distinct from an evaluation or render failure so the
 * preview can say which phase broke and show a position.
 */
export class CompileError extends Error {
  constructor(
    message: string,
    readonly path: string,
    readonly line?: number,
    readonly column?: number
  ) {
    super(message);
    this.name = 'CompileError';
  }
}

/**
 * TSX -> CommonJS.
 *
 * `jsxRuntime: 'automatic'` is required, not cosmetic: the application sources
 * import named hooks from React but never `React` itself, so the classic
 * runtime's `React.createElement` output would reference an undefined binding.
 * The automatic runtime emits `require('react/jsx-runtime')` instead.
 */
export function compile(source: string, path: string): string {
  try {
    return transform(source, {
      transforms: ['typescript', 'jsx', 'imports'],
      jsxRuntime: 'automatic',
      production: true,
      filePath: path,
    }).code;
  } catch (error) {
    const err = error as { message?: string; loc?: { line: number; column: number } };
    throw new CompileError(
      err.message ?? 'Failed to parse source',
      path,
      err.loc?.line,
      err.loc?.column
    );
  }
}
