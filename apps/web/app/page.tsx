export const dynamic = "force-dynamic";

export default async function Home() {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  let status = "API not reachable";
  try {
    const res = await fetch(`${base}/health`, { cache: "no-store" });
    const data = await res.json();
    status = `API ${data.status}, database ${data.db}`;
  } catch {}

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h1>Steven Anongo</h1>
      <p>Hello world. {status}</p>
    </main>
  );
}
