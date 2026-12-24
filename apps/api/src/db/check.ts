import { pool } from "../db.js";
async function main() {
  const tables = [
    "profile",
    "principles",
    "process_steps",
    "tools",
    "projects",
    "project_tools",
    "services",
    "faqs",
    "categories",
    "articles",
    "enquiries",
  ];
  for (const t of tables) {
    const r = await pool.query(`SELECT count(*)::int AS n FROM ${t}`); // t comes from the list above, never from users
    console.log(t.padEnd(16), r.rows[0].n);
  }
  const r = await pool.query(`
 SELECT p.title, string_agg(t.name, ', ' ORDER BY t.sort_order) AS tools
 FROM projects p
 LEFT JOIN project_tools pt ON pt.project_id = p.id
 LEFT JOIN tools t ON t.id = pt.tool_id
 GROUP BY p.id ORDER BY p.sort_order`);
  console.table(r.rows);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
