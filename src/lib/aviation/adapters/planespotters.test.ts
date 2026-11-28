import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchPlanespottersPhoto } from "./planespotters";

describe("Planespotters.net adapter", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("fetches photo by hex and returns normalized attribution", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          photos: [
            {
              thumbnail: { src: "https://t.planespotters.net/thumb.jpg" },
              thumbnail_large: { src: "https://t.planespotters.net/large.jpg" },
              link: "https://www.planespotters.net/photo/12345",
              photographer: "John Doe",
            },
          ],
        }),
        { status: 200 }
      )
    );

    const photo = await fetchPlanespottersPhoto("4010EE", "G-EZBZ");
    expect(photo).toEqual({
      thumbnailUrl: "https://t.planespotters.net/thumb.jpg",
      largeUrl: "https://t.planespotters.net/large.jpg",
      link: "https://www.planespotters.net/photo/12345",
      photographer: "John Doe",
    });
  });

  it("falls back to registration lookup when hex returns empty photos", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ photos: [] }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            photos: [
              {
                thumbnail_large: { src: "https://t.planespotters.net/reg.jpg" },
                link: "https://www.planespotters.net/photo/999",
                photographer: "Jane Spotter",
              },
            ],
          }),
          { status: 200 }
        )
      );

    globalThis.fetch = fetchMock;

    const photo = await fetchPlanespottersPhoto("4010EE", "G-EZBZ");
    expect(photo?.photographer).toBe("Jane Spotter");
    expect(photo?.thumbnailUrl).toBe("https://t.planespotters.net/reg.jpg");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("rejects non-HTTPS photo links and degrades gracefully", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          photos: [
            {
              thumbnail_large: { src: "http://insecure.example.com/pic.jpg" },
              link: "http://insecure.example.com/photo/1",
              photographer: "Bad Actor",
            },
          ],
        }),
        { status: 200 }
      )
    );

    const photo = await fetchPlanespottersPhoto("4010EE", null);
    expect(photo).toBeNull();
  });

  it("degrades gracefully to null on timeout or error", async () => {
    globalThis.fetch = vi
      .fn()
      .mockRejectedValueOnce(new Error("Network failure"));
    const photo = await fetchPlanespottersPhoto("4010EE", null);
    expect(photo).toBeNull();
  });
});
