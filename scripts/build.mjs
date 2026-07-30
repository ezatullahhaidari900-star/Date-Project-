import {
  cpSync,
  existsSync,
  mkdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";

rmSync("dist", { recursive: true, force: true });

execFileSync(process.execPath, ["node_modules/vinext/dist/cli.js", "build"], {
  stdio: "inherit",
});

const serverEntry = existsSync("dist/server/index.js")
  ? "dist/server/index.js"
  : "dist/server/entry.js";

renameSync(serverEntry, "dist/server/app.js");
writeFileSync(
  "dist/server/index.js",
  'import handler from "./app.js";\nexport default { fetch: handler };\n',
);
mkdirSync("dist/.openai", { recursive: true });
cpSync(".openai/hosting.json", "dist/.openai/hosting.json");
