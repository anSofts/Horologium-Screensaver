/** The two functions of Node that the report needs; the project does not depend on Node's type package. */
declare module 'node:fs' {
  export function readFileSync(path: string, encoding?: string): string;
  export function writeFileSync(path: string, data: string): void;
  export function mkdirSync(path: string, options: { recursive: boolean }): void;
}
declare const process: { env: Record<string, string | undefined> };
