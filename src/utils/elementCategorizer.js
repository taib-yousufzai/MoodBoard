/**
 * Element Categorizer - Groups elements by room type or content for multi-page exports
 * 
 * This module implements the missing categorizeElements function that was causing
 * errors in the multi-page PDF export functionality.
 */

/**
 * Categorizes elements by room type from board data or intelligent content detection
 * 
 * @param {Array} elementData - Array of element objects with url, name, position, size
 * @param {Object} boardData - Board data containing room type and other metadata
 * @returns {Object} Categories object with category names as keys and element arrays as values
 */
export const categorizeElements = (elementData, boardData = {}) => {
  try {
    // Handle empty or invalid element data gracefully
    if (!elementData || !Array.isArray(elementData) || elementData.length === 0) {
      console.warn('No valid element data provided for categorization');
      return { 'Design Elements': [] };
    }

    // Validate and clean element data
    const validatedElements = validateElementData(elementData);
    
    if (validatedElements.length === 0) {
      console.warn('No valid elements after validation');
      return { 'Design Elements': [] };
    }

    // Validate board data
    const safeBoardData = boardData && typeof boardData === 'object' ? boardData : {};

    return performCategorization(validatedElements, safeBoardData);
    
  } catch (error) {
    console.error('Error in categorizeElements:', error);
    // Return graceful fallback
    return { 'Design Elements': Array.isArray(elementData) ? elementData : [] };
  }
};

/**
 * Performs the actual categorization logic
 * 
 * @param {Array} elementData - Validated element data
 * @param {Object} boardData - Validated board data
 * @returns {Object} Categories object
 */
const performCategorization = (elementData, boardData) => {

  // Room type keywords for categorization
  const roomKeywords = {
    'Kitchen': ['kitchen', 'cook', 'cabinet', 'counter', 'stove', 'fridge', 'sink', 'island', 'modular', 'culinary'],
    'Bedroom': ['bedroom', 'bed', 'sleep', 'nightstand', 'dresser', 'closet', 'wardrobe', 'master', 'guest'],
    'Living Room': ['living', 'sofa', 'couch', 'tv', 'entertainment', 'coffee table', 'lounge', 'family', 'sitting'],
    'Bathroom': ['bathroom', 'bath', 'shower', 'toilet', 'vanity', 'mirror', 'washroom', 'powder', 'washroom'],
    'Dining Room': ['dining', 'table', 'chair', 'eat', 'meal', 'chandelier', 'dining area', 'breakfast'],
    'Office': ['office', 'desk', 'work', 'study', 'computer', 'chair', 'bookshelf', 'workspace', 'home office'],
    'Entrance': ['entrance', 'foyer', 'entry', 'hallway', 'door', 'console', 'lobby'],
    'Balcony': ['balcony', 'outdoor', 'patio', 'terrace', 'garden', 'deck', 'veranda']
  };

  // First, try to use the board's room type if available
  const boardRoomType = boardData?.roomType;
  if (boardRoomType && 
      typeof boardRoomType === 'string' && 
      boardRoomType.trim() !== '' && 
      boardRoomType.toLowerCase() !== 'n/a' &&
      boardRoomType.toLowerCase() !== 'undefined' &&
      boardRoomType.toLowerCase() !== 'null') {
    
    try {
      // If board has a specific room type, use it as primary category
      const primaryCategory = boardRoomType.charAt(0).toUpperCase() + boardRoomType.slice(1);
      
      // For small collections, use single category
      if (elementData.length <= 6) {
        return { [primaryCategory]: elementData };
      }
      
      // For larger collections, create sub-sections within the room type
      const itemsPerSection = Math.ceil(elementData.length / Math.ceil(elementData.length / 6));
      const categories = {};
      const subCategories = [
        `${primaryCategory} - Main Design`,
        `${primaryCategory} - Details`,
        `${primaryCategory} - Materials`,
        `${primaryCategory} - Accessories`,
        `${primaryCategory} - Inspiration`
      ];
      
      for (let i = 0; i < elementData.length; i += itemsPerSection) {
        const sectionElements = elementData.slice(i, i + itemsPerSection);
        const categoryIndex = Math.floor(i / itemsPerSection);
        const categoryName = subCategories[categoryIndex] || `${primaryCategory} - Section ${categoryIndex + 1}`;
        categories[categoryName] = sectionElements;
      }
      
      return categories;
    } catch (error) {
      console.warn('Error processing board room type, falling back to content detection:', error);
    }
  }

  // If no board room type, try intelligent content detection from image names/URLs
  try {
    const categories = {};
    
    elementData.forEach((element, index) => {
      try {
        // Handle corrupted or missing element data
        if (!element || typeof element !== 'object') {
          if (!categories['Design Elements']) categories['Design Elements'] = [];
          categories['Design Elements'].push(element);
          return;
        }

        const name = (element.name || element.alt || element.url || '').toLowerCase();
        let categorized = false;
        
        // Check for room type matches in element data
        for (const [roomType, keywords] of Object.entries(roomKeywords)) {
          if (keywords.some(keyword => {
            try {
              // Check both the name/alt text and URL path for keywords
              const hasKeywordInName = name.includes(keyword);
              const hasKeywordInPath = element.url && element.url.toLowerCase().includes(`/${keyword}/`);
              return hasKeywordInName || hasKeywordInPath;
            } catch (keywordError) {
              console.warn(`Error checking keyword ${keyword} for element ${index}:`, keywordError);
              return false;
            }
          })) {
            if (!categories[roomType]) categories[roomType] = [];
            categories[roomType].push(element);
            categorized = true;
            break;
          }
        }
        
        // If no room type detected, add to general category
        if (!categorized) {
          if (!categories['Design Elements']) categories['Design Elements'] = [];
          categories['Design Elements'].push(element);
        }
      } catch (elementError) {
        console.warn(`Error processing element ${index}:`, elementError);
        // Add problematic element to general category
        if (!categories['Design Elements']) categories['Design Elements'] = [];
        categories['Design Elements'].push(element);
      }
    });

    // If still no clear categories or only one generic category, create logical sections
    if (Object.keys(categories).length === 0 || 
        (Object.keys(categories).length === 1 && categories['Design Elements'])) {
      
      return createFallbackCategories(elementData);
    }

    return categories;
  } catch (error) {
    console.error('Error in content detection, using fallback categorization:', error);
    return createFallbackCategories(elementData);
  }
};

