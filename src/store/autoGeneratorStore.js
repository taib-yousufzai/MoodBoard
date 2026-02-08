import { create } from 'zustand';
import { nanoid } from 'nanoid';

// Room types available for selection
export const ROOM_TYPES = [
    { id: 'master-bedroom', label: 'Master Bedroom', category: 'bedroom', icon: '🛏️' },
    { id: 'living-room', label: 'Living Room', category: 'living room', icon: '🛋️' },
    { id: 'parents-bedroom', label: 'Parents Bedroom', category: 'bedroom', icon: '🛏️' },
    { id: 'kids-bedroom', label: 'Kids Bedroom', category: 'bedroom', icon: '🧸' },
    { id: 'kitchen', label: 'Kitchen', category: 'kitchen', icon: '🍳' },
    { id: 'exterior', label: 'Exterior / Outer Wall', category: 'wall panaling', icon: '🏠' },
    { id: 'dining', label: 'Dining Area', category: 'dining area', icon: '🍽️' },
    { id: 'washroom', label: 'Washroom', category: 'washroom', icon: '🚿' },
    { id: 'wardrobe', label: 'Wardrobe', category: 'wardrobe', icon: '👔' },
    { id: 'tv-unit', label: 'TV Unit', category: 'tv unit', icon: '📺' },
];

// Design styles
export const DESIGN_STYLES = [
    { id: 'modern', label: 'Modern', description: 'Clean lines, minimalist aesthetic' },
    { id: 'luxury', label: 'Luxury', description: 'Rich materials, elegant finishes' },
    { id: 'minimal', label: 'Minimal', description: 'Simple, uncluttered spaces' },
    { id: 'contemporary', label: 'Contemporary', description: 'Current trends, mixed styles' },
    { id: 'classic', label: 'Classic', description: 'Timeless, traditional elegance' },
];

// Color preferences
export const COLOR_PREFERENCES = [
    { id: 'warm', label: 'Warm', colors: ['#E8B86D', '#D4A574', '#C19A6B', '#B8860B', '#CD853F'] },
    { id: 'neutral', label: 'Neutral', colors: ['#9E9E9E', '#BDBDBD', '#E0E0E0', '#F5F5F5', '#757575'] },
    { id: 'cool', label: 'Cool', colors: ['#78909C', '#90A4AE', '#B0BEC5', '#607D8B', '#546E7A'] },
];

