#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "147",
  "slug": "dvo-cdn-media-image-optimization",
  "title": "Automated Edge Image Resizing, AVIF/WebP, and CDN Cache Keys",
  "description": "Implements automated responsive image resizing, AVIF/WebP content negotiation, immutable asset caching, and clean CDN cache keys to slash bandwidth and boost LCP.",
  "category": "Cloud, DevOps & Platform",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Origin & CDN Stack",
      "detail": "Object storage (S3/R2/GCS) and CDN/Transformer (Cloudflare Images, CloudFront+Lambda, Imgproxy)."
    },
    {
      "field": "Target Breakpoints & Formats",
      "detail": "Responsive widths (e.g., 320, 640, 1024, 1600), quality targets, and AVIF/WebP support."
    },
    {
      "field": "Security & Abuse Controls",
      "detail": "Allowed source domains, max width/height, and HMAC URL signing if public."
    },
    {
      "field": "Cache Policy",
      "detail": "Edge TTL, browser TTL, and stale-while-revalidate rules."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Standardize Transform URLs and Abuse Limits",
      "actions": [
        "Restrict transforms to a fixed allowlist of widths and quality presets (or HMAC-signed URLs) to prevent cache-busting DoS.",
        "Strip EXIF/GPS metadata by default on user-uploaded photos for privacy and smaller payloads."
      ]
    },
    {
      "stepTitle": "Configure AVIF/WebP Content Negotiation",
      "actions": [
        "Enable automatic Accept header negotiation (AVIF first, WebP fallback, JPEG/PNG baseline).",
        "Configure CDN cache key to include the normalized negotiated format (not raw Accept or User-Agent strings)."
      ]
    },
    {
      "stepTitle": "Set Cache-Control and Immutable Asset Headers",
      "actions": [
        "Serve hashed/versioned media with Cache-Control: public, max-age=31536000, immutable.",
        "Set sensible edge TTLs and stale-while-revalidate for mutable catalog images."
      ]
    },
    {
      "stepTitle": "Wire Frontend Responsive Markup",
      "actions": [
        "Emit srcset, sizes, width/height attributes (to prevent CLS), and fetchpriority='high' on the LCP hero image.",
        "Use loading='lazy' on below-the-fold images only."
      ]
    },
    {
      "stepTitle": "Verify Payload Reduction and Cache Hit Ratio",
      "actions": [
        "Inspect Content-Type, Content-Length, and CF-Cache-Status/X-Cache headers across Chrome/Safari Accept headers.",
        "Confirm 60-80% byte savings on sample photos and >= 90% CDN cache hit ratio."
      ]
    }
  ],
  "rules": [
    "Never include raw User-Agent in CDN cache keys; it fragments the cache into thousands of copies.",
    "Never put loading='lazy' on the above-the-fold LCP hero image; it delays LCP.",
    "Always cap max resize dimensions (e.g., max_width = 2560px) and restrict source origins to prevent SSRF and CPU exhaustion."
  ],
  "pitfalls": [
    "Allowing arbitrary ?w=1..9999 parameters without HMAC signing or width snapping, enabling attackers to exhaust origin resize CPU and CDN cache.",
    "Returning WebP/AVIF for the same URL without Vary: Accept or format-keyed CDN cache, serving AVIF bytes to browsers that expect JPEG.",
    "Forgetting to strip GPS EXIF metadata from user-uploaded images."
  ],
  "checklist": [
    "Edge/CDN image transform config with width allowlist or HMAC signing",
    "Normalized CDN cache key configuration supporting AVIF/WebP",
    "Immutable Cache-Control headers and EXIF stripping enabled",
    "Verified payload size reduction and cache HIT headers across formats"
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
