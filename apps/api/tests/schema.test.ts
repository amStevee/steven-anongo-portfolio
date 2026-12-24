import { afterAll, describe, expect, it } from "vitest";
import { pool } from "../src/db";
type Q = (sql: string, params?: unknown[]) => Promise<{ rows: any[] }>;
async function inRollback(fn: (q: Q) => Promise<void>) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await fn((sql, params) => c.query(sql, params));
  } finally {
    await c.query("ROLLBACK");
    c.release();
  }
}
afterAll(async () => {
  await pool.end();
});
describe("database schema (test branch)", () => {
  it("has the main tables", async () => {
    const r = await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'",
    );
    const names = r.rows.map((x) => x.table_name);
    for (const t of [
      "profile",
      "tools",
      "projects",
      "project_media",
      "articles",
      "enquiries",
      "admin_users",
    ]) {
      expect(names).toContain(t);
    }
  });
  it("rejects two projects with the same slug", async () => {
    await inRollback(async (q) => {
      const sql =
        "INSERT INTO projects (slug, title, summary, kind)VALUES ('dup','A','B','product')";
      await q(sql);
      await expect(q(sql)).rejects.toThrow();
    });
  });
  it("rejects an enquiry whose message is too short", async () => {
    await inRollback(async (q) => {
      await expect(
        q(
          "INSERT INTO enquiries (name, email, type, message, consent) VALUES ('A','a@b.co','general','short',true)",
        ),
      ).rejects.toThrow();
    });
  });
  it("deletes a project media rows when the project is deleted", async () => {
    await inRollback(async (q) => {
      const p = await q(
        "INSERT INTO projects (slug, title, summary, kind) VALUES ('tmp','A','B','product') RETURNING id",
      );
      const id = p.rows[0].id;
      await q(
        "INSERT INTO project_media (project_id, url, alt) VALUES($1,'/x.png','x')",
        [id],
      );
      await q("DELETE FROM projects WHERE id = $1", [id]);
      const left = await q(
        "SELECT count(*)::int AS n FROM project_media WHERE project_id = $1",
        [id],
      );
      expect(left.rows[0].n).toBe(0);
    });
  });
});
