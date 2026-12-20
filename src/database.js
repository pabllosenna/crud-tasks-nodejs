import fs from "node:fs/promises";

const databasePath = new URL("db.json", import.meta.url);

export class Database {
  #database = {};

  constructor() {
    fs.readFile(databasePath, "utf8")
      .then((data) => {
        this.#database = JSON.parse(data);
      })
      .catch(() => {
        this.#persist();
      });
  }

  #persist() {
    fs.writeFile(databasePath, JSON.stringify(this.#database));
  }

  select(table, search) {
    let data = this.#database[table] ?? [];

    if (search) {
      const searchEntries = Object.entries(search).filter(
        ([, value]) => value !== undefined && value !== null && value !== "",
      );

      if (searchEntries.length > 0) {
        data = data.filter((row) => {
          return searchEntries.some(([key, value]) => {
            const rowValue = row[key];

            if (rowValue === undefined || rowValue === null) {
              return false;
            }

            return String(rowValue)
              .toLowerCase()
              .includes(String(value).toLowerCase());
          });
        });
      }
    }

    return data;
  }

  insert(table, data) {
    if (Array.isArray(this.#database[table])) {
      this.#database[table].push(data);
    } else {
      this.#database[table] = [data];
    }

    this.#persist();
    return data;
  }

  delete(table, id) {
    const rows = this.#database[table] ?? [];
    const rowIndex = rows.findIndex((row) => row.id === id);

    if (rowIndex === -1) {
      return false;
    }

    rows.splice(rowIndex, 1);
    this.#persist();
    return true;
  }

  update(table, id, data) {
    const rows = this.#database[table] ?? [];
    const rowIndex = rows.findIndex((row) => row.id === id);

    if (rowIndex === -1) {
      return null;
    }

    const updateRow = {
      ...rows[rowIndex],
      ...data,
      id,
    };

    rows[rowIndex] = updateRow;
    this.#persist();
    return updateRow;
  }
}
