export function createId() {
  return `pj_${Math.random().toString(36).slice(2, 10)}`;
}
