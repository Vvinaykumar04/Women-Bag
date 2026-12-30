const media = q => typeof window === 'undefined' ? {
  matches: false,
  addEventListener() {},
  removeEventListener() {}
} : window.matchMedia(q);
export { media };
