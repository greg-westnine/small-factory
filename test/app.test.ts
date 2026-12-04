import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { getLink, resetStore } from "../src/store";

const app = createApp();

beforeEach(() => {
  resetStore();
});

describe("GET /", () => {
  it("serves the browser UI", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/html");
    expect(res.text).toContain("tinylinks");
  });

  it("renders the destination as a link that opens in a new tab", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.text).toContain(
      '<tr><th>Points to</th><td><a class="dest" target="_blank" rel="noopener noreferrer"></a></td></tr>',
    );
    // The URL is user input: it must be set through DOM properties, never joined into HTML.
    expect(res.text).toContain("dest.href = link.url");
    expect(res.text).toContain("dest.textContent = link.url");
    expect(res.text).not.toMatch(/['"]\s*\+\s*link\.url/);
    // The Short link and Stats rows are unchanged.
    expect(res.text).toContain('<table><tr><th>Short link</th><td><a target="_blank"></a></td></tr>');
    expect(res.text).toContain('<tr><th>Stats</th><td><a class="stats" target="_blank"></a></td></tr></table>');
  });

  it("accepts several URLs, one per line, and shortens each one", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.text).toContain('<textarea name="url"');
    expect(res.text).toContain('.split("\\n")');
    // Each URL is posted to /links in turn and gets its own result table.
    expect(res.text).toContain("for (const url of urls)");
    expect(res.text).toContain("result.appendChild(item)");
  });

  it("shortens every URL a multi-URL submission posts", async () => {
    const urls = ["https://example.com", "https://example.org"];
    const slugs: string[] = [];
    for (const url of urls) {
      const res = await request(app).post("/links").send({ url });
      expect(res.status).toBe(201);
      expect(res.body.url).toBe(url);
      slugs.push(res.body.slug);
    }
    expect(new Set(slugs).size).toBe(2);
  });
});

describe("POST /links", () => {
  it("creates a link with a generated slug", async () => {
    const res = await request(app).post("/links").send({ url: "https://example.com" });
    expect(res.status).toBe(201);
    expect(res.body.url).toBe("https://example.com");
    expect(res.body.slug).toMatch(/^[a-z0-9]{6}$/);
    expect(res.body.visits).toBe(0);
  });

  it("accepts a custom slug", async () => {
    const res = await request(app).post("/links").send({ url: "https://example.com", slug: "docs" });
    expect(res.status).toBe(201);
    expect(res.body.slug).toBe("docs");
  });

  it("rejects an invalid url", async () => {
    const res = await request(app).post("/links").send({ url: "not-a-url" });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain("url");
  });

  it("rejects a non-http url", async () => {
    const res = await request(app).post("/links").send({ url: "ftp://example.com" });
    expect(res.status).toBe(400);
  });

  it("rejects an invalid slug", async () => {
    const res = await request(app).post("/links").send({ url: "https://example.com", slug: "Bad Slug!" });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain("slug");
  });

  it("rejects a duplicate slug", async () => {
    await request(app).post("/links").send({ url: "https://example.com", slug: "docs" });
    const res = await request(app).post("/links").send({ url: "https://example.org", slug: "docs" });
    expect(res.status).toBe(409);
  });
});

describe("GET /:slug", () => {
  it("redirects to the stored url", async () => {
    await request(app).post("/links").send({ url: "https://example.com", slug: "docs" });
    const res = await request(app).get("/docs");
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("https://example.com");
  });

  it("counts visits", async () => {
    await request(app).post("/links").send({ url: "https://example.com", slug: "docs" });
    await request(app).get("/docs");
    await request(app).get("/docs");
    const stats = await request(app).get("/links/docs/stats");
    expect(stats.status).toBe(200);
    expect(stats.body.visits).toBe(2);
  });

  it("404s on an unknown slug", async () => {
    const res = await request(app).get("/nope");
    expect(res.status).toBe(404);
  });

  it("returns 410 for a link older than 30 days", async () => {
    await request(app).post("/links").send({ url: "https://example.com", slug: "docs" });
    getLink("docs")!.createdAt = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app).get("/docs");
    expect(res.status).toBe(410);
    expect(res.body.error).toContain("expired");
  });

  it("still redirects a link just under 30 days old", async () => {
    await request(app).post("/links").send({ url: "https://example.com", slug: "docs" });
    getLink("docs")!.createdAt = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app).get("/docs");
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("https://example.com");
  });
});

describe("GET /links/:slug/stats", () => {
  it("404s on an unknown slug", async () => {
    const res = await request(app).get("/links/nope/stats");
    expect(res.status).toBe(404);
  });

  it("still returns stats for an expired link", async () => {
    await request(app).post("/links").send({ url: "https://example.com", slug: "docs" });
    getLink("docs")!.createdAt = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app).get("/links/docs/stats");
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe("docs");
  });
});
