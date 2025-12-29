import { nanoid } from 'nanoid';

// Budget ranges with detailed breakdowns
const BUDGET_RANGES = {
    'Basic': {
        range: '₹5L - ₹12L',
        description: 'Essential design with quality materials',
        breakdown: {
            'Design & Planning': '15%',
            'Materials & Furnishing': '60%',
            'Labor & Installation': '20%',
            'Project Management': '5%'
        },
        features: [
            'Complete space planning',
            'Basic material selection',
            'Standard furniture & fixtures',
            'Essential lighting design',
            'Project coordination'
        ]
    },
    'Standard': {
        range: '₹12L - ₹25L',
        description: 'Balanced design with premium touches',
        breakdown: {
            'Design & Planning': '18%',
            'Materials & Furnishing': '55%',
            'Labor & Installation': '22%',
            'Project Management': '5%'
        },
        features: [
            'Detailed space planning',
            'Premium material selection',
            'Custom furniture elements',
            'Advanced lighting design',
            'Smart home integration',
            'Dedicated project manager'
        ]
    },
    'Premium': {
        range: '₹25L - ₹50L',
        description: 'Luxury design with high-end materials',
        breakdown: {
            'Design & Planning': '20%',
            'Materials & Furnishing': '50%',
            'Labor & Installation': '25%',
            'Project Management': '5%'
        },
        features: [
            'Comprehensive design development',
            'Luxury material selection',
            'Fully custom furniture',
            'Designer lighting solutions',
            'Complete smart home setup',
            'White-glove project management',
            'Post-completion support'
        ]
    },
    'Luxury': {
        range: '₹50L+',
        description: 'Ultra-luxury with bespoke everything',
        breakdown: {
            'Design & Planning': '25%',
            'Materials & Furnishing': '45%',
            'Labor & Installation': '25%',
            'Project Management': '5%'
        },
        features: [
            'Bespoke design development',
            'Imported luxury materials',
            'Completely custom furniture',
            'Architectural lighting design',
            'Premium smart home automation',
            'Concierge-level project management',
            'Lifetime maintenance support',
            'International design consultation'
        ]
    }
};

// Timeline templates based on room count and budget
const generateTimeline = (roomCount, budgetRange) => {
    const baseWeeks = Math.max(8, roomCount * 2);
    const multiplier = budgetRange === 'Luxury' ? 1.5 : budgetRange === 'Premium' ? 1.3 : budgetRange === 'Standard' ? 1.1 : 1;
    const totalWeeks = Math.ceil(baseWeeks * multiplier);

    // Calculate phase durations to ensure they sum to totalWeeks
    const phase1Weeks = Math.ceil(totalWeeks * 0.25); // Design Development
    const phase2Weeks = Math.ceil(totalWeeks * 0.2);  // Procurement & Planning
    const phase3Weeks = Math.ceil(totalWeeks * 0.3);  // Execution Phase 1
    const phase4Weeks = Math.ceil(totalWeeks * 0.2);  // Execution Phase 2
    
    // Calculate remaining weeks for the last phase to ensure total matches
    const usedWeeks = phase1Weeks + phase2Weeks + phase3Weeks + phase4Weeks;
    const phase5Weeks = Math.max(1, totalWeeks - usedWeeks); // Completion & Handover

    return {
        totalWeeks,
        phases: [
            {
                phase: 'Design Development',
                duration: `${phase1Weeks} weeks`,
                tasks: [
                    'Site survey & measurements',
                    'Concept development',
                    'Material selection',
                    'Final design approval'
                ]
            },
            {
                phase: 'Procurement & Planning',
                duration: `${phase2Weeks} weeks`,
                tasks: [
                    'Material procurement',
                    'Furniture ordering',
                    'Contractor coordination',
                    'Permit acquisition'
                ]
            },
            {
                phase: 'Execution Phase 1',
                duration: `${phase3Weeks} weeks`,
                tasks: [
                    'Structural modifications',
                    'Electrical & plumbing',
                    'Flooring installation',
                    'Wall treatments'
                ]
            },
            {
                phase: 'Execution Phase 2',
                duration: `${phase4Weeks} weeks`,
                tasks: [
                    'Furniture installation',
                    'Lighting setup',
                    'Accessories placement',
                    'Final touches'
                ]
            },
            {
                phase: 'Completion & Handover',
                duration: `${phase5Weeks} weeks`,
                tasks: [
                    'Quality inspection',
                    'Client walkthrough',
                    'Documentation handover',
                    'Maintenance guidelines'
                ]
            }
        ]
    };
};

