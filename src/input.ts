import * as readline from "readline";

export const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

export function ask(q: string): Promise<string> {
  return new Promise((resolve) => rl.question(q, resolve));
}

export async function askNumber(q: string): Promise<number> {
  while (true) {
    const raw = await ask(q);
    const val = parseFloat(raw.replace(",", "."));
    if (!isNaN(val)) return val;
    console.log("Введіть число!");
  }
}

export function closeInput(): void {
  rl.close();
}
