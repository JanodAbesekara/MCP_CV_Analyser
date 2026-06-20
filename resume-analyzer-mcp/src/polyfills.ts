if (typeof global !== 'undefined') {
  const g = global as any;
  if (!g.DOMMatrix) {
    g.DOMMatrix = class DOMMatrix {
      a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
      constructor() { }
    };
  }
  if (!g.ImageData) {
    g.ImageData = class ImageData { };
  }
  if (!g.Path2D) {
    g.Path2D = class Path2D { };
  }
}
