// Pink Tips "is she live on TikTok?" checker. Standalone Google Apps Script (Web app, access: Anyone).
// The site (live.js) asks this address every ~90 s; the answer is remembered for 60 s, so TikTok is fetched at most once a minute.
// TikTok has no official free "is live" call: this reads the public profile page, where `roomId` is empty when she is offline.
var USER = "pink_tips_mrw";

function doGet() {
  var cache = CacheService.getScriptCache();
  var out = cache.get("live");
  if (out === null) {
    out = "error";
    try {
      var r = UrlFetchApp.fetch("https://www.tiktok.com/@" + USER, {
        muteHttpExceptions: true,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9"
        }
      });
      var m = r.getResponseCode() === 200 && /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/.exec(r.getContentText());
      if (m) {
        var info = JSON.parse(m[1])["__DEFAULT_SCOPE__"]["webapp.user-detail"].userInfo;
        out = info.user.roomId ? "live" : "off";   // roomId is "" offline, a number while live
      }
    } catch (e) {}
    cache.put("live", out, out === "error" ? 20 : 60);
  }
  return ContentService.createTextOutput(JSON.stringify({ live: out === "live", ok: out !== "error" })).setMimeType(ContentService.MimeType.JSON);
}
