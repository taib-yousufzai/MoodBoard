// Perfect A4 layout templates with precise measurements

// Perfect A4 dimensions (210mm x 297mm)
const MM_TO_PX_96DPI = 3.779527559; // Exact conversion factor
const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const A4_WIDTH_PX = Math.round(A4_WIDTH_MM * MM_TO_PX_96DPI); // 794px
const A4_HEIGHT_PX = Math.round(A4_HEIGHT_MM * MM_TO_PX_96DPI); // 1123px

// Perfect canvas dimensions
const CANVAS_WIDTH = A4_WIDTH_PX;
const CANVAS_HEIGHT = A4_HEIGHT_PX;

// Perfect print margins and spacing
const PRINT_MARGIN_MM = 10; // Professional print margin
const SAFE_MARGIN_MM = 15; // Safe area from edges
const CONTENT_MARGIN_MM = 5; // Content spacing

// Convert to pixels for layout calculations
const MARGIN = Math.round(PRINT_MARGIN_MM * MM_TO_PX_96DPI); // ~38px
const SAFE_MARGIN = Math.round(SAFE_MARGIN_MM * MM_TO_PX_96DPI); // ~57px
const SECTION_GAP = Math.round(6 * MM_TO_PX_96DPI); // ~23px
const IMAGE_GAP = Math.round(2 * MM_TO_PX_96DPI); // ~8px

// Perfect printable area
const PRINTABLE_WIDTH = A4_WIDTH_PX - (MARGIN * 2);
const PRINTABLE_HEIGHT = A4_HEIGHT_PX - (MARGIN * 2);
const SAFE_WIDTH = A4_WIDTH_PX - (SAFE_MARGIN * 2);
const SAFE_HEIGHT = A4_HEIGHT_PX - (SAFE_MARGIN * 2);

// Perfect A4 section definitions with precise measurements
const HEADER_HEIGHT = Math.round(25 * MM_TO_PX_96DPI); // ~95px
const CONTENT_START = MARGIN + HEADER_HEIGHT + SECTION_GAP;

export const SECTIONS = {
  HEADER: { y: MARGIN, height: HEADER_HEIGHT },
  HERO: { y: CONTENT_START, height: Math.round(PRINTABLE_HEIGHT * 0.4) }, // 40% of printable area
  SECONDARY: { y: CONTENT_START + Math.round(PRINTABLE_HEIGHT * 0.4) + SECTION_GAP, height: Math.round(PRINTABLE_HEIGHT * 0.25) },
  DETAILS: { y: CONTENT_START + Math.round(PRINTABLE_HEIGHT * 0.65) + SECTION_GAP * 2, height: Math.round(PRINTABLE_HEIGHT * 0.2) }
};

// Perfect A4 dimensions and specifications
export const A4_PERFECT = {
  // Physical dimensions
  WIDTH_MM: A4_WIDTH_MM,
  HEIGHT_MM: A4_HEIGHT_MM,
  
  // Pixel dimensions at 96 DPI
  WIDTH_PX: A4_WIDTH_PX,
  HEIGHT_PX: A4_HEIGHT_PX,
  
  // Printable area (minus margins)
  PRINTABLE_WIDTH: PRINTABLE_WIDTH,
  PRINTABLE_HEIGHT: PRINTABLE_HEIGHT,
  
  // Safe area (minus safe margins)
  SAFE_WIDTH: SAFE_WIDTH,
  SAFE_HEIGHT: SAFE_HEIGHT,
  
  // Margins in pixels
  MARGIN_PX: MARGIN,
  SAFE_MARGIN_PX: SAFE_MARGIN,
  
  // Spacing
  SECTION_GAP: SECTION_GAP,
  IMAGE_GAP: IMAGE_GAP,
  
  // Conversion factor
  MM_TO_PX: MM_TO_PX_96DPI
};

