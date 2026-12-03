export type TagOf = (version: string) => string;

export function tagFormat({ monorepo, name }: { monorepo: boolean; name: string }): TagOf {
  return monorepo ? (version) => `${name}@${version}` : (version) => `v${version}`;
}
