describe('globals', () => {
  it('needs no import', () => {
    expect(import.meta.dirname).toBeTypeOf('string');
  });
});
