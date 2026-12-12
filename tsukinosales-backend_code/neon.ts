import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  buckets: {
    visuals: { access: "public_read" },
  },
});
