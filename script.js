const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".site-nav");

const setMenu = (open) => {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
};
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Hovering or focusing a line, station or sign highlights that whole line.
const map = document.querySelector("[data-map]");
const focusLine = (name) => {
  map.classList.toggle("focusing", Boolean(name));
  map.querySelectorAll("[data-line]").forEach((el) => el.classList.toggle("on", el.dataset.line === name));
};
map.querySelectorAll("[data-line]").forEach((el) => {
  el.addEventListener("pointerenter", () => focusLine(el.dataset.line));
  el.addEventListener("pointerleave", () => focusLine(null));
  el.addEventListener("focusin", () => focusLine(el.dataset.line));
  el.addEventListener("focusout", () => focusLine(null));
});

// Evidence bars fill when their line scrolls into view.
const seen = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("seen");
      seen.unobserve(entry.target);
    }
  });
}, { threshold: 0.25 });
document.querySelectorAll(".lines").forEach((el) => seen.observe(el));

// One project line at a time: tabs, hero signs and #hash all pick the panel.
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
const show = (id, focus) => {
  const i = panels.findIndex((p) => p.id === id);
  if (i < 0) return false;
  tabs.forEach((t, j) => {
    t.setAttribute("aria-selected", String(j === i));
    t.tabIndex = j === i ? 0 : -1;
    panels[j].hidden = j !== i;
  });
  if (focus) tabs[i].focus();
  return true;
};
tabs.forEach((t, i) => {
  t.addEventListener("click", () => { show(panels[i].id); history.replaceState(null, "", "#" + panels[i].id); });
  t.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); show(panels[(i + step + tabs.length) % tabs.length].id, true); }
  });
});
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href").slice(1);
    if (show(id)) {
      e.preventDefault();
      history.replaceState(null, "", "#" + id);
      document.querySelector(".lines-head").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  });
});
if (!show(location.hash.slice(1))) show(panels[0].id);
if (panels.some((p) => p.id === location.hash.slice(1))) addEventListener("load", () => setTimeout(() => document.querySelector(".lines-head").scrollIntoView(), 0));

addEventListener("hashchange", () => { if (show(location.hash.slice(1))) document.querySelector(".lines-head").scrollIntoView(); });

// Clicking a line, stop or end circle on the map opens that project.
const lineToPanel = { yellow: "groundwater", blue: "aquaops", purple: "sutra", green: "datalens", pink: "paperlens", orange: "sqlora", aqua: "leaktrace" };
document.querySelectorAll(".network [data-line]").forEach((el) => {
  el.addEventListener("click", () => {
    const id = lineToPanel[el.dataset.line];
    show(id);
    history.replaceState(null, "", "#" + id);
    document.querySelector(".lines-head").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
});

// On small screens the map scrolls sideways; start at today, where the projects are.
const mapScroll = document.querySelector(".map-scroll");
mapScroll.scrollLeft = mapScroll.scrollWidth;
