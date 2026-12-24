import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export function readData<T>(name: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), "src/data", name), "utf8")) as T;
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
