import { afterEach, describe, expect, it, vi } from "vitest";
import { readStatus } from "../../lib/api/status";

vi.mock("server-only", () => ({}));

const mock = {
  version: "1",
  partner: {
    source: "development_mock",
    handoff: false,
    revalidation: false,
    status_verification: false,
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("INF-01 server-side connection", () => {
  it("checks the local API without following redirects or caching", async () => {
    vi.stubEnv("API_BASE_URL", "http://api:8000");
    const fetch = vi.fn().mockResolvedValue(Response.json(mock));
    vi.stubGlobal("fetch", fetch);
    expect(await readStatus()).toEqual(mock);
    expect(fetch).toHaveBeenCalledWith(
      "http://api:8000/api/v1/status",
      expect.objectContaining({
        cache: "no-store",
        redirect: "error",
        signal: expect.any(AbortSignal),
      }),
    );
  });
  it("does not fetch arbitrary origins", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubEnv("API_BASE_URL", "http://api:8000@unsafe.invalid");
    expect(await readStatus()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([
    null,
    {},
    { ...mock, version: "2" },
    { ...mock, partner: { ...mock.partner, handoff: true } },
  ])("rejects invalid payload %j", async (data) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(data)));
    expect(await readStatus()).toBeNull();
  });
  it("handles timeouts and unavailable responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockRejectedValueOnce(new Error("timeout"))
        .mockResolvedValueOnce(Response.json(mock, { status: 503 })),
    );
    expect(await readStatus()).toBeNull();
    expect(await readStatus()).toBeNull();
  });
});
