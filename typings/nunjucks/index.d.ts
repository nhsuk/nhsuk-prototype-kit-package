import 'nunjucks'

declare module 'nunjucks' {
  interface FileSystemLoader {
    noCache: boolean
    pathsToNames: { [path: string]: string }
    searchPaths: string[]
  }

  interface LoaderSource {
    src: string
    path: string
    noCache: boolean
  }
}
