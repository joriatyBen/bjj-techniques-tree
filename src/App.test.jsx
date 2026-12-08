import { act } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root, el;
beforeEach(() => {
  location.hash = "";
  el = document.createElement("div");
  document.body.append(el);
  root = createRoot(el);
});
afterEach(() => {
  act(() => root.unmount());
  el.remove();
  vi.restoreAllMocks();
});

const render = () => act(() => root.render(<App />));
const setHash = (h) => act(() => {
  location.hash = h;
  window.dispatchEvent(new HashChangeEvent("hashchange"));
});
const text = () => el.textContent;

test("overview shows six area cards", () => {
  render();
  for (const n of ["Standing", "Positions", "Sweeps", "Passes", "Escapes", "Submissions"]) expect(text()).toContain(n);
});

test("area hash shows group headings", () => {
  render();
  setHash("#submissions");
  expect(text()).toContain("Leg Locks");
  expect(text()).toContain("Heel Hook");
});

test("unknown hash falls back to overview", () => {
  render();
  setHash("#nope/whatever");
  expect(text()).toContain("Escapes");
  expect(text()).not.toContain("Heel Hook");
});

test("deep-linked technique closes to its area, not history.back", () => {
  const back = vi.spyOn(history, "back");
  location.hash = "#standing/double-leg";
  render();
  const close = [...el.querySelectorAll("button")].find((b) => b.textContent === "Close");
  act(() => close.click());
  expect(back).not.toHaveBeenCalled();
  expect(location.hash).toBe("#standing");
});

test("search with no matches shows the message", () => {
  render();
  const input = el.querySelector("input");
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "zzzz");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(text()).toContain("No techniques match");
});

test("Close after Back onto a deep-linked entry does not leave the site", () => {
  const back = vi.spyOn(history, "back");
  location.hash = "#standing/double-leg";
  render();
  // In-app open of another technique, then browser Back lands on an entry the app never pushed.
  act(() => [...el.querySelectorAll("button")].find((b) => b.textContent === "Close").click());
  act(() => [...el.querySelectorAll("button")].find((b) => b.textContent === "Single Leg").click());
  act(() => {
    history.replaceState(null, "", "#standing/double-leg");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  act(() => [...el.querySelectorAll("button")].find((b) => b.textContent === "Close").click());
  expect(back).not.toHaveBeenCalled();
  expect(location.hash).toBe("#standing");
});

test("search box keeps a visible focus outline", () => {
  render();
  expect(el.querySelector("input").style.outline).not.toBe("none");
});

test("popup moves focus to Close and returns it on close", () => {
  render();
  setHash("#standing");
  const chip = [...el.querySelectorAll("button")].find((b) => b.textContent === "Double Leg");
  chip.focus();
  act(() => chip.click());
  expect(document.activeElement.textContent).toBe("Close");
  vi.spyOn(history, "back").mockImplementation(() => {
    history.replaceState(null, "", "#standing");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  act(() => document.activeElement.click());
  expect(document.activeElement.textContent).toBe("Double Leg");
});

test("technique chips carry the hover class", () => {
  render();
  setHash("#standing");
  const chip = [...el.querySelectorAll("button")].find((b) => b.textContent === "Double Leg");
  expect(chip.className).toBe("technique-chip");
});

test("inactive White belt filter uses the visible belt border colour", () => {
  render();
  const white = [...el.querySelectorAll("button")].find((b) => b.textContent === "White");
  expect(white.style.border).toContain("rgb(139, 144, 160)"); // BELTS.W.border #8b90a0
});

test("no headings nested inside buttons", () => {
  render();
  expect(el.querySelectorAll("button h1, button h2, button h3").length).toBe(0);
  expect(el.querySelector("h1").textContent).toBe("BJJ Technique Map");
});

test("html lang follows the language toggle", () => {
  render();
  act(() => [...el.querySelectorAll("button")].find((b) => b.textContent === "de").click());
  expect(document.documentElement.lang).toBe("de");
});
