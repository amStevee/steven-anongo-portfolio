import { Suspense } from "react";
import { connection } from "next/server";

const defaultApiUrl = "http://localhost:4000";

async function ApiStatus() {
  await connection();
  const base = process.env.NEXT_PUBLIC_API_URL?.trim() || defaultApiUrl;
  let status = "API not reachable";
  try {
    const res = await fetch(`${base.replace(/\/+$/, "")}/health`, {
      cache: "no-store",
    });
    const data = await res.json();
    status = `API ${data.status}, database ${data.db}`;
  } catch (error) {
    console.error("Portfolio API health check failed:", error);
  }

  return <p>Hello world. {status}</p>;
}

export default function Home() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h1>Steven Anongo</h1>
      <Suspense fallback={<p>Hello world. Checking API...</p>}>
        <ApiStatus />
      </Suspense>
    </main>
  );
}
