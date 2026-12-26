import { describe, expect, it } from "vitest";
import {
  hiddenDockReason,
  visibleDockActions,
} from "../../features/dock/config";
import {
  actionDockMotion,
  actionDockTargets,
  influence,
} from "../../features/dock/motion";
import {
  clearRecent,
  groupHits,
  readRecent,
  writeRecent,
  type SearchHit,
} from "../../features/dock/search-model";
import { checkCallback, emptyContact } from "../../features/enquiry/model";
import {
  telHref,
  whatsappHref,
  whatsappMessage,
} from "../../features/dock/contacts";

describe("travel action dock", () => {
  it("keeps all six actions visible and explains missing contacts", () => {
    expect(visibleDockActions(true).map((item) => item.id)).toEqual([
      "search",
      "call",
      "whatsapp",
      "callback",
      "plan",
      "support",
    ]);
    expect(visibleDockActions(false).map((item) => item.id)).toEqual([
      "search",
      "call",
      "whatsapp",
      "callback",
      "plan",
      "support",
    ]);
    expect(hiddenDockReason("call", true)).toMatch(/telephone/);
    expect(hiddenDockReason("whatsapp", true)).toMatch(/WhatsApp/);
    expect(hiddenDockReason("callback", false)).toMatch(/enquir/);
    expect(hiddenDockReason("plan", true)).toBeNull();
  });

  it("magnifies the nearest action more than a neighbour", () => {
    expect(influence(0)).toBe(1);
    expect(actionDockTargets(0, false).scale).toBeCloseTo(
      actionDockMotion.hoverScale,
    );
    expect(actionDockTargets(0, false).lift).toBe(actionDockMotion.lift);
    expect(actionDockMotion.rotateMs).toBe(3000);
    expect(actionDockMotion.restoreMs).toBe(900);
    const neighbour = actionDockTargets(48, false);
    expect(neighbour.scale).toBeGreaterThan(1.02);
    expect(neighbour.scale).toBeLessThan(actionDockMotion.hoverScale);
  });

  it("groups published search hits and stores recent local searches", () => {
    const hits: SearchHit[] = [
      {
        id: "package-bali",
        group: "Holiday packages",
        title: "Bali",
        detail: "Indonesia",
        href: "/holidays/temples-and-terraces-of-bali",
        photo: null,
      },
      {
        id: "country-israel",
        group: "Countries",
        title: "Israel",
        detail: "Asia",
        href: "/destinations/israel",
        photo: null,
      },
    ];
    expect(groupHits(hits).map((section) => section.group)).toEqual([
      "Countries",
      "Holiday packages",
    ]);
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    };
    writeRecent(storage, {
      q: "bali",
      href: "/holidays/temples-and-terraces-of-bali",
      title: "Bali",
    });
    expect(readRecent(storage)).toHaveLength(1);
    clearRecent(storage);
    expect(readRecent(storage)).toEqual([]);
  });

  it("builds click-to-call and WhatsApp links from a public page", () => {
    expect(telHref("+910000000000")).toBe("tel:+910000000000");
    expect(
      whatsappMessage({
        url: "https://example.test/holidays/temples-and-terraces-of-bali",
        title: "Temples & terraces of Bali",
      }),
    ).toMatch(/Temples & terraces of Bali/);
    expect(
      whatsappHref("+910000000000", {
        url: "https://example.test/about",
      }),
    ).toBe(
      "https://wa.me/910000000000?text=" +
        encodeURIComponent(
          "Hello, I would like help planning a trip with Americco Holidays. https://example.test/about",
        ),
    );
  });

  it("requires a phone number for callback requests", () => {
    const problems = checkCallback(
      { kind: "callback", preferred_date: null, preferred_window: null },
      { ...emptyContact, name: "Asha Test", consent: true, contactBy: "phone" },
    );
    expect(problems["enquiry-phone"]).toMatch(/phone/i);
  });
});
