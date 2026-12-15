"use client";
// Mobile and look-and-feel audit page. Must be served from the SAME origin as the pages it checks.
import { useEffect, useRef, useState } from "react";

const PAGES = ["/", "/products", "/products/21", "/services", "/productsourcing",
  "/global-reach", "/about", "/warranty", "/contact", "/auth/login"];
const DEVICES = [
  { name: "Android", w: 360, h: 800 },
  { name: "iPhone", w: 390, h: 844 },
  { name: "Tablet", w: 768, h: 1024 },
];
const MANUAL = [
  "Menu and both dropdowns open and close by tap",
  "Text wraps cleanly and nothing overlaps",
  "Colors, spacing and buttons match across pages",
  "Images are sharp and show the right part",
  "The main action on each page is obvious",
];

function inScroller(el, win) {
  for (let p = el.parentElement; p && p !== el.ownerDocument.body; p = p.parentElement) {
    if (/auto|scroll|hidden/.test(win.getComputedStyle(p).overflowX)) return true;
  }
  return false;
}

function measure(frame) {
  const win = frame.contentWindow;
  const doc = frame.contentDocument;
  const vw = doc.documentElement.clientWidth;
  const style = (e) => win.getComputedStyle(e);
  const label = (e) => (e.innerText || e.getAttribute("aria-label") || e.name || e.tagName)
    .trim().replace(/\s+/g, " ").slice(0, 30);
  const all = [...doc.body.querySelectorAll("*")]
    .filter((e) => e.getClientRects().length && style(e).visibility !== "hidden");
  const unique = (list) => [...new Set(list)];
  const textEls = all.filter((e) =>
    [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));

  const tooWide = all.filter((e) => e.getBoundingClientRect().right > vw + 1 && !inScroller(e, win));
  const smallTaps = all.filter((e) => {
    if (!e.matches("a,button,select,input:not([type=hidden])") || e.closest("p")) return false;
    const r = e.getBoundingClientRect();
    return r.width < 44 || r.height < 44;
  });
  const buttons = all.filter((e) => e.matches("button,[type=submit]"));

  let submitCovered = null;
  const submit = doc.querySelector("button[type=submit], input[type=submit]");
  if (submit) {
    win.scrollTo(0, submit.getBoundingClientRect().bottom + win.scrollY - win.innerHeight);
    const r = submit.getBoundingClientRect();
    submitCovered = [r.left + 5, r.right - 5].some((x) => {
      const top = doc.elementFromPoint(x, r.top + r.height / 2);
      return top && !submit.contains(top);
    });
    win.scrollTo(0, 0);
  }

  return {
    "Sideways scroll (px)": Math.max(0, doc.documentElement.scrollWidth - vw),
    "Elements past the right edge": unique(tooWide.map(label)).slice(0, 5),
    "Tap targets under 44 px": unique(smallTaps.map(label)).slice(0, 10),
    "Text elements under 12 px": textEls.filter((e) => parseFloat(style(e).fontSize) < 12).length,
    "Broken images": [...doc.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    "Submit button covered": submitCovered,
    "Page length (screens)": +(doc.body.scrollHeight / win.innerHeight).toFixed(1),
    "Font families": unique(textEls.map((e) => style(e).fontFamily.split(",")[0])),
    "Font sizes used": unique(textEls.map((e) => style(e).fontSize)).length,
    "Button styles (color / radius)": unique(buttons.map(
      (e) => `${style(e).backgroundColor} / ${style(e).borderRadius}`)),
  };
}

export default function MobileAudit() {
  const [path, setPath] = useState("/");
  const [results, setResults] = useState({});
  const [copied, setCopied] = useState("");
  const frames = useRef({});

  // Only runs on hosts starting with "dev." (or when NEXT_PUBLIC_ENABLE_AUDIT=true at build time).
  const [allowed, setAllowed] = useState(null);
  useEffect(() => {
    setAllowed(process.env.NEXT_PUBLIC_ENABLE_AUDIT === "true" ||
      window.location.hostname.startsWith("dev."));
  }, []);
  if (allowed === null) return null;
  if (!allowed) return <p>Not available.</p>;

  const check = (device) => {
    const frame = frames.current[device];
    // Wait for client-side rendering and images to settle.
    setTimeout(() => {
      let data;
      try { data = measure(frame); }
      catch (err) { data = { Error: `Could not read the frame: ${err.message}` }; }
      setResults((old) => ({ ...old, [`${device} ${path}`]: data }));
    }, 1500);
  };

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(results, null, 2));
      setCopied("Report copied");
    } catch {
      setCopied("Copy failed. Select the results and copy by hand.");
    }
  };

  return (
    <main style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
      <h1>Mobile and look-and-feel audit</h1>

      <label>
        Page{" "}
        <select value={path} onChange={(e) => setPath(e.target.value)} style={{ minHeight: 44 }}>
          {PAGES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </label>{" "}
      <button onClick={copyReport} style={{ minHeight: 44 }}>Copy report</button>{" "}
      <span role="status">{copied}</span>

      <div style={{ display: "flex", gap: 16, overflowX: "auto", alignItems: "flex-start" }}>
        {DEVICES.map((d) => (
          <section key={d.name} style={{ width: d.w, flex: "none" }}>
            <h2>{d.name} {d.w} × {d.h}</h2>
            <iframe
              key={path}
              ref={(el) => { frames.current[d.name] = el; }}
              src={path}
              title={`${d.name} view of ${path}`}
              width={d.w}
              height={d.h}
              onLoad={() => check(d.name)}
              style={{ border: "1px solid #888" }}
            />
            <ul style={{ overflowWrap: "anywhere" }}>
              {Object.entries(results[`${d.name} ${path}`] || {}).map(([k, v]) => (
                <li key={k}>
                  <strong>{k}:</strong>{" "}
                  {Array.isArray(v) ? v.join(", ") || "none" : String(v ?? "no form")}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <h2>Check by eye on {path}</h2>
      {MANUAL.map((item) => (
        <label key={`${path}${item}`} style={{ display: "block", minHeight: 32 }}>
          <input type="checkbox" /> {item}
        </label>
      ))}
    </main>
  );
}
