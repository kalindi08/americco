import { afterEach, describe, expect, it, vi } from "vitest";
import { submitEnquiry } from "../../features/enquiry/actions";
import {
  busEnquiry,
  checkContact,
  emptyContact,
  enquiryBody,
  checkHoliday,
  flightEnquiry,
  holidayEnquiry,
  stayEnquiry,
  type Contact,
  type EnquiryTrip,
} from "../../features/enquiry/model";
import { planned, withKind } from "../../features/home/flights";
import { sendEnquiry } from "../../lib/api/enquiries";

vi.mock("server-only", () => ({}));

const contact: Contact = {
  ...emptyContact,
  name: "  Asha Test ",
  email: " asha@example.test ",
  consent: true,
};
const ride = busEnquiry({
  from: "jaipur",
  to: "udaipur",
  date: "2027-01-05",
  seats: 2,
});

function respond(status: number, body: unknown = null) {
  const fetch = vi.fn(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe("enquiry contact checks", () => {
  it("accepts a name with email or phone", () => {
    expect(checkContact(contact)).toEqual({});
    expect(
      checkContact({
        ...contact,
        email: "",
        phone: "+91 98765 43210",
        contactBy: "phone",
      }),
    ).toEqual({});
  });

  it("explains each missing or invalid field", () => {
    expect(checkContact(emptyContact)).toEqual({
      "enquiry-name": "Add your name.",
      "enquiry-email": "Add an email address or a phone number.",
      "enquiry-consent": "Tick the box so we can reply to you.",
    });
    expect(checkContact({ ...contact, email: "asha@" })).toMatchObject({
      "enquiry-email": "Check the email address.",
    });
    expect(
      checkContact({ ...contact, phone: "call me", contactBy: "email" }),
    ).toMatchObject({
      "enquiry-phone": expect.stringContaining("digits"),
    });
    expect(checkContact({ ...contact, contactBy: "phone" })).toMatchObject({
      "enquiry-phone": "Add a phone number, or choose email.",
    });
    expect(
      checkContact({ ...contact, email: "", phone: "98765 43210" }),
    ).toMatchObject({
      "enquiry-email": "Add an email address, or choose phone.",
    });
    expect(
      checkContact({ ...contact, message: "x".repeat(1001) }),
    ).toMatchObject({
      "enquiry-message": "Keep the message to 1,000 characters.",
    });
    expect(checkContact({ ...contact, name: "A\u0000" })).toHaveProperty(
      "enquiry-name",
    );
  });
});

describe("planner trips", () => {
  it("maps a round trip and multi-city flights", () => {
    const trip = planned("2027-01-01");
    expect(flightEnquiry(trip)).toEqual({
      kind: "flight",
      journey: "round_trip",
      legs: [
        { origin: "DEL", destination: "DPS", departure_date: "2027-01-22" },
      ],
      return_date: "2027-01-28",
      passengers: { adults: 1, children: 0, infants: 0 },
      cabin: "economy",
    });
    const multi = flightEnquiry({
      ...withKind(trip, "multi"),
      cabin: "Premium economy",
    });
    expect(multi.journey).toBe("multi_city");
    expect(multi.legs).toHaveLength(2);
    expect(multi.return_date).toBeNull();
    expect(multi.cabin).toBe("premium_economy");
  });

  it("maps stays and bus journeys", () => {
    expect(
      stayEnquiry({
        city: "manali",
        checkIn: "2027-01-22",
        checkOut: "2027-01-25",
        rooms: 1,
        adults: 2,
        children: 1,
      }),
    ).toEqual({
      kind: "stay",
      city: "manali",
      check_in: "2027-01-22",
      check_out: "2027-01-25",
      rooms: 1,
      adults: 2,
      children: 1,
    });
    expect(ride).toEqual({
      kind: "bus",
      origin: "jaipur",
      destination: "udaipur",
      travel_date: "2027-01-05",
      seats: 2,
    });
  });
});

describe("enquiry body", () => {
  it("trims, nulls empty contacts and copies only known fields", () => {
    const tampered = {
      ...ride,
      extra: "dropped",
    } as EnquiryTrip;
    expect(enquiryBody(tampered, contact, 4321.6, "")).toEqual({
      trip: ride,
      name: "Asha Test",
      email: "asha@example.test",
      phone: null,
      contact_by: "email",
      message: "",
      consent: true,
      website: "",
      elapsed_ms: 4322,
    });
    expect(enquiryBody(ride, contact, -5, "").elapsed_ms).toBe(0);
    expect(enquiryBody(ride, contact, 1e12, "").elapsed_ms).toBe(86_400_000);
  });
});

describe("sending", () => {
  it("maps API answers to outcomes", async () => {
    const fetch = respond(202, { status: "received" });
    expect(await sendEnquiry({ trip: ride })).toBe("received");
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("http://127.0.0.1:8000/api/v1/enquiries");
    expect(init.method).toBe("POST");
    expect(url).not.toContain("asha");
    respond(429);
    expect(await sendEnquiry({})).toBe("limited");
    respond(422);
    expect(await sendEnquiry({})).toBe("invalid");
    respond(503);
    expect(await sendEnquiry({})).toBe("unavailable");
    respond(202, { status: "other" });
    expect(await sendEnquiry({})).toBe("unavailable");
    expect(await sendEnquiry({ message: "x".repeat(5000) })).toBe("invalid");
  });

  it("checks browser input before forwarding", async () => {
    const fetch = respond(202, { status: "received" });
    expect(await submitEnquiry(ride, contact, 5000, "")).toBe("received");
    const sent = JSON.parse(
      (fetch.mock.calls[0] as unknown as [string, RequestInit])[1]
        .body as string,
    );
    expect(sent.name).toBe("Asha Test");
    expect(await submitEnquiry(ride, emptyContact, 5000, "")).toBe("invalid");
    expect(
      await submitEnquiry({ kind: "train" } as never, contact, 5000, ""),
    ).toBe("invalid");
    expect(
      await submitEnquiry({ kind: "flight" } as EnquiryTrip, contact, 5000, ""),
    ).toBe("invalid");
    expect(await submitEnquiry(ride, contact, Number.NaN, "")).toBe("invalid");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("accepts a local holiday enquiry and rejects a missing destination", async () => {
    const fetch = respond(202, { status: "received" });
    const trip = holidayEnquiry("holiday", "israel", "", {
      adults: 2,
      children: 0,
      infants: 0,
    });
    expect(checkHoliday(trip)).toEqual({});
    expect(await submitEnquiry(trip, contact, 5000, "")).toBe("received");
    expect(
      await submitEnquiry(
        holidayEnquiry("holiday", "", "", {
          adults: 2,
          children: 0,
          infants: 0,
        }),
        contact,
        5000,
        "",
      ),
    ).toBe("invalid");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("keeps a package quote on the package enquiry kind", async () => {
    const fetch = respond(202, { status: "received" });
    const trip = holidayEnquiry(
      "package",
      "indonesia",
      "temples-and-terraces-of-bali",
      {
        adults: 2,
        children: 0,
        infants: 0,
      },
    );
    expect(checkHoliday(trip)).toEqual({});
    expect(trip.kind).toBe("package");
    expect(trip.package).toBe("temples-and-terraces-of-bali");
    expect(await submitEnquiry(trip, contact, 5000, "")).toBe("received");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
