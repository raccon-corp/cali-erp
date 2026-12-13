/** Resolve um arquivo de `public/` respeitando o `base` do Vite. */
export function assetUrl(pathname: string) {
  const base = import.meta.env.BASE_URL
  return `${base.endsWith('/') ? base : `${base}/`}${pathname.replace(/^\//, '')}`
}