// Professional Layout Templates
export const LAYOUT_TEMPLATES = {
  // 1. Perfect A4 Grid - Pixel-perfect alignment
  grid: {
    name: 'Perfect A4 Grid',
    icon: '⊞',
    description: 'Pixel-perfect grid layout for flawless A4 printing',
    apply: (elements, boardData) => {
      const arranged = [];
      
      // Perfect hero image - golden ratio proportions
      if (elements.length > 0) {
        const heroWidth = PRINTABLE_WIDTH;
        const heroHeight = Math.round(heroWidth / 1.618); // Golden ratio
        
        arranged.push({
          ...elements[0],
          position: { x: MARGIN, y: SECTIONS.HERO.y },
          size: { width: heroWidth, height: heroHeight },
          section: 'hero',
          isHero: true
        });
      }
      
      // Perfect 3-column grid for supporting images
      const remaining = elements.slice(1);
      const cols = 3;
      const imageWidth = Math.round((PRINTABLE_WIDTH - IMAGE_GAP * (cols - 1)) / cols);
      const imageHeight = Math.round(imageWidth * 0.75); // Perfect 4:3 ratio
      
      let currentY = SECTIONS.HERO.y + Math.round(PRINTABLE_WIDTH / 1.618) + SECTION_GAP;
      
      remaining.forEach((el, idx) => {
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        
        const yPos = currentY + row * (imageHeight + IMAGE_GAP);
        
        // Ensure perfect fit within A4 bounds
        if (yPos + imageHeight <= A4_HEIGHT_PX - MARGIN) {
          arranged.push({
            ...el,
            position: {
              x: MARGIN + col * (imageWidth + IMAGE_GAP),
              y: yPos
            },
            size: { width: imageWidth, height: imageHeight },
            section: 'supporting'
          });
        }
      });
      
      return arranged;
    }
  },

  // 2. A4 Hero Focus Layout
  heroFocus: {
    name: 'A4 Hero Focus',
    icon: '🎯',
    description: 'Large hero image with supporting details - A4 optimized',
    apply: (elements) => {
      const arranged = [];
      
      // Large hero optimized for A4
      if (elements.length > 0) {
        const heroWidth = A4_DIMENSIONS.PRINTABLE_WIDTH * 0.65;
        const heroHeight = Math.min(350, A4_DIMENSIONS.PRINTABLE_HEIGHT * 0.4);
        
        arranged.push({
          ...elements[0],
          position: { x: MARGIN, y: SECTIONS.HERO.y },
          size: { width: heroWidth, height: heroHeight },
          section: 'hero',
          isHero: true
        });
        
        // Side column of smaller images
        const remaining = elements.slice(1, 5);
        const sideWidth = A4_DIMENSIONS.PRINTABLE_WIDTH - heroWidth - IMAGE_GAP;
        const sideHeight = Math.min(80, heroHeight / 4 - IMAGE_GAP);
        
        remaining.forEach((el, idx) => {
          const yPos = SECTIONS.HERO.y + idx * (sideHeight + IMAGE_GAP);
          if (yPos + sideHeight <= SECTIONS.HERO.y + heroHeight) {
            arranged.push({
              ...el,
              position: {
                x: MARGIN + heroWidth + IMAGE_GAP,
                y: yPos
              },
              size: { width: sideWidth, height: sideHeight },
              section: 'supporting'
            });
          }
        });
      }
      
      return arranged;
    }
  },

  // 3. Magazine Layout
  magazine: {
    name: 'Magazine Style',
    icon: '📰',
    description: 'Editorial layout with varied image sizes',
    apply: (elements) => {
      const arranged = [];
      let currentY = SECTIONS.HERO.y;
      
      // Large feature image
      if (elements.length > 0) {
        arranged.push({
          ...elements[0],
          position: { x: MARGIN, y: currentY },
          size: { width: 750, height: 500 },
          section: 'hero',
          isHero: true
        });
        
        // Small image next to hero
        if (elements.length > 1) {
          arranged.push({
            ...elements[1],
            position: { x: MARGIN + 750 + IMAGE_GAP, y: currentY },
            size: { width: 350, height: 240 }
          });
        }
        
        // Another small below
        if (elements.length > 2) {
          arranged.push({
            ...elements[2],
            position: { x: MARGIN + 750 + IMAGE_GAP, y: currentY + 240 + IMAGE_GAP },
            size: { width: 350, height: 248 }
          });
        }
        
        currentY += 500 + SECTION_GAP;
      }
      
      // Row of medium images
      const remaining = elements.slice(3);
      const mediumWidth = (CANVAS_WIDTH - MARGIN * 2 - IMAGE_GAP * 2) / 3;
      
      remaining.forEach((el, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        
        arranged.push({
          ...el,
          position: {
            x: MARGIN + col * (mediumWidth + IMAGE_GAP),
            y: currentY + row * (mediumWidth + IMAGE_GAP)
          },
          size: { width: mediumWidth, height: mediumWidth * 0.75 }
        });
      });
      
      return arranged;
    }
  },

  // 4. Comparison Layout (Before/After or Option A/B)
  comparison: {
    name: 'Comparison',
    icon: '⚖️',
    description: 'Side-by-side comparison layout',
    apply: (elements) => {
      const arranged = [];
      const halfWidth = (CANVAS_WIDTH - MARGIN * 2 - IMAGE_GAP) / 2;
      let currentY = SECTIONS.HERO.y;
      
      // Split elements into two columns
      const half = Math.ceil(elements.length / 2);
      const leftElements = elements.slice(0, half);
      const rightElements = elements.slice(half);
      
      // Left column
      leftElements.forEach((el, idx) => {
        arranged.push({
          ...el,
          position: { x: MARGIN, y: currentY + idx * (300 + IMAGE_GAP) },
          size: { width: halfWidth, height: 280 },
          section: 'option-a'
        });
      });
      
      // Right column
      rightElements.forEach((el, idx) => {
        arranged.push({
          ...el,
          position: { x: MARGIN + halfWidth + IMAGE_GAP, y: currentY + idx * (300 + IMAGE_GAP) },
          size: { width: halfWidth, height: 280 },
          section: 'option-b'
        });
      });
      
      return arranged;
    }
  },

  // 5. Story Flow Layout
  storyFlow: {
    name: 'Story Flow',
    icon: '📖',
    description: 'Narrative layout showing design progression',
    apply: (elements) => {
      const arranged = [];
      let currentY = SECTIONS.HERO.y;
      
      // Large opening image
      if (elements.length > 0) {
        arranged.push({
          ...elements[0],
          position: { x: MARGIN, y: currentY },
          size: { width: CANVAS_WIDTH - MARGIN * 2, height: 400 },
          section: 'intro',
          isHero: true
        });
        currentY += 400 + SECTION_GAP;
      }
      
      // Medium images in pairs
      const remaining = elements.slice(1);
      const pairWidth = (CANVAS_WIDTH - MARGIN * 2 - IMAGE_GAP) / 2;
      
      remaining.forEach((el, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        
        arranged.push({
          ...el,
          position: {
            x: MARGIN + col * (pairWidth + IMAGE_GAP),
            y: currentY + row * (pairWidth * 0.75 + SECTION_GAP)
          },
          size: { width: pairWidth, height: pairWidth * 0.75 },
          section: 'progression'
        });
      });
      
      return arranged;
    }
  },

  // 6. Collage Premium
  collagePremium: {
    name: 'Premium Collage',
    icon: '🎨',
    description: 'Artistic yet professional collage',
    apply: (elements) => {
      const arranged = [];
      const positions = [
        { x: MARGIN, y: SECTIONS.HERO.y, w: 550, h: 400 }, // Large left
        { x: MARGIN + 550 + IMAGE_GAP, y: SECTIONS.HERO.y, w: 550, h: 190 }, // Top right
        { x: MARGIN + 550 + IMAGE_GAP, y: SECTIONS.HERO.y + 190 + IMAGE_GAP, w: 270, h: 198 }, // Bottom right small
        { x: MARGIN + 550 + IMAGE_GAP + 270 + IMAGE_GAP, y: SECTIONS.HERO.y + 190 + IMAGE_GAP, w: 268, h: 198 }, // Bottom right small
        { x: MARGIN, y: SECTIONS.HERO.y + 400 + SECTION_GAP, w: 360, h: 270 },
        { x: MARGIN + 360 + IMAGE_GAP, y: SECTIONS.HERO.y + 400 + SECTION_GAP, w: 360, h: 270 },
        { x: MARGIN + 720 + IMAGE_GAP, y: SECTIONS.HERO.y + 400 + SECTION_GAP, w: 360, h: 270 }
      ];
      
      elements.forEach((el, idx) => {
        if (idx < positions.length) {
          const pos = positions[idx];
          arranged.push({
            ...el,
            position: { x: pos.x, y: pos.y },
            size: { width: pos.w, height: pos.h },
            section: idx === 0 ? 'hero' : 'supporting',
            isHero: idx === 0
          });
        }
      });
      
      return arranged;
    }
  },

  // 7. Pinterest Masonry
  pinterestMasonry: {
    name: 'Pinterest Masonry',
    icon: '🧱',
    description: 'Waterfall layout like Pinterest boards',
    apply: (elements) => {
      const arranged = [];
      const cols = 3;
      const colWidth = (CANVAS_WIDTH - MARGIN * 2 - IMAGE_GAP * (cols - 1)) / cols;
      const colHeights = [SECTIONS.HERO.y, SECTIONS.HERO.y, SECTIONS.HERO.y];
      
      elements.forEach((el) => {
        // Find shortest column
        const shortestCol = colHeights.indexOf(Math.min(...colHeights));
        
        // Random height variation for masonry effect
        const heightVariations = [colWidth * 0.8, colWidth, colWidth * 1.2];
        const height = heightVariations[Math.floor(Math.random() * heightVariations.length)];
        
        arranged.push({
          ...el,
          position: {
            x: MARGIN + shortestCol * (colWidth + IMAGE_GAP),
            y: colHeights[shortestCol]
          },
          size: { width: colWidth, height },
          section: 'masonry'
        });
        
        colHeights[shortestCol] += height + IMAGE_GAP;
      });
      
      return arranged;
    }
  },

  // 8. Luxury Showcase
  luxuryShowcase: {
    name: 'Luxury Showcase',
    icon: '💎',
    description: 'Premium layout with generous spacing',
    apply: (elements) => {
      const arranged = [];
      let currentY = SECTIONS.HERO.y;
      const luxuryGap = 40;
      
      // Extra large hero
      if (elements.length > 0) {
        arranged.push({
          ...elements[0],
          position: { x: MARGIN + 100, y: currentY },
          size: { width: CANVAS_WIDTH - MARGIN * 2 - 200, height: 550 },
          section: 'hero',
          isHero: true
        });
        currentY += 550 + luxuryGap * 2;
      }
      
      // Two medium images
      const mediumWidth = (CANVAS_WIDTH - MARGIN * 2 - luxuryGap) / 2;
      if (elements.length > 1) {
        arranged.push({
          ...elements[1],
          position: { x: MARGIN, y: currentY },
          size: { width: mediumWidth, height: 350 }
        });
      }
      if (elements.length > 2) {
        arranged.push({
          ...elements[2],
          position: { x: MARGIN + mediumWidth + luxuryGap, y: currentY },
          size: { width: mediumWidth, height: 350 }
        });
      }
      
      currentY += 350 + luxuryGap * 2;
      
      // Three smaller images
      const smallWidth = (CANVAS_WIDTH - MARGIN * 2 - luxuryGap * 2) / 3;
      elements.slice(3, 6).forEach((el, idx) => {
        arranged.push({
          ...el,
          position: {
            x: MARGIN + idx * (smallWidth + luxuryGap),
            y: currentY
          },
          size: { width: smallWidth, height: 250 }
        });
      });
      
      return arranged;
    }
  },

  // 9. Minimalist Clean
  minimalistClean: {
    name: 'Minimalist Clean',
    icon: '⚪',
    description: 'Ultra-clean with maximum white space',
    apply: (elements) => {
      const arranged = [];
      let currentY = SECTIONS.HERO.y + 50;
      const cleanGap = 60;
      
      // Single centered hero
      if (elements.length > 0) {
        const heroWidth = 800;
        arranged.push({
          ...elements[0],
          position: { x: (CANVAS_WIDTH - heroWidth) / 2, y: currentY },
          size: { width: heroWidth, height: 500 },
          section: 'hero',
          isHero: true
        });
        currentY += 500 + cleanGap * 2;
      }
      
      // Centered row of 3
      const rowWidth = 900;
      const itemWidth = (rowWidth - cleanGap * 2) / 3;
      const startX = (CANVAS_WIDTH - rowWidth) / 2;
      
      elements.slice(1, 4).forEach((el, idx) => {
        arranged.push({
          ...el,
          position: {
            x: startX + idx * (itemWidth + cleanGap),
            y: currentY
          },
          size: { width: itemWidth, height: itemWidth }
        });
      });
      
      return arranged;
    }
  },

  // 10. Portfolio Presentation
  portfolioPresentation: {
    name: 'Portfolio Style',
    icon: '📁',
    description: 'Professional portfolio layout',
    apply: (elements) => {
      const arranged = [];
      let currentY = SECTIONS.HERO.y;
      
      // Full-width hero
      if (elements.length > 0) {
        arranged.push({
          ...elements[0],
          position: { x: MARGIN, y: currentY },
          size: { width: CANVAS_WIDTH - MARGIN * 2, height: 500 },
          section: 'hero',
          isHero: true
        });
        currentY += 500 + SECTION_GAP;
      }
      
      // Alternating large-small pattern
      const remaining = elements.slice(1);
      remaining.forEach((el, idx) => {
        if (idx % 2 === 0) {
          // Large image
          arranged.push({
            ...el,
            position: { x: MARGIN, y: currentY },
            size: { width: 750, height: 450 }
          });
          currentY += 450 + IMAGE_GAP;
        } else {
          // Small image (right aligned)
          arranged.push({
            ...el,
            position: { x: MARGIN + 750 + IMAGE_GAP, y: currentY - 450 - IMAGE_GAP },
            size: { width: 350, height: 450 }
          });
          currentY += SECTION_GAP;
        }
      });
      
      return arranged;
    }
  },

  // 11. Mood Board Classic
  moodBoardClassic: {
    name: 'Classic Mood Board',
    icon: '🖼️',
    description: 'Traditional mood board style',
    apply: (elements) => {
      const arranged = [];
      const positions = [
        // Center large
        { x: MARGIN + 250, y: SECTIONS.HERO.y + 50, w: 600, h: 450 },
        // Top left
        { x: MARGIN, y: SECTIONS.HERO.y, w: 230, h: 230 },
        // Top right
        { x: MARGIN + 870, y: SECTIONS.HERO.y, w: 230, h: 230 },
        // Bottom left
        { x: MARGIN, y: SECTIONS.HERO.y + 270, w: 230, h: 230 },
        // Bottom right
        { x: MARGIN + 870, y: SECTIONS.HERO.y + 270, w: 230, h: 230 },
        // Bottom row
        { x: MARGIN, y: SECTIONS.HERO.y + 520, w: 260, h: 200 },
        { x: MARGIN + 280, y: SECTIONS.HERO.y + 520, w: 260, h: 200 },
        { x: MARGIN + 560, y: SECTIONS.HERO.y + 520, w: 260, h: 200 },
        { x: MARGIN + 840, y: SECTIONS.HERO.y + 520, w: 260, h: 200 }
      ];
      
      elements.forEach((el, idx) => {
        if (idx < positions.length) {
          const pos = positions[idx];
          arranged.push({
            ...el,
            position: { x: pos.x, y: pos.y },
            size: { width: pos.w, height: pos.h },
            section: idx === 0 ? 'hero' : 'supporting',
            isHero: idx === 0
          });
        }
      });
      
      return arranged;
    }
  },

  // 12. Asymmetric Modern
  asymmetricModern: {
    name: 'Asymmetric Modern',
    icon: '🔷',
    description: 'Dynamic asymmetric layout',
    apply: (elements) => {
      const arranged = [];
      const positions = [
        // Large left
        { x: MARGIN, y: SECTIONS.HERO.y, w: 650, h: 500 },
        // Tall right
        { x: MARGIN + 650 + IMAGE_GAP, y: SECTIONS.HERO.y, w: 450, h: 650 },
        // Bottom left small
        { x: MARGIN, y: SECTIONS.HERO.y + 500 + IMAGE_GAP, w: 315, h: 240 },
        // Bottom middle small
        { x: MARGIN + 315 + IMAGE_GAP, y: SECTIONS.HERO.y + 500 + IMAGE_GAP, w: 315, h: 240 },
        // Extra images in row
        { x: MARGIN, y: SECTIONS.HERO.y + 760, w: 260, h: 200 },
        { x: MARGIN + 280, y: SECTIONS.HERO.y + 760, w: 260, h: 200 },
        { x: MARGIN + 560, y: SECTIONS.HERO.y + 760, w: 260, h: 200 },
        { x: MARGIN + 840, y: SECTIONS.HERO.y + 760, w: 260, h: 200 }
      ];
      
      elements.forEach((el, idx) => {
        if (idx < positions.length) {
          const pos = positions[idx];
          arranged.push({
            ...el,
            position: { x: pos.x, y: pos.y },
            size: { width: pos.w, height: pos.h },
            section: idx === 0 ? 'hero' : 'supporting',
            isHero: idx === 0
          });
        }
      });
      
      return arranged;
    }
  },

  // 13. Triple Column
  tripleColumn: {
    name: 'Triple Column',
    icon: '|||',
    description: 'Three equal columns layout',
    apply: (elements) => {
      const arranged = [];
      const cols = 3;
      const colWidth = (CANVAS_WIDTH - MARGIN * 2 - IMAGE_GAP * (cols - 1)) / cols;
      let currentY = SECTIONS.HERO.y;
      
      elements.forEach((el, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        
        arranged.push({
          ...el,
          position: {
            x: MARGIN + col * (colWidth + IMAGE_GAP),
            y: currentY + row * (colWidth * 0.75 + IMAGE_GAP)
          },
          size: { width: colWidth, height: colWidth * 0.75 },
          section: 'column-' + (col + 1)
        });
      });
      
      return arranged;
    }
  },

  // 14. Feature + Details
  featureDetails: {
    name: 'Feature + Details',
    icon: '🔍',
    description: 'One feature with detail shots',
    apply: (elements) => {
      const arranged = [];
      let currentY = SECTIONS.HERO.y;
      
      // Large feature
      if (elements.length > 0) {
        arranged.push({
          ...elements[0],
          position: { x: MARGIN, y: currentY },
          size: { width: 800, height: 550 },
          section: 'feature',
          isHero: true
        });
      }
      
      // Small detail shots (vertical stack)
      const detailWidth = 280;
      const detailHeight = 170;
      elements.slice(1, 4).forEach((el, idx) => {
        arranged.push({
          ...el,
          position: {
            x: MARGIN + 800 + IMAGE_GAP,
            y: currentY + idx * (detailHeight + IMAGE_GAP)
          },
          size: { width: detailWidth, height: detailHeight },
          section: 'details'
        });
      });
      
      currentY += 550 + SECTION_GAP;
      
      // Bottom row
      const bottomWidth = (CANVAS_WIDTH - MARGIN * 2 - IMAGE_GAP * 3) / 4;
      elements.slice(4, 8).forEach((el, idx) => {
        arranged.push({
          ...el,
          position: {
            x: MARGIN + idx * (bottomWidth + IMAGE_GAP),
            y: currentY
          },
          size: { width: bottomWidth, height: bottomWidth * 0.75 }
        });
      });
      
      return arranged;
    }
  },

  // 15. Perfect A4 Print Layout - Ultimate precision
  perfectA4Print: {
    name: 'Perfect A4 Print',
    icon: '🎯',
    description: 'Ultimate precision layout for flawless A4 printing',
    apply: (elements) => {
      const arranged = [];
      
      // Perfect hero - uses golden ratio and safe margins
      if (elements.length > 0) {
        const heroWidth = SAFE_WIDTH;
        const heroHeight = Math.round(heroWidth / 1.618); // Golden ratio
        const heroX = SAFE_MARGIN;
        const heroY = SECTIONS.HERO.y;
        
        arranged.push({
          ...elements[0],
          position: { x: heroX, y: heroY },
          size: { width: heroWidth, height: heroHeight },
          section: 'hero',
          isHero: true
        });
      }
      
      // Perfect secondary row - 2 images with golden proportions
      if (elements.length > 1) {
        const secondaryY = SECTIONS.HERO.y + Math.round(SAFE_WIDTH / 1.618) + SECTION_GAP;
        const secondaryWidth = Math.round((SAFE_WIDTH - IMAGE_GAP) / 2);
        const secondaryHeight = Math.round(secondaryWidth / 1.414); // √2 ratio
        
        [elements[1], elements[2]].forEach((el, idx) => {
          if (el) {
            arranged.push({
              ...el,
              position: {
                x: SAFE_MARGIN + idx * (secondaryWidth + IMAGE_GAP),
                y: secondaryY
              },
              size: { width: secondaryWidth, height: secondaryHeight },
              section: 'secondary'
            });
          }
        });
      }
      
      // Perfect details row - 3 images with perfect spacing
      const remaining = elements.slice(3, 6);
      if (remaining.length > 0) {
        const detailsY = SECTIONS.HERO.y + Math.round(SAFE_WIDTH / 1.618) + SECTION_GAP + Math.round((SAFE_WIDTH - IMAGE_GAP) / 2 / 1.414) + SECTION_GAP;
        const detailWidth = Math.round((SAFE_WIDTH - IMAGE_GAP * 2) / 3);
        const detailHeight = Math.round(detailWidth * 0.8); // 5:4 ratio
        
        remaining.forEach((el, idx) => {
          if (detailsY + detailHeight <= A4_HEIGHT_PX - SAFE_MARGIN) {
            arranged.push({
              ...el,
              position: {
                x: SAFE_MARGIN + idx * (detailWidth + IMAGE_GAP),
                y: detailsY
              },
              size: { width: detailWidth, height: detailHeight },
              section: 'details'
            });
          }
        });
      }
      
      return arranged;
    }
  },

  // 16. Inspiration Board - A4 Optimized
  inspirationBoard: {
    name: 'A4 Inspiration Board',
    icon: '✨',
    description: 'Creative inspiration layout optimized for A4',
    apply: (elements) => {
      const arranged = [];
      
      // A4-optimized positions
      const positions = [
        // Top row - 3 medium (A4 width)
        { x: MARGIN, y: SECTIONS.HERO.y, w: (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 2) / 3, h: 160 },
        { x: MARGIN + (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 2) / 3 + IMAGE_GAP, y: SECTIONS.HERO.y, w: (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 2) / 3, h: 160 },
        { x: MARGIN + 2 * ((A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 2) / 3 + IMAGE_GAP), y: SECTIONS.HERO.y, w: (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 2) / 3, h: 160 },
        
        // Middle - 1 large + 1 medium
        { x: MARGIN, y: SECTIONS.HERO.y + 180, w: A4_DIMENSIONS.PRINTABLE_WIDTH * 0.6, h: 240 },
        { x: MARGIN + A4_DIMENSIONS.PRINTABLE_WIDTH * 0.6 + IMAGE_GAP, y: SECTIONS.HERO.y + 180, w: A4_DIMENSIONS.PRINTABLE_WIDTH * 0.35, h: 115 },
        { x: MARGIN + A4_DIMENSIONS.PRINTABLE_WIDTH * 0.6 + IMAGE_GAP, y: SECTIONS.HERO.y + 305, w: A4_DIMENSIONS.PRINTABLE_WIDTH * 0.35, h: 115 },
        
        // Bottom row - 4 small (if space allows)
        { x: MARGIN, y: SECTIONS.HERO.y + 440, w: (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 3) / 4, h: 100 },
        { x: MARGIN + (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 3) / 4 + IMAGE_GAP, y: SECTIONS.HERO.y + 440, w: (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 3) / 4, h: 100 },
        { x: MARGIN + 2 * ((A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 3) / 4 + IMAGE_GAP), y: SECTIONS.HERO.y + 440, w: (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 3) / 4, h: 100 },
        { x: MARGIN + 3 * ((A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 3) / 4 + IMAGE_GAP), y: SECTIONS.HERO.y + 440, w: (A4_DIMENSIONS.PRINTABLE_WIDTH - IMAGE_GAP * 3) / 4, h: 100 }
      ];
      
      elements.forEach((el, idx) => {
        if (idx < positions.length) {
          const pos = positions[idx];
          // Check if position fits within A4 bounds
          if (pos.y + pos.h <= A4_DIMENSIONS.HEIGHT_PX - MARGIN) {
            arranged.push({
              ...el,
              position: { x: pos.x, y: pos.y },
              size: { width: pos.w, height: pos.h },
              section: idx === 3 ? 'hero' : 'supporting',
              isHero: idx === 3
            });
          }
        }
      });
      
      return arranged;
    }
  }
};

