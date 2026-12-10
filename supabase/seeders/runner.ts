import fs from "node:fs";
import path from "node:path";
import { Client } from "pg";

type SeedFile = {
  file: string;
  name: string;
};

// Insert new seeders in order; `name` is the dot-separated version string
const seeds: SeedFile[] = [
  { file: "20261210.sql", name: "2026.12.10.00" },
  { file: "20261210_01.sql", name: "2026.12.10.01" },
  { file: "20261210_02.sql", name: "2026.12.10.02" },
  { file: "20261210_03.sql", name: "2026.12.10.03" },
  { file: "20261210_04.sql", name: "2026.12.10.04" },
];

function parseVersion(version: string): number[] {
  return version
    .trim()
    .split(".")
    .map((part) => {
      const num = Number.parseInt(part, 10);
      if (Number.isNaN(num)) {
        throw new Error(`Invalid version segment "${part}" in "${version}"`);
      }
      return num;
    });
}

function compareVersions(a: string, b: string): number {
  const partsA = parseVersion(a);
  const partsB = parseVersion(b);
  const length = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < length; i++) {
    const numA = partsA[i] ?? 0;
    const numB = partsB[i] ?? 0;
    if (numA > numB) return 1;
    if (numA < numB) return -1;
  }
  return 0;
}

async function runSeeders() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    // Fetch all existing version names from config_settings
    const { rows } = await client.query<{ name: string }>(
      "SELECT name FROM public.config_settings",
    );

    // Find the highest version currently recorded in the DB
    let highestDbVersion: string | null = null;
    for (const row of rows) {
      if (!row.name) continue;
      if (
        !highestDbVersion ||
        compareVersions(row.name, highestDbVersion) > 0
      ) {
        highestDbVersion = row.name;
      }
    }

    for (const seed of seeds) {
      if (
        highestDbVersion &&
        compareVersions(highestDbVersion, seed.name) >= 0
      ) {
        console.log(
          `[SKIP] ${seed.file}: DB version (${highestDbVersion}) >= seed (${seed.name})`,
        );
        continue;
      }

      const sql = fs.readFileSync(path.join(__dirname, seed.file), "utf8");

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          `INSERT INTO public.config_settings (name, updated_at)
           VALUES ($1, now())
           ON CONFLICT (name) DO UPDATE
             SET updated_at = now()`,
          [seed.name],
        );
        await client.query("COMMIT");

        highestDbVersion = seed.name;
        console.log(`[SEEDED] ${seed.file} -> ${seed.name}`);
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      }
    }
  } finally {
    await client.end();
  }
}

runSeeders().catch((err) => {
  console.error(err);
  process.exit(1);
});