// Material selection based on design style and budget
const generateMaterialSelections = (designStyle, budgetRange, rooms) => {
    const materials = {
        'modern': {
            flooring: ['Engineered Wood', 'Polished Concrete', 'Large Format Tiles'],
            walls: ['Textured Paint', 'Stone Cladding', 'Glass Panels'],
            furniture: ['Minimalist Wood', 'Metal Accents', 'Leather Upholstery'],
            lighting: ['LED Strips', 'Pendant Lights', 'Track Lighting']
        },
        'luxury': {
            flooring: ['Marble', 'Hardwood Parquet', 'Designer Tiles'],
            walls: ['Venetian Plaster', 'Natural Stone', 'Fabric Panels'],
            furniture: ['Solid Wood', 'Brass Details', 'Velvet Upholstery'],
            lighting: ['Crystal Chandeliers', 'Designer Fixtures', 'Accent Lighting']
        },
        'minimal': {
            flooring: ['Light Oak', 'Polished Concrete', 'Neutral Tiles'],
            walls: ['White Paint', 'Natural Wood', 'Clean Lines'],
            furniture: ['Scandinavian Wood', 'Simple Forms', 'Natural Fabrics'],
            lighting: ['Simple Pendants', 'Recessed Lights', 'Natural Light']
        },
        'contemporary': {
            flooring: ['Hybrid Flooring', 'Ceramic Tiles', 'Area Rugs'],
            walls: ['Feature Walls', 'Mixed Textures', 'Art Displays'],
            furniture: ['Mixed Materials', 'Comfortable Seating', 'Functional Storage'],
            lighting: ['Statement Pieces', 'Layered Lighting', 'Smart Controls']
        },
        'classic': {
            flooring: ['Traditional Hardwood', 'Persian Rugs', 'Natural Stone'],
            walls: ['Wainscoting', 'Wallpaper', 'Crown Molding'],
            furniture: ['Traditional Wood', 'Upholstered Pieces', 'Antique Accents'],
            lighting: ['Traditional Fixtures', 'Table Lamps', 'Warm Lighting']
        }
    };

    return materials[designStyle] || materials['modern'];
};

