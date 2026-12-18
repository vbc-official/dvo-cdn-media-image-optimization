---
name: dvo-cdn-media-image-optimization
description: >-
  Use when: Pages serve multi-megabyte unoptimized PNG/JPEG uploads directly from origin or object storage. Implements automated responsive image resizing, AVIF/WebP content negotiation, immutable asset caching, and clean CDN cache keys to slash bandwidth and boost LCP. Produces: Edge/CDN image transform config with width allowlist or HMAC signing. | Kích hoạt khi cần: Tối ưu ảnh tự động tại Edge với AVIF/WebP và CDN Cache Key - Triển khai co giãn kích thước ảnh responsive tự động, chuyển đổi định dạng AVIF/WebP, cache tài nguyên bất biến và chuẩn hóa CDN cache key để giảm băng thông, tăng LCP..
---

# Automated Edge Image Resizing, AVIF/WebP, and CDN Cache Keys (Tối ưu ảnh tự động tại Edge với AVIF/WebP và CDN Cache Key)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Cloud, DevOps & Platform | **Repository:** `vbc-official/dvo-cdn-media-image-optimization`
> **VI Summary:** Triển khai co giãn kích thước ảnh responsive tự động, chuyển đổi định dạng AVIF/WebP, cache tài nguyên bất biến và chuẩn hóa CDN cache key để giảm băng thông, tăng LCP.

## 1. When to Use / Khi nào kích hoạt
- Pages serve multi-megabyte unoptimized PNG/JPEG uploads directly from origin or object storage.
- Core Web Vitals (LCP) suffer due to missing responsive srcset sizes or next-gen AVIF/WebP formats.
- CDN cache hit ratio is low because Vary headers or query strings fragment the cache.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Negotiate modern formats (AVIF, WebP) automatically at the CDN/edge and normalize Cache Keys by format and width rather than raw User-Agent.
- Separate immutable content-hashed assets (Cache-Control: public, max-age=31536000, immutable) from mutable uploads.
- Always enforce maximum allowed dimensions, format allowlists, and signed/whitelisted transform parameters to prevent image-resize DoS.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Origin & CDN Stack** | Object storage (S3/R2/GCS) and CDN/Transformer (Cloudflare Images, CloudFront+Lambda, Imgproxy). |
| **Target Breakpoints & Formats** | Responsive widths (e.g., 320, 640, 1024, 1600), quality targets, and AVIF/WebP support. |
| **Security & Abuse Controls** | Allowed source domains, max width/height, and HMAC URL signing if public. |
| **Cache Policy** | Edge TTL, browser TTL, and stale-while-revalidate rules. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Never include raw User-Agent in CDN cache keys; it fragments the cache into thousands of copies.
- Never put loading='lazy' on the above-the-fold LCP hero image; it delays LCP.
- Always cap max resize dimensions (e.g., max_width = 2560px) and restrict source origins to prevent SSRF and CPU exhaustion.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Allowing arbitrary ?w=1..9999 parameters without HMAC signing or width snapping, enabling attackers to exhaust origin resize CPU and CDN cache.
- [!] Returning WebP/AVIF for the same URL without Vary: Accept or format-keyed CDN cache, serving AVIF bytes to browsers that expect JPEG.
- [!] Forgetting to strip GPS EXIF metadata from user-uploaded images.

### Verification Checklist
- [ ] Edge/CDN image transform config with width allowlist or HMAC signing
- [ ] Normalized CDN cache key configuration supporting AVIF/WebP
- [ ] Immutable Cache-Control headers and EXIF stripping enabled
- [ ] Verified payload size reduction and cache HIT headers across formats
