import { serve } from "@hono/node-server";
import { server } from "./index.ts";

serve(
  {
    fetch: server.fetch,
    port: 3001,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);
