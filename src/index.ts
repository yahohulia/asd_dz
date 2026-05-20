import { ask, closeInput } from "./input";
import { runLevel1 } from "./level1";
import { runLevel2a } from "./level2a";
import { runLevel2b } from "./level2b";

async function menu(): Promise<void> {
  while (true) {
    console.log("\n  Оберіть завдання:");
    console.log("    1  - Рівень 1: СЛАР методом LUP-розкладання");
    console.log(
      "    2а - Рівень 2: Граф зараженості (матриця суміжності + DFS)",
    );
    console.log(
      "    2б - Рівень 2: ОДУ 3-го порядку (Рунге-Кутта 3-го порядку)",
    );
    console.log("    0  - Вихід\n");

    const choice = await ask("  Ваш вибір: ");
    switch (choice.trim().toLowerCase()) {
      case "1":
        await runLevel1();
        break;
      case "2а":
      case "2a":
        await runLevel2a();
        break;
      case "2б":
      case "2b":
        await runLevel2b();
        break;
      case "0":
        console.log("\n  До побачення!\n");
        closeInput();
        return;
      default:
        console.log("Неправильний вибір");
    }
  }
}

menu().catch(console.error);
