export type ViewCallback = (error?: Error | null, html?: string | null) => void

export type ViewEngine = (
  name: string,
  context?: object,
  callback?: ViewCallback
) => void

export interface ViewOptions {
  /**
   * View extension (e.g. 'html')
   */
  defaultEngine?: string

  /**
   * View engines
   */
  engines: { [ext: string]: ViewEngine }

  /**
   * View path(s)
   */
  root: string | string[]
}

/**
 * Express view class from `express/lib/view.js`
 */
export default class View {
  constructor(name: string, options: ViewOptions)
  defaultEngine: string
  engine: ViewEngine
  ext: string
  name: string
  path: string | undefined
  root: string | string[]
  lookup(name: string): string | undefined
  render(options: object, callback: ViewCallback): void
  resolve(dir: string, file: string): string | undefined
}
