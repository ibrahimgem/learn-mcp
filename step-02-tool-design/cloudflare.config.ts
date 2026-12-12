// The Worker's configuration, typed and checked by the Cloudflare CLI (cf).
import { bindings, defineConfig } from "cf/config";
// TS note: an import attribute (`with { type: "cf-worker" }`) tells cf this
// module is a Worker entry point, so it can read its exports and type them.
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    // Becomes learn-mcp-step-02.<your-subdomain>.workers.dev
    name: "learn-mcp-step-02",
    // Today's date in UTC when this step was created. Node.js compatibility is
    // on by default from 2026-08-04, so no nodejs_compat flag is needed.
    compatibilityDate: "2026-12-11",
    entrypoint,
    env: {
      // Workers KV namespace for the notes. Every copy of the Worker reads the
      // same store, unlike memory. The id of the learn-mcp-step-02-notes namespace.
      NOTES: bindings.kv({ id: "473799771d824aa6a2ff82ee3654c717" }),
    },
  },
});
