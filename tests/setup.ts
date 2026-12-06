import '@testing-library/jest-dom/vitest';

// jsdom lacks these browser APIs that the components touch
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false, media: query, onchange: null,
      addEventListener: () => {}, removeEventListener: () => {},
      addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false
    })
  });
}
class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
// test stub for jsdom
window.IntersectionObserver = window.IntersectionObserver ?? (IO as unknown as typeof IntersectionObserver);
