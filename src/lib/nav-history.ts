/** In-memory record of the previous in-app path (no storage, no cookies). */
let prev = ''
let cur = ''
export const recordPath = (p: string) => {
  if (p !== cur) {
    prev = cur
    cur = p
  }
}
export const previousPath = () => prev
