/** 小さな数で動かすRSA。しくみを見るためのもので、本物の暗号には使えない */
export interface Keys { p: bigint; q: bigint; n: bigint; e: bigint; d: bigint }
export function pow(b: bigint, e: bigint, n: bigint): bigint {
  let r = 1n;
  for (b %= n; e > 0n; e >>= 1n) { if (e & 1n) r = r * b % n; b = b * b % n; }
  return r;
}
const gcd = (a: bigint, b: bigint): bigint => (b ? gcd(b, a % b) : a);
/** 使える鍵がない素数の組（11と13など）では null */
export function makeKeys(p: bigint, q: bigint): Keys | null {
  const f = (p - 1n) * (q - 1n);
  for (let e = 3n; e < f; e += 2n) {
    if (gcd(e, f) !== 1n) continue;
    let d = 1n, [a, b, x, y] = [e, f, 1n, 0n];
    while (b) { const k = a / b; [a, b, x, y] = [b, a - k * b, y, x - k * y]; }
    d = ((x % f) + f) % f;
    const n = p * q;
    // 数が小さいと、暗号文が元の数と同じになったり、公開鍵でも開いたりする組がある。教材で使う8〜20時で起きないeを選ぶ
    const safe = Array.from({ length: 13 }, (_, i) => BigInt(i + 8)).every((m) => { const c = pow(m, e, n); return c !== m && pow(c, e, n) !== m; });
    if (d !== e && safe) return { p, q, n, e, d };
  }
  return null;
}
