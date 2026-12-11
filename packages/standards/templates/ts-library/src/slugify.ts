const NON_ALPHANUMERIC = /[^a-z0-9]+/g;
const EDGE_DASHES = /^-|-$/g;

export function slugify(text: string): string {
  return text.toLowerCase().replace(NON_ALPHANUMERIC, '-').replace(EDGE_DASHES, '');
}
