import { Picker } from './picker';

export function Fruits() {
  return <Picker renderOption={(option: string) => <span>{option}</span>} />;
}
