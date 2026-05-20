import { ask, askNumber } from "./input";

function idx(r: number, c: number, cols: number): number {
  return r * cols + c;
}

function buildAdjMatrix(grid: number[][]): number[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const V = rows * cols;

  const adj: number[][] = Array.from({ length: V }, () => new Array(V).fill(0));

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = idx(r, c, cols);
      for (const [dr, dc] of dirs) {
        const nr = r + dr,
          nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          const v = idx(nr, nc, cols);
          adj[u][v] = grid[nr][nc];
        }
      }
    }
  }

  return adj;
}

function dfsMinPath(
  adj: number[][],
  start: number,
  end: number,
  V: number,
): { path: number[]; dose: number } {
  let bestPath: number[] = [];
  let bestDose = Infinity;

  const visited = new Array(V).fill(false);
  const currentPath: number[] = [];

  function dfs(v: number, dose: number): void {
    visited[v] = true;
    currentPath.push(v);

    if (v === end) {
      if (dose < bestDose) {
        bestDose = dose;
        bestPath = [...currentPath];
      }
    } else {
      for (let u = 0; u < V; u++) {
        if (adj[v][u] > 0 && !visited[u]) {
          dfs(u, dose + adj[v][u]);
        }
      }
    }

    currentPath.pop();
    visited[v] = false;
  }

  dfs(start, 0);
  return { path: bestPath, dose: bestDose };
}

function dfsTraversal(adj: number[][], start: number, V: number): number[] {
  const visited = new Array(V).fill(false);
  const order: number[] = [];

  function dfs(v: number): void {
    visited[v] = true;
    order.push(v);
    for (let u = 0; u < V; u++) {
      if (adj[v][u] > 0 && !visited[u]) dfs(u);
    }
  }

  dfs(start);
  return order;
}

function printAdjMatrix(adj: number[][], V: number, maxShow = 8): void {
  const show = Math.min(V, maxShow);
  console.log(`\n  Матриця суміжності (перші ${show}×${show} з ${V}×${V}):`);
  console.log("  " + "─".repeat(show * 5 + 5));

  const header =
    "     " +
    Array.from({ length: show }, (_, i) => String(i).padStart(4)).join("");
  console.log("  " + header);

  for (let i = 0; i < show; i++) {
    const row =
      String(i).padStart(3) +
      "  " +
      adj[i]
        .slice(0, show)
        .map((v) => (v === 0 ? "   ." : String(v).padStart(4)))
        .join("");
    console.log("  " + row);
  }
  console.log("  " + "─".repeat(show * 5 + 5));
}

export async function runLevel2a(): Promise<void> {
  console.log("Рівень 2 частина 1 - Граф зараженості місцевості");

  const useDefault = await ask(
    "\n  Використати тестову карту зараженості? [т/н]: ",
  );

  let grid: number[][];

  if (useDefault.trim().toLowerCase() !== "н") {
    grid = [
      [10, 80, 30, 90, 20],
      [50, 10, 70, 15, 60],
      [40, 60, 10, 50, 30],
      [20, 30, 40, 10, 15],
    ];
    console.log("  Тестова карта 4×5 завантажена.");
  } else {
    const rows = parseInt((await ask("  Рядків: ")).trim()) || 4;
    const cols = parseInt((await ask("  Стовпців: ")).trim()) || 5;
    grid = [];
    console.log(
      `\n  Введіть матрицю зараженості ${rows}×${cols} (значення 0-100):`,
    );
    for (let r = 0; r < rows; r++) {
      const row: number[] = [];
      for (let c = 0; c < cols; c++) {
        row.push(Math.round(await askNumber(`  [${r}][${c}]: `)));
      }
      grid.push(row);
    }
  }

  const rows = grid.length;
  const cols = grid[0].length;
  const V = rows * cols;

  console.log("\n  Карта зараженості (вершини графа):");
  console.log("  " + "─".repeat(cols * 5 + 3));
  for (let r = 0; r < rows; r++) {
    const rowStr = grid[r]
      .map(
        (v, c) =>
          `${String(idx(r, c, cols)).padStart(2)}:${String(v).padStart(2)}`,
      )
      .join("  ");
    console.log(`  │ ${rowStr} │`);
  }
  console.log("  " + "─".repeat(cols * 5 + 3));
  console.log("  Формат: вершина:зараженість\n");

  const adj = buildAdjMatrix(grid);
  printAdjMatrix(adj, V);

  const startRaw = await ask(
    `\n  Вершина для початку DFS-обходу (0..${V - 1}) [0]: `,
  );
  const startV = parseInt(startRaw.trim()) || 0;

  const traversal = dfsTraversal(adj, startV, V);
  console.log(`\n  DFS-обхід з вершини ${startV}:`);
  console.log(
    "  " +
      traversal
        .map((v) => {
          const r = Math.floor(v / cols),
            c = v % cols;
          return `${v}(${r},${c})[${grid[r][c]}]`;
        })
        .join(" → "),
  );

  const endRaw = await ask(`\n  Кінцева вершина (0..${V - 1}) [${V - 1}]: `);
  const endV = parseInt(endRaw.trim());
  const targetV = isNaN(endV) ? V - 1 : endV;

  console.log(`\n  Пошук шляху з мінімальною дозою: ${startV} → ${targetV}`);
  const { path, dose } = dfsMinPath(adj, startV, targetV, V);

  if (path.length === 0) {
    console.log("Шлях не знайдено!");
  } else {
    console.log("Оптимальний маршрут:");
    const pathStr = path
      .map((v) => {
        const r = Math.floor(v / cols),
          c = v % cols;
        return `${v}(${r},${c})[заражен.${grid[r][c]}]`;
      })
      .join("\n  → ");
    console.log("  " + pathStr);
    console.log(`\n  Сумарна отримана доза радіації: ${dose}`);
  }
  console.log();
}
