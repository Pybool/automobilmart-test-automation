export class AuthDataFactory {
  private counter = 0;
  private readonly instanceId: string;

  constructor(private readonly seed?: number) {
    // Unique per process instance
    const base = seed ?? Number(process.hrtime.bigint() % BigInt(1_000_000)) + process.pid;

    this.instanceId = base.toString(36).slice(0, 4);
  }

  private nextId(): string {
    this.counter++;
    const id = (Date.now() + this.counter).toString(36);
    return id.slice(-4);
  }

  generateEmail(domain = 'automobilmart.com'): string {
    return `qa.${this.instanceId}${this.nextId()}@${domain}`;
  }

  generateAdminEmail(domain = 'automobilmart.com'): string {
    return `qa.admin@${domain}`;
  }

  generatePublicEmail(domain = 'automobilmart.com'): string {
    return `qa.public@${domain}`;
  }

  generateInvalidEmail(): string {
    const id = this.nextId();
    const variants = [
      `plainaddress${id}`,
      `@missinglocal${id}`,
      `missingdomain@${id}`,
      `user@.com${id}`,
      `user@com${id}`,
    ];

    const index = Math.floor(Math.random() * variants.length);
    return variants[index];
  }

  generateUsername(): string {
    return `qa_user_${this.instanceId}${this.nextId()}`;
  }

  generatePhoneNumber(): string {
    const unique = Number((Date.now() + this.counter).toString().slice(-9));
    return `0${(7000000000 + (unique % 1000000000)).toString().slice(0, 10)}`;
  }
}
