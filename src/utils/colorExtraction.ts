// Use browser build (canvas-based); default export can resolve to Node build (sharp) in some bundlers
import ColorThief from 'colorthief';

/**
 * Extracts dominant colors from an image using Color Thief
 * @param imageSrc - Image source (DataURL, URL, or Image element)
 * @param colorCount - Number of colors to extract (5-8)
 * @returns Promise resolving to array of hex color codes
 */
export async function extractColors(
  imageSrc: string | HTMLImageElement,
  colorCount: number = 6
): Promise<string[]> {
  const colorThief = new ColorThief();

  const runExtract = (img: HTMLImageElement): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const doExtract = () => {
        try {
          // Ensure image has dimensions (decode can be needed in some browsers)
          if (img.naturalWidth === 0 || img.naturalHeight === 0) {
            reject(new Error('Image has no dimensions'));
            return;
          }
          const palette = colorThief.getPalette(img, colorCount, 10);
          if (!palette || !Array.isArray(palette) || palette.length === 0) {
            reject(new Error('Could not extract colors from image'));
            return;
          }
          const hexColors = palette.map((rgb: [number, number, number] | { r: number; g: number; b: number }) => {
            const r = Array.isArray(rgb) ? rgb[0] : rgb.r;
            const g = Array.isArray(rgb) ? rgb[1] : rgb.g;
            const b = Array.isArray(rgb) ? rgb[2] : rgb.b;
            return rgbToHex(r, g, b);
          });
          resolve(hexColors);
        } catch (error) {
          reject(error);
        }
      };

      if (img.complete && img.naturalWidth > 0) {
        // Use decode() so the image is ready for canvas (avoids empty/tainted canvas in some browsers)
        if (typeof img.decode === 'function') {
          img.decode().then(doExtract).catch(() => doExtract());
        } else {
          // Small defer so naturalWidth/naturalHeight are definitely set
          requestAnimationFrame(() => doExtract());
        }
      } else {
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(doExtract).catch(() => doExtract());
          } else {
            requestAnimationFrame(() => doExtract());
          }
        };
        img.onerror = () => reject(new Error('Failed to load image for color extraction'));
      }
    });
  };

  if (typeof imageSrc === 'string') {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (!imageSrc.startsWith('data:')) {
        img.crossOrigin = 'Anonymous';
      }
      img.onload = () => runExtract(img).then(resolve, reject);
      img.onerror = () => reject(new Error('Failed to load image for color extraction'));
      img.src = imageSrc;
    });
  }

  return runExtract(imageSrc);
}

/**
 * Converts RGB values to hex color code
 */
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}
