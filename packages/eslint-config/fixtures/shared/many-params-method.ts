export class Booker {
  book(business: string, client: string, session: string) {
    return `${business}:${client}:${session}`;
  }
}
