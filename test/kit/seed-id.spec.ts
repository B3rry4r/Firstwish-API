import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { seedId } from "./seed-id";

describe("test kit seedId", () => {
  it("gives the id scripts/seed.mjs gives for the same keys", () => {
    const keys = ["entitlements:1", "role:owner", "account:house"];
    const script = `import(${JSON.stringify("file://" + join(__dirname, "../../scripts/seed.mjs"))}).then((m) => console.log(JSON.stringify(${JSON.stringify(keys)}.map(m.seedId))))`;
    const r = spawnSync(process.execPath, ["-e", script], { encoding: "utf8" });
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual(keys.map(seedId));
  });
});
