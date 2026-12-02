var StudioPreview = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/lib/image-preview.ts
  var image_preview_exports = {};
  __export(image_preview_exports, {
    createPortfolioPreview: () => createPortfolioPreview
  });

  // src/lib/brand-settings.ts
  function watermarkLabel(settings) {
    return settings.watermarkText || `\xA9 ${settings.brandName}`;
  }

  // src/lib/image-preview.ts
  async function createPortfolioPreview(original, settings, watermark) {
    const bitmap = await createImageBitmap(original);
    try {
      const scale = Math.min(1, 6e3 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Image previews are not supported in this browser.");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      if (watermark) {
        const font = Math.max(16, Math.round(canvas.width / 62)), padding = font;
        ctx.font = `500 ${font}px Arial, sans-serif`;
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.globalAlpha = 0.46;
        ctx.lineWidth = Math.max(2, font / 13);
        ctx.strokeStyle = "rgba(255,255,255,.8)";
        const label = watermarkLabel(settings);
        ctx.strokeText(label, canvas.width - padding, canvas.height - padding, canvas.width - padding * 2);
        ctx.fillStyle = "#173d60";
        ctx.fillText(label, canvas.width - padding, canvas.height - padding, canvas.width - padding * 2);
        ctx.globalAlpha = 1;
      }
      return await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The image preview could not be created.")), "image/png"));
    } finally {
      bitmap.close();
    }
  }
  return __toCommonJS(image_preview_exports);
})();
