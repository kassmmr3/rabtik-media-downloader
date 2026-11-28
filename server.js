const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const youtubeDl = require("youtube-dl-exec");

const app = express();
const port = Number(process.env.PORT || 3000);
const downloadDir = path.join(__dirname, "downloads");

fs.mkdirSync(downloadDir, { recursive: true });
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/downloads", express.static(downloadDir, {
  setHeaders(res) {
    res.setHeader("Cache-Control", "no-store");
  }
}));

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

app.post("/api/download", async (req, res) => {
  const url = String(req.body?.url || "").trim();
  if (!isHttpUrl(url)) {
    return res.status(400).json({ error: "أدخل رابطاً صحيحاً يبدأ بـ https://" });
  }

  const jobId = crypto.randomBytes(8).toString("hex");
  const outputTemplate = path.join(downloadDir, `${jobId}.%(ext)s`);

  try {
    await youtubeDl(url, {
      noPlaylist: true,
      noWarnings: true,
      restrictFilenames: true,
      format: "bv*+ba/b",
      mergeOutputFormat: "mp4",
      output: outputTemplate
    });

    const file = fs.readdirSync(downloadDir).find(name => name.startsWith(`${jobId}.`));
    if (!file) {
      return res.status(404).json({ error: "تعذر العثور على الملف بعد التنزيل" });
    }

    res.json({
      fileName: file,
      downloadUrl: `/downloads/${encodeURIComponent(file)}`
    });
  } catch (error) {
    const message = String(error.stderr || error.message || "").slice(0, 500);
    res.status(422).json({
      error: "تعذر تنزيل هذا الرابط. تأكد أنه عام وأنه من منصة مدعومة.",
      details: message
    });
  }
});

app.listen(port, () => {
  console.log(`Media Downloader running at http://localhost:${port}`);
});
