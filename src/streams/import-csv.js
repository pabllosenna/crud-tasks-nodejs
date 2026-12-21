import { parse } from "csv-parse";
import fs from "node:fs";

const csvPath = new URL("./tasks.csv", import.meta.url);

const stream = fs.createReadStream(csvPath);

const csvParse = parse({
  delimiter: ",",
  skipEmptyLines: true,
  fromLine: 2,
});

async function run() {
  const linesParse = stream.pipe(csvParse);

  for await (const line of linesParse) {
    const [title, description] = line;

    const response = await fetch("http://localhost:3333/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(
        `Erro ao importar "${title}" (HTTP ${response.status}): ${errorData.message ?? "erro desconhecido"}`,
      );
      continue;
    }

    console.log(`Importada: ${title}`);
  }

  console.log("Importação concluída!");
}

run().catch((error) => {
  console.error(
    "Falha na importação. Verifique se o servidor está rodando em http://localhost:3333.",
  );
  console.error("Detalhes:", error.message);
  process.exitCode = 1;
});
