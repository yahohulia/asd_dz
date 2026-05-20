import { ask, askNumber } from "./input";

type Matrix = number[][];

function printMatrix(M: Matrix, label: string, fractions = false): void {
  const n = M.length;
  console.log(`\n  ${label}:`);
  for (let i = 0; i < n; i++) {
    const row = M[i]
      .map((v) => {
        const s = fractions
          ? v.toFixed(4)
          : Number.isInteger(v)
            ? v.toString()
            : v.toFixed(4);
        return s.padStart(10);
      })
      .join(" ");
    console.log(`  │ ${row} │`);
  }
}

function printSystem(A: Matrix, b: number[]): void {
  const n = A.length;
  console.log("\n  Система лінійних алгебраїчних рівнянь:");
  console.log("  " + "─".repeat(60));
  for (let i = 0; i < n; i++) {
    const terms = A[i]
      .map((a, j) => {
        const sign = j === 0 ? "" : a >= 0 ? " + " : " - ";
        const coef =
          j === 0
            ? a === 1
              ? ""
              : a === -1
                ? "-"
                : a.toString()
            : Math.abs(a) === 1
              ? ""
              : Math.abs(a).toString();
        return `${sign}${coef}x${j + 1}`;
      })
      .join("")
      .replace(/\s+/g, " ")
      .trim();
    console.log(`  │  ${terms} = ${b[i]}`);
  }
  console.log("  " + "─".repeat(60));
}

function lupDecompose(A: Matrix): { L: Matrix; U: Matrix; P: number[] } {
  const n = A.length;

  const U: Matrix = A.map((row) => [...row]);
  const L: Matrix = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
  const P: number[] = Array.from({ length: n }, (_, i) => i);

  for (let k = 0; k < n; k++) {
    let maxVal = Math.abs(U[k][k]);
    let maxRow = k;
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(U[i][k]) > maxVal) {
        maxVal = Math.abs(U[i][k]);
        maxRow = i;
      }
    }

    if (maxRow !== k) {
      [U[k], U[maxRow]] = [U[maxRow], U[k]];
      [P[k], P[maxRow]] = [P[maxRow], P[k]];
      for (let j = 0; j < k; j++) {
        [L[k][j], L[maxRow][j]] = [L[maxRow][j], L[k][j]];
      }
    }

    for (let i = k + 1; i < n; i++) {
      if (Math.abs(U[k][k]) < 1e-12) continue;
      L[i][k] = U[i][k] / U[k][k];
      for (let j = k; j < n; j++) {
        U[i][j] -= L[i][k] * U[k][j];
      }
    }
  }

  return { L, U, P };
}

function permToMatrix(P: number[]): Matrix {
  const n = P.length;
  const M: Matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  P.forEach((col, row) => {
    M[row][col] = 1;
  });
  return M;
}

function forwardSubstitution(L: Matrix, pb: number[]): number[] {
  const n = L.length;
  const y = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let j = 0; j < i; j++) sum += L[i][j] * y[j];
    y[i] = (pb[i] - sum) / L[i][i];
  }
  return y;
}

function backSubstitution(U: Matrix, y: number[]): number[] {
  const n = U.length;
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    for (let j = i + 1; j < n; j++) sum += U[i][j] * x[j];
    x[i] = (y[i] - sum) / U[i][i];
  }
  return x;
}

function verify(A: Matrix, x: number[], b: number[]): number[] {
  return A.map((row) => row.reduce((s, a, j) => s + a * x[j], 0));
}

export async function runLevel1(): Promise<void> {
  console.log("Рівень 1 - СЛАР методом LUP-розкладання");

  const useDefault = await ask("\n  Використати систему з варіанту? [т/н]: ");
  let A: Matrix;
  let b: number[];
  let n: number;

  if (useDefault.trim().toLowerCase() !== "н") {
    A = [
      [2, -9, -3, -6],
      [3, -5, 4, 1],
      [0, 1, 4, -3],
      [6, -3, 9, 6],
    ];
    b = [-22, 6, 62, 30];
    n = 4;
  } else {
    n = parseInt((await ask("  Порядок системи n: ")).trim()) || 4;
    A = [];
    b = [];
    console.log(`\n  Введіть коефіцієнти матриці A (${n}×${n}) та вектор b:`);
    for (let i = 0; i < n; i++) {
      const row: number[] = [];
      for (let j = 0; j < n; j++) {
        row.push(await askNumber(`  A[${i + 1}][${j + 1}]: `));
      }
      A.push(row);
      b.push(await askNumber(`  b[${i + 1}]: `));
    }
  }

  printSystem(A, b);

  const { L, U, P } = lupDecompose(A.map((r) => [...r]));
  const PM = permToMatrix(P);

  printMatrix(PM, "Матриця перестановок P");
  printMatrix(L, "Нижня трикутна матриця L (одиниці на діагоналі)", true);
  printMatrix(U, "Верхня трикутна матриця U", true);

  const pb = P.map((i) => b[i]);
  const y = forwardSubstitution(L, pb);
  const x = backSubstitution(U, y);

  console.log("\n  Вектор y (пряма підстановка L·y = P·b):");
  y.forEach((yi, i) => console.log(`  y${i + 1} = ${yi.toFixed(6)}`));

  console.log("\n  ┌──────────────────────────────────────────┐");
  console.log("  │              РОЗВ'ЯЗОК                   │");
  console.log("  ├──────────────────────────────────────────┤");
  x.forEach((xi, i) => {
    console.log(
      `  │  x${i + 1} = ${xi.toFixed(6).padStart(12)}                      │`,
    );
  });
  console.log("  └──────────────────────────────────────────┘");

  const check = verify(A, x, b);
  console.log("\n  Перевірка (A·x має дорівнювати b):");
  console.log("  " + "─".repeat(45));
  check.forEach((val, i) => {
    const err = Math.abs(val - b[i]);
    console.log(
      `  рівняння ${i + 1}: A·x = ${val.toFixed(4).padStart(10)},  b = ${String(b[i]).padStart(5)},  похибка = ${err.toExponential(2)}`,
    );
  });
}
