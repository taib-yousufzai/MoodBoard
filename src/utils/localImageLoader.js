import { nanoid } from 'nanoid';

// Map folder names to categories
const FOLDER_TO_CATEGORY = {
  'bedroom': 'Bedroom',
  'celling design': 'False Ceiling',
  'dining area': 'Dining Room',
  'kitchen': 'Modular Kitchen',
  'living room': 'Living Room',
  'stair wall desin': 'Stair Wall Design',
  'tv unit': 'TV Unit',
  'wall molding': 'Wall Molding',
  'wall panaling': 'Wall Paneling',
  'wardrobe': 'Wardrobe',
  'washroom': 'Bathroom'
};

// Image folders configuration
const IMAGE_FOLDERS = [
  { folder: 'bedroom', category: 'Bedroom' },
  { folder: 'celling design', category: 'False Ceiling' },
  { folder: 'dining area', category: 'Dining Room' },
  { folder: 'kitchen', category: 'Modular Kitchen' },
  { folder: 'living room', category: 'Living Room' },
  { folder: 'stair wall desin', category: 'Stair Wall Design' },
  { folder: 'tv unit', category: 'TV Unit' },
  { folder: 'wall molding', category: 'Wall Molding' },
  { folder: 'wall panaling', category: 'Wall Paneling' },
  { folder: 'wardrobe', category: 'Wardrobe' },
  { folder: 'washroom', category: 'Bathroom' }
];

// Function to load all local images
export const loadLocalImages = async () => {
  const allImages = [];
  
  try {
    // Fetch the image manifest
    const response = await fetch('/image-manifest.json');
    
    if (!response.ok) {
      throw new Error(`Failed to fetch manifest: ${response.status}`);
    }
    
    const manifest = await response.json();
    
    // Process images from each folder
    for (const { folder, category } of IMAGE_FOLDERS) {
      const imageFiles = manifest[folder] || [];
      
      imageFiles.forEach((fileName) => {
        const fileNameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
        
        allImages.push({
          id: nanoid(),
          name: fileNameWithoutExt,
          url: `/${folder}/${fileName}`,
          category: category,
          tags: [category.toLowerCase(), folder.toLowerCase()],
          uploadedBy: 'Local Library',
          uploadedAt: new Date().toISOString(),
          usageCount: 0,
          hash: fileNameWithoutExt
        });
      });
    }

    console.log(`✅ Loaded ${allImages.length} images from local folders`);
  } catch (error) {
    console.error('❌ Failed to load local images:', error);
    console.error('Make sure image-manifest.json exists in the public folder');
  }

  return allImages;
};

// Get image count by category
export const getImageCountByCategory = (images) => {
  const counts = {};
  images.forEach(img => {
    counts[img.category] = (counts[img.category] || 0) + 1;
  });
  return counts;
};
