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
