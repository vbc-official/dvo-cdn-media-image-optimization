#!/usr/bin/env python3
"""Python runner and input validator for dvo-cdn-media-image-optimization."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
