import { describe, expect, it } from "vitest";

const { handleMethod } = await import("../../server/demo-gateway-adapter.js");

describe("demo-gateway-adapter", () => {
  it("serves the ANO99 roster and roles through the gateway contract", async () => {
    const result = await handleMethod("agents.list", {}, "team", () => {});
    expect(result.ok).toBe(true);
    if (!("payload" in result)) throw new Error("agents.list failed");
    expect(result.payload).toMatchObject({ defaultId: "demo-orchestrator", agents: [
      { name: "Chokdi", role: "Lead Orchestrator" }, { name: "Mila", role: "Konten" },
      { name: "Lila", role: "Desain" }, { name: "Dewi", role: "SEO" },
      { name: "Ucok", role: "Operasional" }, { name: "Patty", role: "Admin" },
      { name: "Suhu", role: "Riset" },
    ] });
  });

  it("rejects_unsupported_cron_mutations", async () => {
    await expect(handleMethod("cron.add", {}, "1", () => {})).resolves.toMatchObject({
      type: "res",
      id: "1",
      ok: false,
      error: {
        code: "unsupported_method",
      },
    });

    await expect(handleMethod("cron.run", {}, "2", () => {})).resolves.toMatchObject({
      type: "res",
      id: "2",
      ok: false,
      error: {
        code: "unsupported_method",
      },
    });

    await expect(handleMethod("cron.remove", {}, "3", () => {})).resolves.toMatchObject({
      type: "res",
      id: "3",
      ok: false,
      error: {
        code: "unsupported_method",
      },
    });
  });
});
