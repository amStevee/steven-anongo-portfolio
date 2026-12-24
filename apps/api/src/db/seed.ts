import { pool } from "../db.js";
async function main() {
  await pool.query(
    "TRUNCATE enquiries, subscribers, article_projects, articles, categories, faqs, services, project_tools, project_media, projects, tools, process_steps, principles, profile CASCADE",
  );

  await pool.query(
    "INSERT INTO profile (headline, bio_md, location, cv_url) VALUES  ($1,$2,$3,$4)",
    [
      "Backend developer, Node.js",
      "TEST DATA. Replace with your real bio.",
      "Abuja, Nigeria",
      "https://hello.cv/steven-anongo",
    ],
  );

  const principles = [
    "Understand before building.",
    "Research before assuming.",
    "Choose tools based on the problem.",
    "Prioritise usefulness over complexity.",
    "Build with purpose and maintainability.",
    "Share knowledge and document discoveries.",
    "Remain open to learning and collaboration.",
  ];

  for (const [i, title] of principles.entries()) {
    await pool.query(
      "INSERT INTO principles (title, sort_order) VALUES ($1,$2)",
      [title, i],
    );
  }
  const steps = ["Understand", "Research", "Choose", "Build", "Share"];
  for (const [i, title] of steps.entries()) {
    await pool.query(
      "INSERT INTO process_steps (title, description,sort_order) VALUES ($1,$2,$3)",
      [title, `TEST DATA for ${title}`, i],
    );
  }
  const tools: [string, string][] = [
    ["Node.js", "Runtime"],
    ["Express", "Server framework"],
    ["TypeScript", "Language"],
    ["React", "Interfaces"],
    ["Next.js", "Full-stack web"],
    ["PostgreSQL", "Database"],
    ["Git", "Version control"],
    ["REST APIs", "Integration"],
  ];
  const toolId: Record<string, string> = {};
  for (const [i, [name, role]] of tools.entries()) {
    const r = await pool.query(
      "INSERT INTO tools (name, role,  sort_order) VALUES ($1,$2,$3) RETURNING id",
      [name, role, i],
    );
    toolId[name] = r.rows[0].id;
  }

  const projects = [
    {
      slug: "moneycircle",
      title: "MoneyCircle",
      kind: "product",
      status: "in_development",
      featured: true,
      tools: ["Node.js", "PostgreSQL", "TypeScript"],
    },
    {
      slug: "buddy-hub",
      title: "Buddy Hub",
      kind: "experiment",
      status: "live",
      featured: false,
      tools: ["Node.js", "Express"],
    },
    {
      slug: "library-scraper-api",
      title: "Library scraper API",
      kind: "experiment",
      status: "archived",
      featured: false,
      tools: ["Node.js"],
    },
  ];
  for (const [i, p] of projects.entries()) {
    const r = await pool.query(
      `INSERT INTO projects (slug, title, summary, kind, status, featured,
   sort_order, state, published_at)
   VALUES ($1,$2,$3,$4,$5,$6,$7,'published',now()) RETURNING id`,
      [
        p.slug,
        p.title,
        `TEST DATA summary for ${p.title}`,
        p.kind,
        p.status,
        p.featured,
        i,
      ],
    );
    for (const t of p.tools) {
      await pool.query(
        "INSERT INTO project_tools (project_id, tool_id)VALUES ($1,$2)",
        [r.rows[0].id, toolId[t]],
      );
    }

    await pool.query(
      "INSERT INTO project_media (project_id, url, alt, is_cover) VALUES($1,$2,$3,true)",
      [
        r.rows[0].id,
        `/placeholders/${p.slug}.png`,
        `Placeholder screenshot of ${p.title}`,
      ],
    );
  }

  for (const [i, name] of [
    "Software engineering",
    "Automation and integrations",
    "AI-assisted solutions",
    "Research and consulting",
  ].entries()) {
    await pool.query(
      "INSERT INTO services (slug, name, summary, sort_order) VALUES ($1,$2,$3,$4)",
      [
        name.toLowerCase().replace(/[^a-z]+/g, "-"),
        name,
        `TEST DATA for ${name}`,
        i,
      ],
    );
  }

  for (const [i, q] of [
    "What do you need to get started?",
    "How long does a project take?",
    "How much does it cost?",
  ].entries()) {
    await pool.query(
      "INSERT INTO faqs (question, answer, sort_order)VALUES ($1,$2,$3)",
      [q, "TEST DATA answer", i],
    );
  }

  const cat = await pool.query(
    "INSERT INTO categories (slug, name) VALUES ('engineering','Engineering'),('method','Method'),('notes','Notes') RETURNING id",
  );

  await pool.query(
    "INSERT INTO articles (slug, title, excerpt, body_md, category_id, state, published_at) VALUES ('sample-article','Sample article','TEST DATA','TEST DATA body',$1,'published',now())",
    [cat.rows[0].id],
  );

  await pool.query(
    "INSERT INTO enquiries (name, email, type, message, consent) VALUES('Test Visitor','test@example.com','project','This is a test enquiry message.',true)",
  );
}

main()
  .then(() => console.log("Seed finished"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
