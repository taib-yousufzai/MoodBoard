/**
 * Room Layout Templates
 * Fixed A4-optimized layouts for each room page
 */

// A4 dimensions at 96 DPI (screen)
const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

// Layout constants
const MARGIN = 40;
const GAP = 16;
const BORDER_RADIUS = 16;
const CONTENT_WIDTH = A4_WIDTH - (MARGIN * 2);
const CONTENT_HEIGHT = A4_HEIGHT - (MARGIN * 2);

// Header section
const HEADER_HEIGHT = 60;
const HEADER_Y = MARGIN;

// Image grid section
const GRID_Y = HEADER_Y + HEADER_HEIGHT + GAP;
const GRID_HEIGHT = CONTENT_HEIGHT - HEADER_HEIGHT - GAP - 80; // Leave space for palette

// Palette section
const PALETTE_HEIGHT = 60;
const PALETTE_Y = A4_HEIGHT - MARGIN - PALETTE_HEIGHT;

/**
 * Standard room layout template
 * ┌───────────────────────────────┐
 * │ ROOM TITLE (Top Centered)     │
 * ├───────────────┬───────────────┤
 * │ Hero Image    │ Supporting    │
 * │ (Large)       │ Image         │
 * ├───────────────┼───────────────┤
 * │ Supporting    │ Supporting    │
 * │ Image         │ Image         │
 * ├───────────────────────────────┤
 * │ Color Palette (4–5 colors)    │
 * └───────────────────────────────┘
 */
export const ROOM_LAYOUT = {
    page: {
        width: A4_WIDTH,
        height: A4_HEIGHT,
        background: '#FAFAFA',
    },

    header: {
        x: MARGIN,
        y: HEADER_Y,
        width: CONTENT_WIDTH,
        height: HEADER_HEIGHT,
        titleStyle: {
            fontSize: 28,
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 700,
            color: '#2C3E50',
            textAlign: 'center',
            letterSpacing: 4,
            textTransform: 'uppercase',
        },
    },

    images: {
        // Hero - top left, larger
        hero: {
            x: MARGIN,
            y: GRID_Y,
            width: Math.floor((CONTENT_WIDTH - GAP) * 0.55),
            height: Math.floor((GRID_HEIGHT - GAP) * 0.55),
            borderRadius: BORDER_RADIUS,
            objectFit: 'cover',
        },

        // Supporting 1 - top right
        support1: {
            x: MARGIN + Math.floor((CONTENT_WIDTH - GAP) * 0.55) + GAP,
            y: GRID_Y,
            width: Math.floor((CONTENT_WIDTH - GAP) * 0.45),
            height: Math.floor((GRID_HEIGHT - GAP) * 0.55),
            borderRadius: BORDER_RADIUS,
            objectFit: 'cover',
        },

        // Supporting 2 - bottom left
        support2: {
            x: MARGIN,
            y: GRID_Y + Math.floor((GRID_HEIGHT - GAP) * 0.55) + GAP,
            width: Math.floor((CONTENT_WIDTH - GAP * 2) / 2),
            height: Math.floor((GRID_HEIGHT - GAP) * 0.45),
            borderRadius: BORDER_RADIUS,
            objectFit: 'cover',
        },

        // Supporting 3 - bottom right
        support3: {
            x: MARGIN + Math.floor((CONTENT_WIDTH - GAP * 2) / 2) + GAP,
            y: GRID_Y + Math.floor((GRID_HEIGHT - GAP) * 0.55) + GAP,
            width: Math.floor((CONTENT_WIDTH - GAP * 2) / 2),
            height: Math.floor((GRID_HEIGHT - GAP) * 0.45),
            borderRadius: BORDER_RADIUS,
            objectFit: 'cover',
        },
    },

    palette: {
        x: MARGIN,
        y: PALETTE_Y,
        width: CONTENT_WIDTH,
        height: PALETTE_HEIGHT,
        gap: 12,
        swatchSize: 45,
        borderRadius: 8,
        labelStyle: {
            fontSize: 10,
            fontFamily: "'Inter', sans-serif",
            color: '#666',
            marginTop: 4,
        },
    },
};

/**
 * Alternative layout for rooms with fewer images (2-3 images)
 */
export const COMPACT_LAYOUT = {
    ...ROOM_LAYOUT,
    images: {
        hero: {
            x: MARGIN,
            y: GRID_Y,
            width: CONTENT_WIDTH,
            height: Math.floor(GRID_HEIGHT * 0.6),
            borderRadius: BORDER_RADIUS,
            objectFit: 'cover',
        },
        support1: {
            x: MARGIN,
            y: GRID_Y + Math.floor(GRID_HEIGHT * 0.6) + GAP,
            width: Math.floor((CONTENT_WIDTH - GAP) / 2),
            height: Math.floor(GRID_HEIGHT * 0.4) - GAP,
            borderRadius: BORDER_RADIUS,
            objectFit: 'cover',
        },
        support2: {
            x: MARGIN + Math.floor((CONTENT_WIDTH - GAP) / 2) + GAP,
            y: GRID_Y + Math.floor(GRID_HEIGHT * 0.6) + GAP,
            width: Math.floor((CONTENT_WIDTH - GAP) / 2),
            height: Math.floor(GRID_HEIGHT * 0.4) - GAP,
            borderRadius: BORDER_RADIUS,
            objectFit: 'cover',
        },
    },
};

/**
 * Get layout based on number of images
 */
export function getLayoutForImageCount(count) {
    if (count <= 3) {
        return COMPACT_LAYOUT;
    }
    return ROOM_LAYOUT;
}

/**
 * Calculate image positions for a given layout and image array
 */
export function calculateImagePositions(images, layout = ROOM_LAYOUT) {
    const positions = [];
    const imageSlots = ['hero', 'support1', 'support2', 'support3'];

    images.forEach((image, index) => {
        const slotKey = imageSlots[index];
        const slot = layout.images[slotKey];

        if (slot) {
            positions.push({
                ...image,
                position: { x: slot.x, y: slot.y },
                size: { width: slot.width, height: slot.height },
                style: {
                    borderRadius: slot.borderRadius,
                    objectFit: slot.objectFit,
                },
                isHero: index === 0,
            });
        }
    });

    return positions;
}

/**
 * Export dimensions for external use
 */
export const LAYOUT_DIMENSIONS = {
    A4_WIDTH,
    A4_HEIGHT,
    MARGIN,
    GAP,
    BORDER_RADIUS,
    CONTENT_WIDTH,
    CONTENT_HEIGHT,
    HEADER_HEIGHT,
    PALETTE_HEIGHT,
};
