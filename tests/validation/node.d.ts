/** The few functions of Node that the tests need; the project does not depend on Node's type package. */
declare module 'node:fs' {
  export function readFileSync(path: string, encoding?: string): string;
  export function writeFileSync(path: string, data: string): void;
  export function mkdirSync(path: string, options: { recursive: boolean }): void;
}
declare module 'node:crypto' {
  interface Hash { update(data: string | Uint8Array): Hash; digest(encoding: 'hex'): string }
  export function createHash(algorithm: string): Hash;
}
declare const process: { env: Record<string, string | undefined>; version: string };
