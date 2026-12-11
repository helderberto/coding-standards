export function Tags({ tags = [] }: { tags?: string[] }) {
  return <p>{tags.join(', ')}</p>;
}
