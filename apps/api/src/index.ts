import { httpServerHandler } from "cloudflare:node";
import { app } from "./app.js";
import { env } from "./env.js";

app.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}`);
});

export default httpServerHandler({ port: env.PORT });
