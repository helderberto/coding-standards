import { main as standards } from '@helderberto/standards';

interface MainOptions {
  readonly argv: readonly string[];
  readonly root: string;
  readonly log: (line: string) => void;
}

export function main(options: MainOptions): Promise<number> {
  const argv = options.argv.length === 0 ? ['profiles'] : ['create', ...options.argv];
  return standards({ ...options, argv });
}
