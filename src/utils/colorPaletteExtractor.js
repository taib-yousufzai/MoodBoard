/**
 * Color Palette Extractor
 * Extracts dominant colors from images using canvas
 */

/**
 * Load an image and return it as an HTMLImageElement
 */
async function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = (e) => reject(new Error(`Failed to load image: ${url}`));
        img.src = url;
    });
}

/**
 * Extract colors from a single image
 */
async function extractColorsFromImage(imageUrl, sampleSize = 10) {
    try {
        const img = await loadImage(imageUrl);

        // Create canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Resize to small size for faster processing
        const maxSize = 100;
        const scale = Math.min(maxSize / img.width, maxSize / img.height);
        canvas.width = Math.floor(img.width * scale);
        canvas.height = Math.floor(img.height * scale);

        // Draw image
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Get pixel data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;

        // Sample pixels evenly
        const colors = [];
        const step = Math.floor(pixels.length / 4 / sampleSize);

        for (let i = 0; i < pixels.length; i += step * 4) {
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            const a = pixels[i + 3];

            // Skip transparent pixels
            if (a < 128) continue;

            // Skip very dark or very light pixels
            const brightness = (r + g + b) / 3;
            if (brightness < 20 || brightness > 235) continue;

            colors.push({ r, g, b });
        }

        return colors;
    } catch (error) {
        console.error('Error extracting colors:', error);
        return [];
    }
}

/**
 * Convert RGB to HSL
 */
function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
}

/**
 * Convert RGB to hex string
 */
function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = Math.round(x).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

/**
 * Calculate color distance (simple Euclidean)
 */
function colorDistance(c1, c2) {
    return Math.sqrt(
        Math.pow(c1.r - c2.r, 2) +
        Math.pow(c1.g - c2.g, 2) +
        Math.pow(c1.b - c2.b, 2)
    );
}

/**
 * Simple k-means clustering for colors
 */
function clusterColors(colors, k = 5) {
    if (colors.length <= k) {
        return colors;
    }

    // Initialize centroids randomly
    let centroids = [];
    const step = Math.floor(colors.length / k);
    for (let i = 0; i < k; i++) {
        centroids.push({ ...colors[i * step] });
    }

    // Run k-means iterations
    for (let iter = 0; iter < 10; iter++) {
        // Assign colors to nearest centroid
        const clusters = Array(k).fill(null).map(() => []);

        for (const color of colors) {
            let minDist = Infinity;
            let minIdx = 0;

            for (let i = 0; i < centroids.length; i++) {
                const dist = colorDistance(color, centroids[i]);
                if (dist < minDist) {
                    minDist = dist;
                    minIdx = i;
                }
            }

            clusters[minIdx].push(color);
        }

        // Update centroids
        for (let i = 0; i < k; i++) {
            if (clusters[i].length > 0) {
                centroids[i] = {
                    r: clusters[i].reduce((sum, c) => sum + c.r, 0) / clusters[i].length,
                    g: clusters[i].reduce((sum, c) => sum + c.g, 0) / clusters[i].length,
                    b: clusters[i].reduce((sum, c) => sum + c.b, 0) / clusters[i].length,
                    count: clusters[i].length
                };
            }
        }
    }

    // Sort by count (most dominant first)
    centroids.sort((a, b) => (b.count || 0) - (a.count || 0));

    return centroids;
}

/**
 * Extract a harmonious color palette from multiple images
 * @param {string[]} imageUrls - Array of image URLs
 * @param {number} paletteSize - Number of colors to return (default 5)
 * @returns {string[]} - Array of hex color strings
 */
export async function extractColorsFromImages(imageUrls, paletteSize = 5) {
    try {
        // Extract colors from all images
        const allColors = [];

        for (const url of imageUrls) {
            const colors = await extractColorsFromImage(url, 50);
            allColors.push(...colors);
        }

        if (allColors.length === 0) {
            // Return default neutral palette
            return ['#9E9E9E', '#BDBDBD', '#E0E0E0', '#757575', '#616161'];
        }

        // Cluster colors
        const clusters = clusterColors(allColors, paletteSize + 2);

        // Convert to hex and ensure variety
        const palette = [];
        const usedHues = [];

        for (const color of clusters) {
            const hex = rgbToHex(color.r, color.g, color.b);
            const hsl = rgbToHsl(color.r, color.g, color.b);

            // Skip very similar hues
            const isTooSimilar = usedHues.some(h => Math.abs(h - hsl.h) < 20);

            if (!isTooSimilar && palette.length < paletteSize) {
                palette.push(hex);
                usedHues.push(hsl.h);
            }
        }

        // Fill remaining slots if needed
        while (palette.length < paletteSize) {
            const color = clusters[palette.length] || clusters[0];
            if (color) {
                palette.push(rgbToHex(color.r, color.g, color.b));
            } else {
                palette.push('#9E9E9E'); // Default gray
            }
        }

        return palette.slice(0, paletteSize);
    } catch (error) {
        console.error('Error extracting palette:', error);
        return ['#9E9E9E', '#BDBDBD', '#E0E0E0', '#757575', '#616161'];
    }
}

/**
 * Get a named palette based on preference
 */
export function getPresetPalette(preference) {
    const palettes = {
        warm: ['#E8B86D', '#D4A574', '#C19A6B', '#B8860B', '#CD853F'],
        neutral: ['#9E9E9E', '#BDBDBD', '#E0E0E0', '#F5F5F5', '#757575'],
        cool: ['#78909C', '#90A4AE', '#B0BEC5', '#607D8B', '#546E7A'],
    };

    return palettes[preference] || palettes.neutral;
}
