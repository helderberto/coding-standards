export const sign = (value: number) => {
  if (value < 0) {
    return -1;
  } else {
    if (value > 0) {
      return 1;
    }
  }
  return 0;
};
