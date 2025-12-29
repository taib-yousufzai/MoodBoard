/**
 * Image Selection Engine
 * Intelligently selects hero and supporting images for each room
 */

let imageManifest = null;
let allImages = [];

/**
 * Load and parse the image manifest
 */
export async function loadImageManifest() {
    if (imageManifest) return imageManifest;

    try {
        const response = await fetch('/image-manifest.json');
        imageManifest = await response.json();

        // Flatten manifest into array with metadata
        allImages = [];
        for (const [category, images] of Object.entries(imageManifest)) {
            images.forEach((filename, index) => {
                allImages.push({
                    id: `${category}-${index}`,
                    filename,
                    url: `/${encodeURIComponent(category)}/${encodeURIComponent(filename)}`,
                    category: category.toLowerCase(),
                    // Default style/color inference from category
                    style: inferStyleFromCategory(category),
                    colorTone: inferColorToneFromCategory(category),
                    qualityScore: 0.7 + (Math.random() * 0.3), // Random quality for now
                });
            });
        }

        return imageManifest;
    } catch (error) {
        console.error('Failed to load image manifest:', error);
        return {};
    }
}

/**
 * Infer style from category name
 */
function inferStyleFromCategory(category) {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes('luxury') || lowerCategory.includes('premium')) return 'luxury';
    if (lowerCategory.includes('minimal') || lowerCategory.includes('simple')) return 'minimal';
    if (lowerCategory.includes('classic') || lowerCategory.includes('traditional')) return 'classic';
    if (lowerCategory.includes('contemporary')) return 'contemporary';
    return 'modern'; // Default
}

/**
 * Infer color tone from category
 */
function inferColorToneFromCategory(category) {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes('warm') || lowerCategory.includes('wood') || lowerCategory.includes('brown')) return 'warm';
    if (lowerCategory.includes('cool') || lowerCategory.includes('blue') || lowerCategory.includes('grey')) return 'cool';
    return 'neutral'; // Default
}

/**
 * Calculate similarity score between an image and desired criteria
 */
function calculateImageScore(image, category, style, colorPreference, usedImages) {
    let score = 0;

    // Category match is most important (0-40 points)
    if (image.category === category.toLowerCase()) {
        score += 40;
    } else if (image.category.includes(category.toLowerCase()) || category.toLowerCase().includes(image.category)) {
        score += 25;
    }

    // Style match (0-25 points)
    if (image.style === style) {
        score += 25;
    } else if (style === 'contemporary') {
        // Contemporary matches most styles
        score += 15;
    }

    // Color preference match (0-20 points)
    if (image.colorTone === colorPreference) {
        score += 20;
    } else if (colorPreference === 'neutral') {
        // Neutral matches everything reasonably
        score += 10;
    }

    // Quality score (0-10 points)
    score += image.qualityScore * 10;

    // Penalty for already used images (-100 points)
    if (usedImages.includes(image.url)) {
        score -= 100;
    }

    // Add slight randomization to avoid always picking same images
    score += Math.random() * 5;

    return score;
}

/**
 * Select images for a specific room
 * @param {string} category - Room category (e.g., 'bedroom', 'living room')
 * @param {string} style - Design style preference
 * @param {string} colorPreference - Color tone preference  
 * @param {string[]} usedImages - URLs of already used images to avoid
 * @returns {Object} - { hero: Image, supporting: Image[] }
 */
export async function selectImagesForRoom(category, style, colorPreference, usedImages = []) {
    await loadImageManifest();

    // Score all images
    const scoredImages = allImages.map(image => ({
        ...image,
        score: calculateImageScore(image, category, style, colorPreference, usedImages)
    }));

    // Sort by score (highest first)
    scoredImages.sort((a, b) => b.score - a.score);

    // Filter to only images with positive score
    const candidates = scoredImages.filter(img => img.score > 0);

    // Select hero (best match)
    const hero = candidates[0] || scoredImages[0];

    // Select 2-3 supporting images (next best matches, avoiding hero)
    const supporting = [];
    const heroUrl = hero?.url;

    for (const img of candidates) {
        if (img.url !== heroUrl && supporting.length < 3) {
            supporting.push(img);
        }
    }

    // If not enough from candidates, add from remaining
    if (supporting.length < 2) {
        for (const img of scoredImages) {
            if (img.url !== heroUrl && !supporting.find(s => s.url === img.url) && supporting.length < 3) {
                supporting.push(img);
            }
        }
    }

    return {
        hero,
        supporting: supporting.slice(0, 3)
    };
}

/**
 * Get all available categories from manifest
 */
export function getAvailableCategories() {
    if (!imageManifest) return [];
    return Object.keys(imageManifest);
}

/**
 * Get image count for a category
 */
export function getImageCountForCategory(category) {
    if (!imageManifest) return 0;
    return imageManifest[category]?.length || 0;
}