// Alignment helpers
export const alignElements = (elements, type) => {
  if (elements.length === 0) return elements;
  
  switch (type) {
    case 'left':
      const minX = Math.min(...elements.map(el => el.position.x));
      return elements.map(el => ({ ...el, position: { ...el.position, x: minX } }));
      
    case 'center':
      const avgX = elements.reduce((sum, el) => sum + el.position.x + el.size.width / 2, 0) / elements.length;
      return elements.map(el => ({
        ...el,
        position: { ...el.position, x: avgX - el.size.width / 2 }
      }));
      
    case 'right':
      const maxX = Math.max(...elements.map(el => el.position.x + el.size.width));
      return elements.map(el => ({
        ...el,
        position: { ...el.position, x: maxX - el.size.width }
      }));
      
    case 'top':
      const minY = Math.min(...elements.map(el => el.position.y));
      return elements.map(el => ({ ...el, position: { ...el.position, y: minY } }));
      
    case 'middle':
      const avgY = elements.reduce((sum, el) => sum + el.position.y + el.size.height / 2, 0) / elements.length;
      return elements.map(el => ({
        ...el,
        position: { ...el.position, y: avgY - el.size.height / 2 }
      }));
      
    case 'bottom':
      const maxY = Math.max(...elements.map(el => el.position.y + el.size.height));
      return elements.map(el => ({
        ...el,
        position: { ...el.position, y: maxY - el.size.height }
      }));
      
    case 'distribute-horizontal':
      const sortedX = [...elements].sort((a, b) => a.position.x - b.position.x);
      const totalWidth = sortedX[sortedX.length - 1].position.x - sortedX[0].position.x;
      const gap = totalWidth / (sortedX.length - 1);
      return sortedX.map((el, idx) => ({
        ...el,
        position: { ...el.position, x: sortedX[0].position.x + gap * idx }
      }));
      
    case 'distribute-vertical':
      const sortedY = [...elements].sort((a, b) => a.position.y - b.position.y);
      const totalHeight = sortedY[sortedY.length - 1].position.y - sortedY[0].position.y;
      const gapY = totalHeight / (sortedY.length - 1);
      return sortedY.map((el, idx) => ({
        ...el,
        position: { ...el.position, y: sortedY[0].position.y + gapY * idx }
      }));
      
    default:
      return elements;
  }
};

// Snap to grid (8px base)
export const snapToGrid = (value, gridSize = 8) => {
  return Math.round(value / gridSize) * gridSize;
};

export const snapElementToGrid = (element, gridSize = 8) => {
  return {
    ...element,
    position: {
      x: snapToGrid(element.position.x, gridSize),
      y: snapToGrid(element.position.y, gridSize)
    },
    size: {
      width: snapToGrid(element.size.width, gridSize),
      height: snapToGrid(element.size.height, gridSize)
    }
  };
};