/**
 * Creates fallback categories when other categorization methods fail
 * 
 * @param {Array} elementData - Element data to categorize
 * @returns {Object} Fallback categories
 */
const createFallbackCategories = (elementData) => {
  try {
    // Graceful fallback to simple pagination
    const fallbackCategories = {};
    const itemsPerSection = Math.ceil(elementData.length / Math.ceil(elementData.length / 6));
    
    const fallbackNames = [
      'Main Collection',
      'Design Details', 
      'Style Elements',
      'Material & Color',
      'Additional Items'
    ];
    
    for (let i = 0; i < elementData.length; i += itemsPerSection) {
      const sectionElements = elementData.slice(i, i + itemsPerSection);
      const sectionIndex = Math.floor(i / itemsPerSection);
      const sectionName = fallbackNames[sectionIndex] || `Section ${sectionIndex + 1}`;
      fallbackCategories[sectionName] = sectionElements;
    }
    
    return fallbackCategories;
  } catch (error) {
    console.error('Error in fallback categorization:', error);
    // Ultimate fallback - single category with all elements
    return { 'Design Elements': elementData };
  }
};

/**
 * Validates element data and provides meaningful fallbacks for missing data
 * 
 * @param {Array} elementData - Array of element objects to validate
 * @returns {Array} Validated and cleaned element data
 */
export const validateElementData = (elementData) => {
  try {
    if (!elementData || !Array.isArray(elementData)) {
      console.warn('Invalid element data provided, returning empty array');
      return [];
    }

    return elementData.map((element, index) => {
      try {
        // Handle corrupted element data
        if (!element || typeof element !== 'object') {
          console.warn(`Element ${index} is not a valid object, providing fallback`);
          return {
            element: null,
            url: '',
            name: `Element ${index + 1}`,
            position: { x: 0, y: 0 },
            size: { width: 100, height: 100 },
            contentType: 'unknown'
          };
        }

        // Provide meaningful fallbacks for missing data
        return {
          element: element.element || null,
          url: element.url || '',
          name: element.name || element.alt || `Element ${index + 1}`,
          position: element.position || { x: 0, y: 0 },
          size: element.size || { width: 100, height: 100 },
          contentType: element.contentType || detectContentType(element)
        };
      } catch (elementError) {
        console.warn(`Error validating element ${index}:`, elementError);
        // Return safe fallback for problematic elements
        return {
          element: null,
          url: '',
          name: `Element ${index + 1}`,
          position: { x: 0, y: 0 },
          size: { width: 100, height: 100 },
          contentType: 'unknown'
        };
      }
    }).filter(Boolean); // Remove any null/undefined elements
  } catch (error) {
    console.error('Error in validateElementData:', error);
    return [];
  }
};

/**
 * Detects content type based on element data
 * 
 * @param {Object} element - Element object to analyze
 * @returns {string} Content type: 'photo', 'text', or 'mixed'
 */
const detectContentType = (element) => {
  try {
    if (!element) return 'unknown';
    
    const name = (element.name || element.alt || element.url || '').toLowerCase();
    
    // Simple heuristics for content type detection
    if (name.includes('text') || name.includes('font') || name.includes('typography')) {
      return 'text';
    }
    
    if (name.includes('photo') || name.includes('image') || name.includes('picture')) {
      return 'photo';
    }
    
    // Check file extension if available in URL
    if (element.url) {
      const url = element.url.toLowerCase();
      if (url.includes('.jpg') || url.includes('.jpeg') || url.includes('.png')) {
        return 'photo';
      }
    }
    
    return 'mixed';
  } catch (error) {
    console.warn('Error detecting content type:', error);
    return 'unknown';
  }
};

// Export the main function as default for backward compatibility
export default categorizeElements;