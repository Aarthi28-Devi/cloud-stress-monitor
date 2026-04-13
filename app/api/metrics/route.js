import { getDB } from "@/database";

export async function POST(req) {
  const db = await getDB();
  const body = await req.json();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      system_id TEXT,
      cpu REAL,
      memory REAL,
      timestamp TEXT
    )
  `);

  await db.run(
    `INSERT INTO metrics (system_id, cpu, memory, timestamp)
     VALUES (?, ?, ?, ?)`,
    body.system_id,
    body.cpu,
    body.memory,
    body.timestamp
  );

  return Response.json({ message: "stored" });
}

export async function GET() {
  const db = await getDB();

  const rows = await db.all(`
    SELECT system_id, cpu, memory, timestamp
    FROM metrics
    ORDER BY id DESC
    LIMIT 20
  `);

  const result = rows.map((r) => {
    const score = (r.cpu + r.memory) / 2;

    let status = "Normal";
    if (score > 70) status = "Critical";
    else if (score > 40) status = "Warning";

    return { ...r, status };
  });

  return Response.json(result.reverse());
}