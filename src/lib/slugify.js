/** URL-safe slug: lowercase, dash separated, alphanumeric only. */
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

/** Slug that is guaranteed free within a collection lookup. */
export async function uniqueSlug(base, isTaken) {
  const root = slugify(base) || 'business';
  if (!(await isTaken(root))) return root;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${root}-${suffix}`;
    if (!(await isTaken(candidate))) return candidate;
  }

  return `${root}-${Date.now().toString().slice(-6)}`;
}
