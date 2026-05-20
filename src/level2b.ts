import { ask, askNumber } from "./input";

type State = [number, number, number];

function f3_default(x: number, z1: number, z2: number, z3: number): number {
  return -z3 + z2 + z1; // y''' = -y'' + y' + y
}

function rk3Step(
  x: number,
  z: State,
  h: number,
  f3: (x: number, z1: number, z2: number, z3: number) => number,
): State {
  const [z1, z2, z3] = z;

  const k1_1 = h * z2;
  const k1_2 = h * z3;
  const k1_3 = h * f3(x, z1, z2, z3);

  const k2_1 = h * (z2 + k1_2 / 2);
  const k2_2 = h * (z3 + k1_3 / 2);
  const k2_3 = h * f3(x + h / 2, z1 + k1_1 / 2, z2 + k1_2 / 2, z3 + k1_3 / 2);

  const k3_1 = h * (z2 - k1_2 + 2 * k2_2);
  const k3_2 = h * (z3 - k1_3 + 2 * k2_3);
  const k3_3 =
    h *
    f3(x + h, z1 - k1_1 + 2 * k2_1, z2 - k1_2 + 2 * k2_2, z3 - k1_3 + 2 * k2_3);

  return [
    z1 + (k1_1 + 4 * k2_1 + k3_1) / 6,
    z2 + (k1_2 + 4 * k2_2 + k3_2) / 6,
    z3 + (k1_3 + 4 * k2_3 + k3_3) / 6,
  ];
}

function exactSolution(x: number): number {
  return Math.exp(-x);
}

export async function runLevel2b(): Promise<void> {
  console.log(
    "Рівень 2 часьтна 2 - ОДУ 3-го порядку, Рунге-Кутта 3-го порядку",
  );

  console.log(`
  Рівняння: y''' + y'' - y' - y = 0
  Зведення до системи 1-го порядку:
    z₁' = z₂          (z₁ = y)
    z₂' = z₃          (z₂ = y')
    z₃' = -z₃ + z₂ + z₁  (z₃ = y'')

  Точний розв'язок при y(0)=1, y'(0)=-1, y''(0)=1:
    y(x) = e^(-x)
  `);

  console.log("  Введіть початкові умови та параметри:\n");

  const x0 = (await askNumber("  x₀ [0]: ")) || 0;
  const y0 = (await askNumber("  y(x₀) = y₀ [1]: ")) || 1;
  const dy0 = (await askNumber("  y'(x₀) = y₀' [-1]: ")) || -1;
  const d2y0 = (await askNumber("  y''(x₀) = y₀'' [1]: ")) || 1;
  const xEnd = (await askNumber("  Кінцеве x [2]: ")) || 2;
  const h = (await askNumber("  Крок h [0.2]: ")) || 0.2;

  const steps = Math.round((xEnd - x0) / h);
  console.log(`\n  Параметри: x₀=${x0}, y₀=${y0}, y₀'=${dy0}, y₀''=${d2y0}`);
  console.log(`  Інтервал: [${x0}, ${xEnd}], h=${h}, кроків=${steps}`);

  const results: Array<{
    x: number;
    y: number;
    yPrime: number;
    yDPrime: number;
    exact: number;
    err: number;
  }> = [];

  let x = x0;
  let z: State = [y0, dy0, d2y0];

  results.push({
    x,
    y: z[0],
    yPrime: z[1],
    yDPrime: z[2],
    exact: exactSolution(x),
    err: Math.abs(z[0] - exactSolution(x)),
  });

  for (let i = 0; i < steps; i++) {
    z = rk3Step(x, z, h, f3_default);
    x = +(x + h).toFixed(10);
    results.push({
      x,
      y: z[0],
      yPrime: z[1],
      yDPrime: z[2],
      exact: exactSolution(x),
      err: Math.abs(z[0] - exactSolution(x)),
    });
  }

  console.log("\n  " + "─".repeat(78));
  console.log(
    "  │  i  │    x     │    y(RK3)   │    y'       │    y''      │  точне y   │  похибка   │",
  );
  console.log("  " + "─".repeat(78));

  results.forEach(({ x, y, yPrime, yDPrime, exact, err }, i) => {
    console.log(
      `  │ ${String(i).padStart(3)} ` +
        `│ ${x.toFixed(4).padStart(8)} ` +
        `│ ${y.toFixed(7).padStart(11)} ` +
        `│ ${yPrime.toFixed(7).padStart(11)} ` +
        `│ ${yDPrime.toFixed(7).padStart(11)} ` +
        `│ ${exact.toFixed(7).padStart(10)} ` +
        `│ ${err.toExponential(3).padStart(10)} │`,
    );
  });

  console.log("  " + "─".repeat(78));

  const maxErr = Math.max(...results.map((r) => r.err));
  console.log(`\n  Максимальна похибка: ${maxErr.toExponential(4)}`);
  console.log(`  y(${xEnd}) ≈ ${results[results.length - 1].y.toFixed(10)}`);
  console.log(`  Точне y(${xEnd}) = ${exactSolution(xEnd).toFixed(10)}`);
}
