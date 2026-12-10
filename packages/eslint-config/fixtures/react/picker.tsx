export function Picker({ renderOption }: { renderOption: (option: string) => React.ReactNode }) {
  return <div>{renderOption('apple')}</div>;
}
