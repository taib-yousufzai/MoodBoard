import React from 'react';

const VisualGalleryPage = ({ proposalData }) => {
    // Collect all images from mood boards
    const allImages = proposalData.moodBoardPages.flatMap(page => [
        page.heroImage,
        ...page.supportingImages
    ]).filter(Boolean);

    // Select a diverse set of images for the gallery
    const galleryImages = allImages.slice(0, 12);

    return (
        <div className="w-full h-full bg-white p-12 relative flex flex-col">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">🖼️</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Mood Board
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-4 grid-rows-4 gap-3 flex-1 min-h-0 mb-4">
                {/* Large Feature Image */}
                {galleryImages[0] && (
                    <div className="col-span-2 row-span-3 relative group">
                        <img
                            src={galleryImages[0].url}
                            alt="Feature inspiration"
                            className="w-full h-full object-cover rounded-2xl shadow-lg group-hover:shadow-xl transition-shadow"
                            crossOrigin="anonymous"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                )}

                {/* Medium Images */}
                {galleryImages.slice(1, 5).map((image, idx) => (
                    <div key={idx} className="col-span-1 row-span-2 relative group">
                        <img
                            src={image.url}
                            alt={`Inspiration ${idx + 2}`}
                            className="w-full h-full object-cover rounded-xl shadow-md group-hover:shadow-lg transition-shadow"
                            crossOrigin="anonymous"
                        />
                    </div>
                ))}

                {/* Small Images Row 1 */}
                {galleryImages.slice(5, 9).map((image, idx) => (
                    <div key={idx} className="col-span-1 row-span-1 relative group">
                        <img
                            src={image.url}
                            alt={`Inspiration ${idx + 6}`}
                            className="w-full h-full object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
                            crossOrigin="anonymous"
                        />
                    </div>
                ))}

                {/* Vertical Feature */}
                {galleryImages[9] && (
                    <div className="col-span-2 row-span-3 relative group">
                        <img
                            src={galleryImages[9].url}
                            alt="Vertical feature"
                            className="w-full h-full object-cover rounded-2xl shadow-lg group-hover:shadow-xl transition-shadow"
                            crossOrigin="anonymous"
                        />
                    </div>
                )}

                {/* Small Images Row 2 */}
                {galleryImages.slice(10, 12).map((image, idx) => (
                    <div key={idx} className="col-span-1 row-span-1 relative group">
                        <img
                            src={image.url}
                            alt={`Inspiration ${idx + 11}`}
                            className="w-full h-full object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
                            crossOrigin="anonymous"
                        />
                    </div>
                ))}
            </div>

            {/* Bottom Description */}
            <div className="flex-shrink-0">
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 mx-2">
                    <h3 className="font-semibold text-gray-800 mb-2">Mood Board Collection</h3>
                    <p className="text-gray-600 leading-relaxed text-sm">
                        This carefully curated mood board captures the essence and atmosphere of your 
                        {' '}<span className="font-medium capitalize">{proposalData.designStyle}</span> design vision. 
                        Each element has been selected to convey the mood, style, and aesthetic direction that will guide 
                        your space transformation.
                    </p>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

export default VisualGalleryPage;