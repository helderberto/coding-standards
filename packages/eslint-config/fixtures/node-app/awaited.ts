const save = async (name: string) => name;

export const saveAll = async (names: string[]) => Promise.all(names.map((name) => save(name)));

export const start = async () => {
  await save('draft');
};