const useAutoGeneratorStore = create((set, get) => ({
    // Project details
    projectName: '',
    clientName: '',

    // Selection states
    selectedRooms: [],
    designStyle: 'modern',
    colorPreference: 'neutral',
    budgetRange: '',

    // Generated content
    generatedPages: [], // Array of { roomId, roomLabel, heroImage, supportingImages, colorPalette }
    proposalData: null, // Complete proposal with all pages
    isGenerating: false,
    generationProgress: 0,

    // Company/Brand settings - Brass Space Interior Solution
    companyName: 'Brass Space Interior Solution',
    companyTagline: 'Transforming Spaces, Creating Dreams',
    companyLogo: '',
    companyAddress: '3 Branches Across Delhi NCR',
    branches: [
        {
            name: 'Noida Branch',
            address: 'F-3, Shaheed Captain Sameer Bhan Marg, F Block, Sector 8, Noida, Uttar Pradesh 201301'
        },
        {
            name: 'Faridabad Branch', 
            address: '1st Floor, Plot no. 4, Greater, opposite BPTP District 3, near Divine Retreat Ashram Road, Sector 85, Faridabad, Haryana 121007'
        },
        {
            name: 'Palwal Branch',
            address: 'Huda Chowk, above Bank of Baroda Bank, Rock Colony, Palwal, Haryana 121102'
        }
    ],
    companyPhone: '858-688-2266, 858-688-2299',
    companyEmail: 'info@brassspace.com', // Brass Space Interior Solution contact
    companyWebsite: 'brassspace.com', // Brass Space Interior Solution website

    // Export settings
    includeLogo: false,
    logoUrl: '',
    includeProjectDetails: true,

    // Actions
    setProjectName: (name) => set({ projectName: name }),
    setClientName: (name) => set({ clientName: name }),

    toggleRoom: (roomId) => set((state) => ({
        selectedRooms: state.selectedRooms.includes(roomId)
            ? state.selectedRooms.filter(id => id !== roomId)
            : [...state.selectedRooms, roomId]
    })),

    selectAllRooms: () => set({
        selectedRooms: ROOM_TYPES.map(room => room.id)
    }),

    clearRooms: () => set({ selectedRooms: [] }),

    setDesignStyle: (style) => set({ designStyle: style }),
    setColorPreference: (pref) => set({ colorPreference: pref }),
    setBudgetRange: (range) => set({ budgetRange: range }),

    setGenerating: (isGenerating) => set({ isGenerating }),
    setGenerationProgress: (progress) => set({ generationProgress: progress }),

    setGeneratedPages: (pages) => set({ generatedPages: pages }),

    updatePageImages: (roomId, newImages) => set((state) => ({
        generatedPages: state.generatedPages.map(page =>
            page.roomId === roomId
                ? { ...page, ...newImages }
                : page
        )
    })),

    regeneratePage: async (roomId) => {
        const state = get();
        const page = state.generatedPages.find(p => p.roomId === roomId);
        if (!page) return;

        // Import and use the image selection engine
        const { selectImagesForRoom } = await import('../utils/imageSelectionEngine');
        const { extractColorsFromImages } = await import('../utils/colorPaletteExtractor');

        const room = ROOM_TYPES.find(r => r.id === roomId);
        const usedImages = state.generatedPages
            .filter(p => p.roomId !== roomId)
            .flatMap(p => [p.heroImage, ...p.supportingImages])
            .map(img => img?.url)
            .filter(Boolean);

        const images = await selectImagesForRoom(
            room.category,
            state.designStyle,
            state.colorPreference,
            usedImages
        );

        const allImages = [images.hero, ...images.supporting].filter(Boolean);
        const colorPalette = await extractColorsFromImages(allImages.map(img => img.url));

        set((state) => ({
            generatedPages: state.generatedPages.map(page =>
                page.roomId === roomId
                    ? {
                        ...page,
                        heroImage: images.hero,
                        supportingImages: images.supporting,
                        colorPalette
                    }
                    : page
            )
        }));
    },

    setIncludeLogo: (include) => set({ includeLogo: include }),
    setLogoUrl: (url) => set({ logoUrl: url }),
    setIncludeProjectDetails: (include) => set({ includeProjectDetails: include }),

    // Reset store
    reset: () => set({
        projectName: '',
        clientName: '',
        selectedRooms: [],
        designStyle: 'modern',
        colorPreference: 'neutral',
        budgetRange: '',
        generatedPages: [],
        isGenerating: false,
        generationProgress: 0,
    }),

    // Update text in proposal data
    updateProposalText: (path, value) => set((state) => {
        if (!state.proposalData) return state;
        
        const updateNestedProperty = (obj, pathArray, newValue) => {
            const newObj = { ...obj };
            let current = newObj;
            
            for (let i = 0; i < pathArray.length - 1; i++) {
                const key = pathArray[i];
                if (current[key] && typeof current[key] === 'object') {
                    current[key] = { ...current[key] };
                    current = current[key];
                } else {
                    return obj; // Path doesn't exist, return original
                }
            }
            
            const lastKey = pathArray[pathArray.length - 1];
            current[lastKey] = newValue;
            return newObj;
        };
        
        const pathArray = path.split('.');
        const updatedProposalData = updateNestedProperty(state.proposalData, pathArray, value);
        
        return { proposalData: updatedProposalData };
    }),

    // Generate complete proposal with all pages
    generateMoodBoards: async () => {
        const state = get();
        const { selectedRooms, designStyle, colorPreference, projectName, clientName, budgetRange } = state;

        if (selectedRooms.length === 0) return;

        set({ isGenerating: true, generationProgress: 0, generatedPages: [], proposalData: null });

        try {
            const { selectImagesForRoom, loadImageManifest } = await import('../utils/imageSelectionEngine');
            const { extractColorsFromImages } = await import('../utils/colorPaletteExtractor');
            const { generateProposalData } = await import('../utils/proposalGenerator');

            // Load image manifest first
            await loadImageManifest();

            const pages = [];
            const usedImages = new Set();

            // Generate mood board pages for each room
            for (let i = 0; i < selectedRooms.length; i++) {
                const roomId = selectedRooms[i];
                const room = ROOM_TYPES.find(r => r.id === roomId);

                if (!room) continue;

                // Update progress (mood boards are 60% of total work)
                set({ generationProgress: Math.round(((i + 0.5) / selectedRooms.length) * 60) });

                // Select images for this room
                const images = await selectImagesForRoom(
                    room.category,
                    designStyle,
                    colorPreference,
                    Array.from(usedImages)
                );

                // Track used images
                if (images.hero) usedImages.add(images.hero.url);
                images.supporting.forEach(img => usedImages.add(img.url));

                // Extract color palette
                const allImages = [images.hero, ...images.supporting].filter(Boolean);
                const colorPalette = await extractColorsFromImages(
                    allImages.map(img => img.url)
                );

                pages.push({
                    id: nanoid(),
                    roomId: room.id,
                    roomLabel: room.label,
                    roomIcon: room.icon,
                    heroImage: images.hero,
                    supportingImages: images.supporting,
                    colorPalette,
                });

                // Update progress
                set({ generationProgress: Math.round(((i + 1) / selectedRooms.length) * 60) });
            }

            // Generate complete proposal data (remaining 40% of work)
            set({ generationProgress: 70 });
            const proposalData = await generateProposalData({
                projectName,
                clientName,
                selectedRooms,
                designStyle,
                colorPreference,
                budgetRange,
                moodBoardPages: pages,
                companyInfo: {
                    name: state.companyName,
                    tagline: state.companyTagline,
                    address: state.companyAddress,
                    phone: state.companyPhone,
                    email: state.companyEmail,
                    website: state.companyWebsite,
                }
            });

            set({ generationProgress: 100 });

            set({
                generatedPages: pages,
                proposalData,
                isGenerating: false,
                generationProgress: 100
            });

            return { pages, proposalData };
        } catch (error) {
            console.error('Generation failed:', error);
            set({ isGenerating: false, generationProgress: 0 });
            throw error;
        }
    },
}));

export default useAutoGeneratorStore;