export const generateProposalData = async ({
    projectName,
    clientName,
    selectedRooms,
    designStyle,
    colorPreference,
    budgetRange,
    moodBoardPages,
    companyInfo
}) => {
    // Import ROOM_TYPES synchronously
    const { ROOM_TYPES } = await import('../store/autoGeneratorStore');
    const roomLabels = selectedRooms.map(roomId => {
        const room = ROOM_TYPES.find(r => r.id === roomId);
        return room?.label || roomId;
    });

    const budget = BUDGET_RANGES[budgetRange] || BUDGET_RANGES['Standard'];
    const timeline = generateTimeline(selectedRooms.length, budgetRange);
    const materials = generateMaterialSelections(designStyle, budgetRange, selectedRooms);

    // Extract overall color palette from all mood boards
    const overallColorPalette = [...new Set(
        moodBoardPages.flatMap(page => page.colorPalette)
    )].slice(0, 8);

    return {
        id: nanoid(),
        createdAt: new Date().toISOString(),
        
        // Project Info
        projectName: projectName || 'Interior Design Project',
        clientName: clientName || 'Valued Client',
        
        // Company Info
        companyInfo,
        
        // Design Details
        designStyle,
        colorPreference,
        budgetRange,
        selectedRooms: roomLabels,
        overallColorPalette,
        
        // Generated Content
        moodBoardPages,
        
        // Proposal Pages Data
        pages: {
            cover: {
                title: projectName || 'Interior Design Proposal',
                subtitle: `A comprehensive design solution for ${clientName || 'your space'}`,
                date: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })
            },
            
            tableOfContents: {
                sections: [
                    { title: 'About Our Company', page: 3 },
                    { title: 'Project Overview', page: 4 },
                    { title: 'Design Concept & Vision', page: 5 },
                    { title: 'Mood Board Collection', page: 6, subsections: moodBoardPages.map((page, idx) => ({
                        title: page.roomLabel,
                        page: 6 + idx
                    })) },
                    { title: 'Visual Inspiration Gallery', page: 6 + moodBoardPages.length },
                    { title: 'Material Selections', page: 7 + moodBoardPages.length },
                    { title: 'Budget Breakdown', page: 8 + moodBoardPages.length },
                    { title: 'Project Timeline', page: 9 + moodBoardPages.length },
                    { title: 'Next Steps & Contact', page: 10 + moodBoardPages.length }
                ]
            },
            
            aboutCompany: {
                mission: "We transform ordinary spaces into extraordinary experiences through innovative design, meticulous attention to detail, and a deep understanding of our clients' unique lifestyles.",
                services: [
                    'Complete Interior Design',
                    'Space Planning & Layout',
                    'Custom Furniture Design',
                    'Lighting Design',
                    'Material Selection',
                    'Project Management',
                    'Smart Home Integration'
                ],
                achievements: [
                    '500+ Successful Projects',
                    '15+ Years of Experience',
                    '98% Client Satisfaction',
                    'Award-Winning Designs'
                ]
            },
            
            projectOverview: {
                scope: `Complete interior design transformation for ${selectedRooms.length} spaces including ${roomLabels.join(', ')}.`,
                style: designStyle.charAt(0).toUpperCase() + designStyle.slice(1),
                approach: `Our ${designStyle} approach will create a cohesive design language throughout your space, emphasizing ${
                    designStyle === 'modern' ? 'clean lines and functional beauty' :
                    designStyle === 'luxury' ? 'opulent materials and sophisticated details' :
                    designStyle === 'minimal' ? 'simplicity and purposeful design' :
                    designStyle === 'contemporary' ? 'current trends with timeless appeal' :
                    'classic elegance with enduring charm'
                }.`,
                goals: [
                    'Create a cohesive design narrative',
                    'Maximize functionality and comfort',
                    'Reflect your personal style',
                    'Enhance property value',
                    'Ensure timeless appeal'
                ]
            },
            
            designConcept: {
                vision: `This ${designStyle} design concept embraces ${
                    colorPreference === 'warm' ? 'warm, inviting tones that create a cozy and welcoming atmosphere' :
                    colorPreference === 'cool' ? 'cool, calming hues that promote tranquility and sophistication' :
                    'neutral palettes that provide versatility and timeless elegance'
                }. Each space will flow seamlessly into the next, creating a harmonious living environment.`,
                principles: [
                    'Functional Beauty',
                    'Sustainable Materials',
                    'Personalized Comfort',
                    'Timeless Design',
                    'Quality Craftsmanship'
                ],
                colorStory: `The selected color palette draws inspiration from ${
                    colorPreference === 'warm' ? 'natural earth tones, creating warmth and intimacy' :
                    colorPreference === 'cool' ? 'serene landscapes, promoting calm and focus' :
                    'architectural elements, ensuring versatility and sophistication'
                }.`
            },
            
            materialSelections: materials,
            
            budgetBreakdown: budget,
            
            timeline: timeline,
            
            nextSteps: {
                immediate: [
                    'Review and approve this proposal',
                    'Sign design agreement',
                    'Schedule site visit',
                    'Finalize project timeline'
                ],
                process: [
                    'Detailed measurements and planning',
                    'Material samples and selections',
                    'Final design development',
                    'Project execution begins'
                ],
                contact: {
                    message: "We're excited to bring your vision to life. Let's schedule a consultation to discuss your project in detail.",
                    callToAction: "Ready to transform your space?"
                }
            }
        }
    };
};