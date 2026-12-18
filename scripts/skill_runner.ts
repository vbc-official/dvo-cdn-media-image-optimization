import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
