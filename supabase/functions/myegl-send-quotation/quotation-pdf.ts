import { PDFDocument, rgb, StandardFonts } from "npm:pdf-lib@1.17.1";

const LOGO_URL = "https://www.ersygloballogistics.com/egl-mark.png";
const MM = 72 / 25.4;

async function fetchLogo() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const response = await fetch(LOGO_URL, { signal: controller.signal });
    clearTimeout(timer);
    if (!response.ok) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length < 8 || bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4e || bytes[3] !== 0x47) return null;
    return bytes;
  } catch {
    return null;
  }
}

export async function createQuotationAttachment(job, issueDate) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const c = (r, g, b) => rgb(r / 255, g / 255, b / 255);
  // Navy and gold, the same colours as the website and the portal PDFs.
  const NAVY = c(11, 34, 57), TEAL = c(196, 145, 42), TEALDK = c(138, 98, 18), MUTED = c(91, 111, 127);
  const LINE = c(220, 230, 236), SOFT = c(243, 248, 250), WHITE = c(255, 255, 255);
  const width = 210 * MM, height = 297 * MM, L = 14, R = 196, W = R - L;
  const clean = value => String(value ?? "").normalize("NFKC").replace(/[‐-―]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/•/g, "-").replace(/→/g, " > ").replace(/[^\x20-\x7e\xa0-\xff\n]/g, "?");
  const reference = clean(job.reference || "Quotation");
  const stamp = new Date(issueDate + "T00:00:00Z");
  pdf.setTitle("ERSY GLOBAL quotation " + reference);
  pdf.setAuthor("ERSY GLOBAL");
  pdf.setCreationDate(stamp);
  pdf.setModificationDate(stamp);

  const logoBytes = await fetchLogo();
  let logo = null;
  if (logoBytes) { try { logo = await pdf.embedPng(logoBytes); } catch { logo = null; } }

  let page, y;
  const px = mm => mm * MM, py = mm => height - mm * MM;
  const text = (value, x, top, size = 9.5, font = regular, color = NAVY, align = "left") => {
    const s = clean(value);
    let xx = x * MM;
    if (align === "right") xx -= font.widthOfTextAtSize(s, size);
    else if (align === "center") xx -= font.widthOfTextAtSize(s, size) / 2;
    page.drawText(s, { x: xx, y: py(top), size, font, color });
  };
  const rect = (x, top, w, h, color) => page.drawRectangle({ x: px(x), y: py(top + h), width: px(w), height: px(h), color });
  const rounded = (x, top, w, h, r, fill, border) => {
    const X = px(x), Y = px(top), Wd = px(w), Ht = px(h), Rr = px(r);
    const d = `M ${X + Rr} ${Y} H ${X + Wd - Rr} Q ${X + Wd} ${Y} ${X + Wd} ${Y + Rr} V ${Y + Ht - Rr} Q ${X + Wd} ${Y + Ht} ${X + Wd - Rr} ${Y + Ht} H ${X + Rr} Q ${X} ${Y + Ht} ${X} ${Y + Ht - Rr} V ${Y + Rr} Q ${X} ${Y} ${X + Rr} ${Y} Z`;
    page.drawSvgPath(d, { x: 0, y: height, color: fill, borderColor: border, borderWidth: border ? 0.6 : 0 });
  };
  const hline = (x1, x2, top, color = LINE) => page.drawLine({ start: { x: px(x1), y: py(top) }, end: { x: px(x2), y: py(top) }, thickness: 0.6, color });
  const wrapped = (value, maxMm, font, size) => {
    const result = [];
    for (const paragraph of clean(value).split("\n")) {
      let line = "";
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        const candidate = line ? line + " " + word : word;
        if (font.widthOfTextAtSize(candidate, size) <= maxMm * MM) { line = candidate; continue; }
        if (line) result.push(line);
        line = "";
        if (font.widthOfTextAtSize(word, size) > maxMm * MM) {
          let part = "";
          for (const ch of word) { if (font.widthOfTextAtSize(part + ch, size) > maxMm * MM) { result.push(part); part = ch; } else part += ch; }
          line = part;
        } else line = word;
      }
      result.push(line);
    }
    return result;
  };

  function pageTop(first) {
    rect(0, 0, 210, 3, NAVY);
    rect(0, 0, 67, 3, TEAL);
    if (first) {
      if (logo) {
        const lh = 20, lw = lh * logo.width / logo.height;
        page.drawImage(logo, { x: px(L), y: py(9 + lh), width: px(lw), height: px(lh) });
        const tx = L + lw + 4;
        text("ERSY ", tx, 19, 20, bold, NAVY);
        text("GLOBAL", tx + bold.widthOfTextAtSize("ERSY ", 20) / MM, 19, 20, bold, TEALDK);
        text("L O G I S T I C S", tx, 25.5, 7.5, bold, NAVY);
      } else text("ERSY GLOBAL", L, 22, 20, bold, NAVY);
      text("QUOTATION", R, 24, 27, bold, NAVY, "right");
      text("Prepared for your logistics request", R, 31, 8.5, regular, MUTED, "right");
    } else {
      text("ERSY GLOBAL LOGISTICS", L, 12, 8, bold, NAVY);
      text("Quotation " + reference, R, 12, 8, regular, MUTED, "right");
      hline(L, R, 15);
    }
  }
  function newPage(first) { page = pdf.addPage([width, height]); pageTop(first); y = first ? 40 : 24; }
  const ensure = h => { if (y + h > 268) newPage(false); };
  function sectionTitle(s) {
    ensure(16);
    text(s.toUpperCase(), L, y, 9, bold, NAVY);
    rect(L, y + 1.6, 9, 0.7, TEAL);
    hline(L + 11, R, y + 2);
    y += 9;
  }
  function card(x, top, w, h, title) {
    rounded(x, top, w, h, 2.5, SOFT, LINE);
    rect(x, top + 4, 1, h - 8, TEAL);
    text(title.toUpperCase(), x + 5, top + 7, 7, bold, TEALDK);
  }

  newPage(true);
  const details = job.request_details || {};
  const name = job.customer_name || details.contact_name || details.name || details.customer_name;
  const email = String(job.customer_email || "");
  const phone = details.phone || "";
  const serviceNames = { "shop-ship": "Shop & Ship", "buy-for-me": "Buy For Me", "freight": "Freight Forwarding", "procurement": "Procurement & Sourcing", "warehousing": "Warehousing & Fulfillment", "purchasing": "International Purchasing" };
  const service = serviceNames[job.service_type] || String(job.service_type || "Logistics services").replaceAll("-", " ").replaceAll("_", " ");
  const dateText = v => { const d = new Date(v); return !v || Number.isNaN(d.getTime()) ? String(v || "-") : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }); };

  const facts = [["Quotation no.", reference], ["Issue date", dateText(issueDate)], ["Valid until", dateText(job.quotation_valid_until)]];
  rounded(L, y, W, 16, 2.5, NAVY);
  facts.forEach(([k, v], i) => {
    const x = L + 6 + i * (W / facts.length);
    text(k.toUpperCase(), x, y + 6, 6, bold, c(127, 227, 227));
    text(String(v).slice(0, 26), x, y + 12, 9.5, bold, WHITE);
    if (i) page.drawLine({ start: { x: px(L + i * (W / facts.length)), y: py(y + 3.5) }, end: { x: px(L + i * (W / facts.length)), y: py(y + 12.5) }, thickness: 0.6, color: c(43, 74, 102) });
  });
  y += 16 + 7;

  const cw = (W - 5) / 2, ch = 33;
  card(L, y, cw, ch, "Prepared for");
  const who = name || email || "Customer";
  const whoLines = wrapped(who, cw - 10, bold, 10).slice(0, 2);
  whoLines.forEach((ln, i) => text(ln, L + 5, y + 14 + i * 4.6, 10, bold, NAVY));
  let cy = y + 14 + whoLines.length * 4.6 + 1.4;
  if (name && email) { text(email, L + 5, cy, 8.5, regular, MUTED); cy += 5; }
  if (details.company) { text(String(details.company).slice(0, 44), L + 5, cy, 8.5, regular, MUTED); cy += 5; }
  if (phone) text(String(phone), L + 5, cy, 8.5, regular, MUTED);
  const x2 = L + cw + 5;
  card(x2, y, cw, ch, "Request details");
  text(service, x2 + 5, y + 14, 10, bold, NAVY);
  const kv = (k, v, top) => { text(k, x2 + 5, top, 6.5, bold, MUTED); text(wrapped(v, cw - 30, regular, 8.8)[0] || "", x2 + 24, top, 8.8, regular, NAVY); };
  kv("ROUTE", (job.origin || "To be confirmed") + "  >  " + (job.destination || "To be confirmed"), y + 21);
  kv("REFERENCE", reference, y + 26.5);
  if (job.estimated_transit_date) kv("EST. DATE", String(job.estimated_transit_date), y + 32);
  y += ch + 9;

  const services = Array.isArray(job.included_services) ? job.included_services : String(job.included_services || "").split("\n").filter(Boolean);
  sectionTitle("Scope of services included");
  const half = (W - 4) / 2;
  const list = services.length ? services.map(String) : ["Services as agreed in your request"];
  for (let i = 0; i < list.length; i += 2) {
    ensure(8);
    for (let k = 0; k < 2 && i + k < list.length; k++) {
      const x = L + k * (half + 4);
      page.drawCircle({ x: px(x + 2.3), y: py(y - 1.1), size: px(2.1), color: TEALDK });
      text(String(i + k + 1), x + 2.3, y - 0.2, 6, bold, WHITE, "center");
      text(wrapped(list[i + k], half - 8, regular, 9)[0] || "", x + 7, y, 9);
    }
    y += 7.2;
  }
  y += 3;

  ensure(36);
  const bw = 88, bx = R - bw;
  rounded(bx, y, bw, 25, 2.5, SOFT, LINE);
  text("QUOTATION TOTAL", bx + 6, y + 7, 6.8, bold, MUTED);
  text((job.currency || "AED") + " " + Number(job.quoted_total).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), bx + 6, y + 17, 18, bold, NAVY);
  text("Excludes duties, taxes and third-party charges unless stated.", bx + 6, y + 22, 6.2, regular, MUTED);
  text("HOW TO ACCEPT", L, y + 7, 7, bold, TEALDK);
  wrapped("Create an account or sign in to MyEGL using the email address on this quotation, then choose Accept quotation. You can also request a revision.", bx - L - 8, regular, 8.5).slice(0, 4).forEach((ln, i) => text(ln, L, y + 13 + i * 3.9, 8.5, regular, NAVY));
  text("www.ersygloballogistics.com/myegl/", L, y + 24, 8.5, bold, TEALDK);
  y += 25 + 10;

  sectionTitle("Payment options");
  ensure(26);
  const pw = (W - 8) / 3;
  [["Card payment", "Pay securely by debit or credit card using the payment link on your invoice."], ["PayPal", "Pay with PayPal, or as a guest by card, using the link on your invoice."], ["Bank transfer", "Bank details are issued with your official invoice."]].forEach(([t, d], i) => {
    const x = L + i * (pw + 4);
    rounded(x, y, pw, 22, 2.5, WHITE, LINE);
    text(t, x + 4.5, y + 7, 9, bold, NAVY);
    wrapped(d, pw - 9, regular, 7.6).slice(0, 3).forEach((ln, k) => text(ln, x + 4.5, y + 12 + k * 3.5, 7.6, regular, MUTED));
  });
  y += 22 + 10;

  sectionTitle("Terms and conditions");
  const terms = String(job.quotation_terms || "").split(/\r?\n/).map(v => v.trim().replace(/^[•\-]\s*|^\d+[.)]\s*/, "")).filter(Boolean);
  if (job.quotation_valid_until && !terms.some(v => /valid until/i.test(v))) terms.push("This quotation is valid until " + dateText(job.quotation_valid_until) + ".");
  for (const term of terms.length ? terms : ["Quotation subject to acceptance of the agreed scope and terms."]) {
    const lines = wrapped(term, W - 6, regular, 8);
    ensure(lines.length * 4 + 2);
    page.drawCircle({ x: px(L + 1.2), y: py(y - 1), size: px(0.7), color: TEAL });
    lines.forEach((ln, i) => text(ln, L + 4.5, y + i * 3.9, 8, regular, NAVY));
    y += lines.length * 3.9 + 1.8;
  }

  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    page = p;
    hline(L, R, 283);
    text("CWS-1V-1000834, 26th Floor, Amber Gem Tower, Ajman, United Arab Emirates", L, 288, 6.8, regular, MUTED);
    text("sales@ersygloballogistics.com   |   +971 55 658 1004   |   www.ersygloballogistics.com", L, 292, 6.8, regular, MUTED);
    text("Page " + (i + 1) + " of " + pages.length, R, 292, 6.8, regular, MUTED, "right");
  });
  const bytes = await pdf.save();
  return { filename: "ERSY-GLOBAL-Quotation-" + reference.replace(/[^A-Za-z0-9-]/g, "") + ".pdf", content: await pdf.saveAsBase64(), bytes };
}
