import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearApiCache, localApi } from "../../lib/api/client";

vi.mock("server-only", () => ({}));

function respond(status: number, body: unknown = { items: [] }) {
  const fetch = vi.fn(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  clearApiCache();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("public read cache", () => {
  it("keeps successful catalogue reads for a minute", async () => {
    vi.useFakeTimers();
    const fetch = respond(200);
    await localApi("/api/v1/packages");
    const second = await localApi("/api/v1/packages");
    expect(second).toEqual({ status: 200, data: { items: [] } });
    expect(fetch).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(60_001);
    await localApi("/api/v1/packages");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("shares only identical public reads, giving each consumer its own data", async () => {
    const fetch = respond(200);
    const [a, b] = await Promise.all([
      localApi("/api/v1/packages"),
      localApi("/api/v1/packages"),
      localApi("/api/v1/packages", undefined, {
        query: new URLSearchParams("offset=12"),
      }),
    ]);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(a.data).toEqual(b.data);
    expect(a.data).not.toBe(b.data);
    await Promise.all([
      localApi("/api/v1/enquiries", "{}"),
      localApi("/api/v1/enquiries", "{}"),
    ]);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it("does not let an old read undo a publish invalidation", async () => {
    let finish!: (value: Response) => void;
    const first = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    const fetch = respond(200, { version: 2 }).mockReturnValueOnce(first);
    const old = localApi("/api/v1/packages");
    clearApiCache();
    expect((await localApi("/api/v1/packages")).data).toEqual({ version: 2 });
    finish(Response.json({ version: 1 }));
    await old;
    expect((await localApi("/api/v1/packages")).data).toEqual({ version: 2 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("never keeps errors, live reads or writes", async () => {
    respond(429);
    expect((await localApi("/api/v1/packages")).status).toBe(429);
    const fetch = respond(200);
    await localApi("/api/v1/packages");
    expect(fetch).toHaveBeenCalledOnce();

    await localApi("/api/v1/status");
    await localApi("/api/v1/status");
    await localApi("/api/v1/enquiries", "{}");
    await localApi("/api/v1/enquiries", "{}");
    expect(fetch).toHaveBeenCalledTimes(5);
  });

  it("stays off outside production", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const fetch = respond(200);
    await localApi("/api/v1/offices");
    await localApi("/api/v1/offices");
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
