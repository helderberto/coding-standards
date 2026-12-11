const save = async (name: string) => name;

export const saveAll = (names: string[]) => {
  names.forEach(async (name) => {
    await save(name);
  });
};
