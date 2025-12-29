import { create } from 'zustand';
import { nanoid } from 'nanoid';

const useMoodBoardStore = create((set, get) => ({
  // Current mood board state
  currentBoard: null,
  boards: [],
  
  // Canvas elements
  canvasElements: [],
  selectedElement: null,
  
  // History for undo/redo
  history: [],
  historyIndex: -1,
  
  // Image library
  images: [],
  filteredImages: [],
  selectedImages: [], // For bulk selection
  
  // Filters
  categoryFilter: 'all',
  searchQuery: '',
  sortBy: 'recent',
  
  // UI state
  isLibraryOpen: true,
  isSaving: false,
  
  // Layout settings
  autoOrganize: true,
  layoutType: 'auto', // 'auto', 'masonry', 'grid', 'scattered', 'collage'
  
  // Computed properties
  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
  
  // Actions
  setCurrentBoard: (board) => set({ currentBoard: board }),
  
  setAutoOrganize: (value) => set({ autoOrganize: value }),
  setLayoutType: (type) => set({ layoutType: type }),
  
  createNewBoard: (boardData) => {
    const newBoard = {
      id: nanoid(),
      ...boardData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      elements: [],
      colorPalette: [],
      notes: []
    };
    set((state) => ({
      boards: [...state.boards, newBoard],
      currentBoard: newBoard,
      canvasElements: []
    }));
    return newBoard;
  },
  
  updateBoard: (boardId, updates) => {
    set((state) => ({
      boards: state.boards.map(b => 
        b.id === boardId ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
      ),
      currentBoard: state.currentBoard?.id === boardId 
        ? { ...state.currentBoard, ...updates, updatedAt: new Date().toISOString() }
        : state.currentBoard
    }));
  },
  
  deleteBoard: (boardId) => {
    set((state) => ({
      boards: state.boards.filter(b => b.id !== boardId),
      currentBoard: state.currentBoard?.id === boardId ? null : state.currentBoard
    }));
  },
  
  // Canvas element actions
  addCanvasElement: (element) => {
    const newElement = {
      id: nanoid(),
      ...element,
      position: element.position || { x: 100, y: 100 },
      size: element.size || { width: 200, height: 200 },
      rotation: element.rotation || 0,
      zIndex: get().canvasElements.length
    };
    
    set((state) => ({
      canvasElements: [...state.canvasElements, newElement]
    }));
  },
  
  arrangeElements: (layoutType) => {
    // This will be called from the component with the arranged elements
    set((state) => ({ layoutType: layoutType || state.layoutType }));
  },
  
  setCanvasElements: (elements) => {
    const state = get();
    // Save to history
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(elements);
    
    set({ 
      canvasElements: elements,
      history: newHistory,
      historyIndex: newHistory.length - 1
    });
  },
  
  // Undo/Redo
  undo: () => {
    const state = get();
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1;
      set({
        canvasElements: state.history[newIndex],
        historyIndex: newIndex
      });
    }
  },
  
  redo: () => {
    const state = get();
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1;
      set({
        canvasElements: state.history[newIndex],
        historyIndex: newIndex
      });
    }
  },
  
  clearHistory: () => {
    set({ history: [], historyIndex: -1 });
  },
  
  // Element operations
  duplicateElement: (elementId) => {
    const state = get();
    const element = state.canvasElements.find(el => el.id === elementId);
    if (element) {
      const newElement = {
        ...element,
        id: nanoid(),
        position: {
          x: element.position.x + 20,
          y: element.position.y + 20
        },
        zIndex: state.canvasElements.length
      };
      set({ canvasElements: [...state.canvasElements, newElement] });
    }
  },
  
  lockElement: (elementId, locked) => {
    set((state) => ({
      canvasElements: state.canvasElements.map(el =>
        el.id === elementId ? { ...el, locked } : el
      )
    }));
  },
  
  toggleVisibility: (elementId) => {
    set((state) => ({
      canvasElements: state.canvasElements.map(el =>
        el.id === elementId ? { ...el, hidden: !el.hidden } : el
      )
    }));
  },
  
  updateCanvasElement: (elementId, updates) => {
    set((state) => ({
      canvasElements: state.canvasElements.map(el =>
        el.id === elementId ? { ...el, ...updates } : el
      )
    }));
  },
  
  deleteCanvasElement: (elementId) => {
    set((state) => ({
      canvasElements: state.canvasElements.filter(el => el.id !== elementId),
      selectedElement: state.selectedElement === elementId ? null : state.selectedElement
    }));
  },
  
  setSelectedElement: (elementId) => set({ selectedElement: elementId }),
  
  bringToFront: (elementId) => {
    set((state) => {
      const maxZ = Math.max(...state.canvasElements.map(el => el.zIndex), 0);
      return {
        canvasElements: state.canvasElements.map(el =>
          el.id === elementId ? { ...el, zIndex: maxZ + 1 } : el
        )
      };
    });
  },
  
  sendToBack: (elementId) => {
    set((state) => {
      const minZ = Math.min(...state.canvasElements.map(el => el.zIndex), 0);
      return {
        canvasElements: state.canvasElements.map(el =>
          el.id === elementId ? { ...el, zIndex: minZ - 1 } : el
        )
      };
    });
  },
  
  // Image library actions
  setImages: (images) => {
    set({ images, filteredImages: images });
    get().applyFilters();
  },
  
  addImage: (image) => {
    set((state) => {
      const newImages = [...state.images, image];
      return { images: newImages };
    });
    get().applyFilters();
  },
  
  addImages: (images) => {
    set((state) => {
      const newImages = [...state.images, ...images];
      return { images: newImages };
    });
    get().applyFilters();
  },
  
  // Bulk selection actions
  toggleImageSelection: (imageId) => {
    set((state) => {
      const isSelected = state.selectedImages.includes(imageId);
      return {
        selectedImages: isSelected
          ? state.selectedImages.filter(id => id !== imageId)
          : [...state.selectedImages, imageId]
      };
    });
  },
  
  selectAllImages: () => {
    set((state) => ({
      selectedImages: state.filteredImages.map(img => img.id)
    }));
  },
  
  clearImageSelection: () => {
    set({ selectedImages: [] });
  },
  
  addSelectedImagesToCanvas: () => {
    const state = get();
    const selectedImgs = state.images.filter(img => state.selectedImages.includes(img.id));
    
    selectedImgs.forEach((img, index) => {
      const newElement = {
        id: nanoid(),
        type: 'image',
        url: img.url,
        name: img.name,
        position: { x: 100 + (index * 30), y: 100 + (index * 30) },
        size: { width: 200, height: 200 },
        rotation: 0,
        zIndex: state.canvasElements.length + index
      };
      state.canvasElements.push(newElement);
    });
    
    set({ 
      canvasElements: [...state.canvasElements],
      selectedImages: []
    });
  },
  
  updateImage: (imageId, updates) => {
    set((state) => ({
      images: state.images.map(img =>
        img.id === imageId ? { ...img, ...updates } : img
      )
    }));
    get().applyFilters();
  },
  
  deleteImage: (imageId) => {
    set((state) => ({
      images: state.images.filter(img => img.id !== imageId)
    }));
    get().applyFilters();
  },
  
  incrementImageUsage: (imageId) => {
    set((state) => ({
      images: state.images.map(img =>
        img.id === imageId ? { ...img, usageCount: (img.usageCount || 0) + 1 } : img
      )
    }));
  },
  
  // Filter actions
  setCategoryFilter: (category) => {
    set({ categoryFilter: category });
    get().applyFilters();
  },
  
  setSearchQuery: (query) => {
    set({ searchQuery: query });
    get().applyFilters();
  },
  
  setSortBy: (sortBy) => {
    set({ sortBy });
    get().applyFilters();
  },
  
  applyFilters: () => {
    const { images, categoryFilter, searchQuery, sortBy } = get();
    let filtered = [...images];
    
    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(img => img.category === categoryFilter);
    }
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(img =>
        img.name?.toLowerCase().includes(query) ||
        img.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.uploadedAt) - new Date(a.uploadedAt);
        case 'mostUsed':
          return (b.usageCount || 0) - (a.usageCount || 0);
        case 'category':
          return (a.category || '').localeCompare(b.category || '');
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        default:
          return 0;
      }
    });
    
    set({ filteredImages: filtered });
  },
  
  toggleLibrary: () => set((state) => ({ isLibraryOpen: !state.isLibraryOpen })),
  setIsSaving: (isSaving) => set({ isSaving })
}));

export default useMoodBoardStore;
