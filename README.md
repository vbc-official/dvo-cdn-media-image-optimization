# Automated Edge Image Resizing, AVIF/WebP, and CDN Cache Keys (Tối ưu ảnh tự động tại Edge với AVIF/WebP và CDN Cache Key)

> **Category / Danh mục:** Cloud, DevOps & Platform | **Repository:** `vbc-official/dvo-cdn-media-image-optimization` | **License:** MIT

- **EN:** Implements automated responsive image resizing, AVIF/WebP content negotiation, immutable asset caching, and clean CDN cache keys to slash bandwidth and boost LCP.
- **VI:** **Tối ưu ảnh tự động tại Edge với AVIF/WebP và CDN Cache Key** - Triển khai co giãn kích thước ảnh responsive tự động, chuyển đổi định dạng AVIF/WebP, cache tài nguyên bất biến và chuẩn hóa CDN cache key để giảm băng thông, tăng LCP.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Automated Edge Image Resizing, AVIF/WebP, and CDN Cache Keys** (**Tối ưu ảnh tự động tại Edge với AVIF/WebP và CDN Cache Key**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Pages serve multi-megabyte unoptimized PNG/JPEG uploads directly from origin or object storage.
- Core Web Vitals (LCP) suffer due to missing responsive srcset sizes or next-gen AVIF/WebP formats.
- CDN cache hit ratio is low because Vary headers or query strings fragment the cache.

**Sample Prompts (EN / VI):**
- *"Use `dvo-cdn-media-image-optimization` to execute Automated Edge Image Resizing, AVIF/WebP, and CDN Cache Keys for my current project."*
- *"Áp dụng skill `dvo-cdn-media-image-optimization` (Tối ưu ảnh tự động tại Edge với AVIF/WebP và CDN Cache Key) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Automated Edge Image Resizing, AVIF/WebP, and CDN Cache Keys."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Negotiate modern formats (AVIF, WebP) automatically at the CDN/edge and normalize Cache Keys by format and width rather than raw User-Agent.
- Separate immutable content-hashed assets (Cache-Control: public, max-age=31536000, immutable) from mutable uploads.
- Always enforce maximum allowed dimensions, format allowlists, and signed/whitelisted transform parameters to prevent image-resize DoS.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Origin & CDN Stack** | Object storage (S3/R2/GCS) and CDN/Transformer (Cloudflare Images, CloudFront+Lambda, Imgproxy). |
| **Target Breakpoints & Formats** | Responsive widths (e.g., 320, 640, 1024, 1600), quality targets, and AVIF/WebP support. |
| **Security & Abuse Controls** | Allowed source domains, max width/height, and HMAC URL signing if public. |
| **Cache Policy** | Edge TTL, browser TTL, and stale-while-revalidate rules. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Origin & CDN Stack": "<Object storage (S3/R2/GCS) and CDN/Transformer (>",
  "Target Breakpoints & Formats": "<Responsive widths (e.g., 320, 640, 1024, 1600), >",
  "Security & Abuse Controls": "<Allowed source domains, max width/height, and HM>",
  "Cache Policy": "<Edge TTL, browser TTL, and stale-while-revalidat>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Standardize Transform URLs and Abuse Limits
  - Restrict transforms to a fixed allowlist of widths and quality presets (or HMAC-signed URLs) to prevent cache-busting DoS.
  - Strip EXIF/GPS metadata by default on user-uploaded photos for privacy and smaller payloads.

### Step 2: Configure AVIF/WebP Content Negotiation
  - Enable automatic Accept header negotiation (AVIF first, WebP fallback, JPEG/PNG baseline).
  - Configure CDN cache key to include the normalized negotiated format (not raw Accept or User-Agent strings).

### Step 3: Set Cache-Control and Immutable Asset Headers
  - Serve hashed/versioned media with Cache-Control: public, max-age=31536000, immutable.
  - Set sensible edge TTLs and stale-while-revalidate for mutable catalog images.

### Step 4: Wire Frontend Responsive Markup
  - Emit srcset, sizes, width/height attributes (to prevent CLS), and fetchpriority='high' on the LCP hero image.
  - Use loading='lazy' on below-the-fold images only.

### Step 5: Verify Payload Reduction and Cache Hit Ratio
  - Inspect Content-Type, Content-Length, and CF-Cache-Status/X-Cache headers across Chrome/Safari Accept headers.
  - Confirm 60-80% byte savings on sample photos and >= 90% CDN cache hit ratio.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Never include raw User-Agent in CDN cache keys; it fragments the cache into thousands of copies.
- Never put loading='lazy' on the above-the-fold LCP hero image; it delays LCP.
- Always cap max resize dimensions (e.g., max_width = 2560px) and restrict source origins to prevent SSRF and CPU exhaustion.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Allowing arbitrary ?w=1..9999 parameters without HMAC signing or width snapping, enabling attackers to exhaust origin resize CPU and CDN cache.
- [!] Returning WebP/AVIF for the same URL without Vary: Accept or format-keyed CDN cache, serving AVIF bytes to browsers that expect JPEG.
- [!] Forgetting to strip GPS EXIF metadata from user-uploaded images.

### Verification Checklist
- [ ] Edge/CDN image transform config with width allowlist or HMAC signing
- [ ] Normalized CDN cache key configuration supporting AVIF/WebP
- [ ] Immutable Cache-Control headers and EXIF stripping enabled
- [ ] Verified payload size reduction and cache HIT headers across formats

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dvo-cdn-media-image-optimization.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dvo-cdn-media-image-optimization` (Windows) or `~/.gemini/config/plugins/dvo-cdn-media-image-optimization` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dvo-cdn-media-image-optimization/` into `.agents/skills/dvo-cdn-media-image-optimization` or `.claude/skills/dvo-cdn-media-image-optimization`.

### Repository Layout / Cấu trúc tệp
```text
dvo-cdn-media-image-optimization/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dvo-cdn-media-image-optimization/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
