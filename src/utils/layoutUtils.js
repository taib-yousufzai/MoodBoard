// Smart layout algorithms for auto-organizing canvas elements

// Check if two rectangles overlap
const doRectsOverlap = (rect1, rect2, padding = 20) => {
  return !(
    rect1.x + rect1.width + padding < rect2.x ||
    rect2.x + rect2.width + padding < rect1.x ||
    rect1.y + rect1.height + padding < rect2.y ||
    rect2.y + rect2.height + padding < rect1.y
  );
};

// Find the next available position that doesn't overlap
export const findNonOverlappingPosition = (elements, newElement, canvasWidth = 1200) => {
  const padding = 20;
  const startX = 100;
  const startY = 100;
  const maxAttempts = 100;
  
  let position = { x: startX, y: startY };
  
  // If no elements, return start position
  if (elements.length === 0) {
    return position;
  }
  
  // Try to find a non-overlapping position
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const newRect = {
      x: position.x,
      y: position.y,
      width: newElement.size.width,
      height: newElement.size.height
    };
    
    let hasOverlap = false;
    
    for (const element of elements) {
      const existingRect = {
        x: element.position.x,
        y: element.position.y,
        width: element.size.width,
        height: element.size.height
      };
      
      if (doRectsOverlap(newRect, existingRect, padding)) {
        hasOverlap = true;
        break;
      }
    }
    
    if (!hasOverlap) {
      return position;
    }
    
    // Move to next position (grid-based)
    position.x += newElement.size.width + padding;
    
    // Wrap to next row if exceeds canvas width
    if (position.x + newElement.size.width > canvasWidth) {
      position.x = startX;
      position.y += newElement.size.height + padding;
    }
  }
  
  return position;
};

// Masonry layout - Pinterest style
export const applyMasonryLayout = (elements, canvasWidth = 1200, columns = 3) => {
  const padding = 20;
  const columnWidth = (canvasWidth - padding * (columns + 1)) / columns;
  const columnHeights = new Array(columns).fill(padding);
  
  return elements.map((element) => {
    // Find shortest column
    const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights));
    
    // Calculate position
    const x = padding + shortestColumnIndex * (columnWidth + padding);
    const y = columnHeights[shortestColumnIndex];
    
    // Scale element to fit column width
    const scale = columnWidth / element.size.width;
    const scaledHeight = element.size.height * scale;
    
    // Update column height
    columnHeights[shortestColumnIndex] += scaledHeight + padding;
    
    return {
      ...element,
      position: { x, y },
      size: { width: columnWidth, height: scaledHeight }
    };
  });
};

// Grid layout - organized rows and columns
export const applyGridLayout = (elements, canvasWidth = 1200, itemsPerRow = 4) => {
  const padding = 20;
  const itemWidth = (canvasWidth - padding * (itemsPerRow + 1)) / itemsPerRow;
  
  return elements.map((element, index) => {
    const row = Math.floor(index / itemsPerRow);
    const col = index % itemsPerRow;
    
    const x = padding + col * (itemWidth + padding);
    const y = padding + row * (itemWidth + padding);
    
    // Scale to square
    const scale = itemWidth / Math.max(element.size.width, element.size.height);
    
    return {
      ...element,
      position: { x, y },
      size: { 
        width: element.size.width * scale, 
        height: element.size.height * scale 
      }
    };
  });
};

// Scattered layout - artistic random placement
export const applyScatteredLayout = (elements, canvasWidth = 1200, canvasHeight = 800) => {
  const padding = 50;
  const usedPositions = [];
  
  return elements.map((element) => {
    let position;
    let attempts = 0;
    const maxAttempts = 50;
    
    do {
      position = {
        x: padding + Math.random() * (canvasWidth - element.size.width - padding * 2),
        y: padding + Math.random() * (canvasHeight - element.size.height - padding * 2)
      };
      attempts++;
    } while (
      attempts < maxAttempts &&
      usedPositions.some(used => 
        doRectsOverlap(
          { ...position, ...element.size },
          { ...used.position, ...used.size },
          30
        )
      )
    );
    
    usedPositions.push({ position, size: element.size });
    
    // Add slight rotation for artistic effect
    const rotation = (Math.random() - 0.5) * 10;
    
    return {
      ...element,
      position,
      rotation
    };
  });
};

// Collage layout - overlapping artistic style
export const applyCollageLayout = (elements, canvasWidth = 1200, canvasHeight = 800) => {
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const maxRadius = Math.min(canvasWidth, canvasHeight) * 0.4;
  
  return elements.map((element, index) => {
    const angle = (index / elements.length) * Math.PI * 2;
    const radius = maxRadius * (0.5 + Math.random() * 0.5);
    
    const x = centerX + Math.cos(angle) * radius - element.size.width / 2;
    const y = centerY + Math.sin(angle) * radius - element.size.height / 2;
    
    // Random rotation for artistic effect
    const rotation = (Math.random() - 0.5) * 30;
    
    return {
      ...element,
      position: { x, y },
      rotation,
      zIndex: index
    };
  });
};

// Smart auto-arrange based on number of elements
export const autoArrangeElements = (elements, canvasWidth = 1200, canvasHeight = 800, layoutType = 'auto') => {
  if (elements.length === 0) return elements;
  
  // Auto-detect best layout based on element count
  if (layoutType === 'auto') {
    if (elements.length <= 4) {
      layoutType = 'grid';
    } else if (elements.length <= 12) {
      layoutType = 'masonry';
    } else {
      layoutType = 'masonry';
    }
  }
  
  switch (layoutType) {
    case 'masonry':
      return applyMasonryLayout(elements, canvasWidth, 3);
    case 'grid':
      return applyGridLayout(elements, canvasWidth, 4);
    case 'scattered':
      return applyScatteredLayout(elements, canvasWidth, canvasHeight);
    case 'collage':
      return applyCollageLayout(elements, canvasWidth, canvasHeight);
    default:
      return elements;
  }
};
