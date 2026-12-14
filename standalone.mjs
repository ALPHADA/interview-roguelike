import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const read = (path, format = "utf8") => readFileSync("dist/" + path, format);
const images = Object.fromEntries(
  readdirSync("dist/office")
    .filter((f) => f.endsWith(".webp"))
    .map((f) => [
      f.slice(0, -5),
      "data:image/webp;base64," + read("office/" + f, "base64"),
    ]),
);
const html = read("index.html")
  .replace(
    /<link rel="stylesheet" crossorigin href=".\/(.*?)">/,
    (_, path) =>
      "<style>" +
      read(path).replace(
        "../font.woff2",
        "data:font/woff2;base64," + read("font.woff2", "base64"),
      ) +
      "</style>",
  )
  .replace(
    /<script type="module" crossorigin src=".\/(.*?)"><\/script>/,
    (_, path) =>
      '<script type="module">window.pictures=' +
      JSON.stringify(images) +
      ";" +
      read(path).replaceAll("</script", "<\\/script") +
      "</script>",
  );
writeFileSync("interview.html", html + "<!-- " + read("OFL.txt") + " -->");
