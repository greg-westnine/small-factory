// The browser UI, served at GET /. Kept as a single inline document so the
// store stays the only state and the build stays a plain tsc run (no asset
// copying, no frontend toolchain).
export const indexHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>tinylinks</title>
<style>
  :root { color-scheme: light dark; }
  body {
    font-family: system-ui, sans-serif;
    max-width: 40rem;
    margin: 3rem auto;
    padding: 0 1rem;
    line-height: 1.5;
  }
  h1 { font-size: 1.5rem; }
  form { display: flex; flex-direction: column; gap: 0.75rem; margin: 1.5rem 0; }
  label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.9rem; }
  input, textarea {
    font: inherit;
    padding: 0.5rem;
    border: 1px solid #8886;
    border-radius: 0.375rem;
  }
  button {
    font: inherit;
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 0.375rem;
    background: #2563eb;
    color: white;
    cursor: pointer;
    align-self: flex-start;
  }
  button:hover { background: #1d4ed8; }
  #result { margin-top: 1rem; }
  .error { color: #dc2626; }
  code { background: #8882; padding: 0.1rem 0.35rem; border-radius: 0.25rem; }
  table { border-collapse: collapse; margin-top: 0.5rem; }
  td, th { text-align: left; padding: 0.25rem 1rem 0.25rem 0; }
</style>
</head>
<body>
<h1>tinylinks</h1>
<p>Create a short link. Leave the slug blank to get a random one.
To shorten several links at once, enter one URL per line and leave the slug blank.</p>

<form id="create-form">
  <label>URL (one per line)
    <textarea name="url" rows="3" placeholder="https://example.com" required></textarea>
  </label>
  <label>Slug (optional)
    <input name="slug" type="text" placeholder="docs" pattern="[a-z0-9-]{1,32}">
  </label>
  <button type="submit">Shorten</button>
</form>

<div id="result"></div>

<script>
  const form = document.getElementById("create-form");
  const result = document.getElementById("result");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const urls = String(data.get("url"))
      .split("\\n")
      .map((u) => u.trim())
      .filter((u) => u);
    const slug = data.get("slug");
    result.innerHTML = "";

    // A custom slug can only belong to one link.
    if (urls.length > 1 && slug) {
      showError("leave the slug blank when shortening more than one URL");
      return;
    }

    let allOk = true;
    for (const url of urls) {
      const body = { url };
      if (slug) body.slug = slug;

      const res = await fetch("/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const link = await res.json();

      if (!res.ok) {
        allOk = false;
        showError(urls.length > 1 ? url + ": " + link.error : link.error);
        continue;
      }
      showLink(link);
    }
    if (allOk) form.reset();
  });

  function showError(message) {
    const p = document.createElement("p");
    p.className = "error";
    p.textContent = message;
    result.appendChild(p);
  }

  function showLink(link) {
    const item = document.createElement("div");
    const shortUrl = location.origin + "/" + link.slug;
    item.innerHTML =
      '<table><tr><th>Short link</th><td><a target="_blank"></a></td></tr>' +
      '<tr><th>Points to</th><td><a class="dest" target="_blank" rel="noopener noreferrer"></a></td></tr>' +
      '<tr><th>Stats</th><td><a class="stats" target="_blank"></a></td></tr></table>';
    const a = item.querySelector("a");
    a.href = shortUrl;
    a.textContent = shortUrl;
    const dest = item.querySelector(".dest");
    dest.href = link.url;
    dest.textContent = link.url;
    const stats = item.querySelector(".stats");
    stats.href = "/links/" + link.slug + "/stats";
    stats.textContent = "/links/" + link.slug + "/stats";
    result.appendChild(item);
  }
</script>
</body>
</html>
`;
