import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

/**
 * Lab 06 threat "brute-force / credential stuffing": at most 5 FAILED login
 * attempts per minute for the same IP + account, then 429 Too Many Requests.
 */
@Injectable()
export class LoginAttemptsService {
  static readonly MAX_FAILURES = 5;
  static readonly WINDOW_MS = 60_000;
  private readonly failures = new Map<string, number[]>();

  private recent(key: string): number[] {
    const now = Date.now();
    const list = (this.failures.get(key) ?? []).filter((t) => now - t < LoginAttemptsService.WINDOW_MS);
    this.failures.set(key, list);
    return list;
  }

  assertNotBlocked(ip: string, email: string) {
    if (this.recent(`${ip}|${email}`).length >= LoginAttemptsService.MAX_FAILURES) {
      throw new HttpException(
        { message: 'Too many failed login attempts.', errors: ['Please wait one minute before trying again.'] },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  recordFailure(ip: string, email: string) {
    this.recent(`${ip}|${email}`).push(Date.now());
  }

  reset(ip: string, email: string) {
    this.failures.delete(`${ip}|${email}`);
  }
}

/**
 * Lab 06 endpoint A3 (logout): the token id (jti) is added to a deny-list until
 * the token would have expired anyway, so a logged-out token is rejected (401).
 */
@Injectable()
export class TokenDenylistService {
  private readonly denied = new Map<string, number>(); // jti -> exp (seconds)

  add(jti: string, exp: number) {
    this.denied.set(jti, exp);
  }

  has(jti: string): boolean {
    const now = Math.floor(Date.now() / 1000);
    for (const [id, exp] of this.denied) if (exp < now) this.denied.delete(id); // clean up expired entries
    return this.denied.has(jti);
  }
}
