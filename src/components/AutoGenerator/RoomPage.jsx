import React from 'react';
import { ROOM_LAYOUT, LAYOUT_DIMENSIONS } from '../../utils/roomLayoutTemplates';

const RoomPage = ({ page, forExport = false }) => {
    const { roomLabel, roomIcon, heroImage, supportingImages, colorPalette } = page;
    const layout = ROOM_LAYOUT;

    const containerStyle = {
        width: layout.page.width,
        height: layout.page.height,
        backgroundColor: layout.page.background,
        position: 'relative',
        fontFamily: "'Playfair Display', Georgia, serif",
        overflow: 'hidden',
    };

    const imageStyle = (slot) => ({
        position: 'absolute',
        left: slot.x,
        top: slot.y,
        width: slot.width,
        height: slot.height,
        borderRadius: slot.borderRadius,
        objectFit: slot.objectFit,
        backgroundColor: '#E0E0E0',
    });

    return (
        <div
            className="room-page"
            style={containerStyle}
            data-room-id={page.roomId}
        >
            {/* Header / Room Title */}
            <div
                style={{
                    position: 'absolute',
                    left: layout.header.x,
                    top: layout.header.y,
                    width: layout.header.width,
                    height: layout.header.height,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <h1
                    style={{
                        fontSize: layout.header.titleStyle.fontSize,
                        fontFamily: layout.header.titleStyle.fontFamily,
                        fontWeight: layout.header.titleStyle.fontWeight,
                        color: layout.header.titleStyle.color,
                        textAlign: layout.header.titleStyle.textAlign,
                        letterSpacing: layout.header.titleStyle.letterSpacing,
                        textTransform: layout.header.titleStyle.textTransform,
                        margin: 0,
                    }}
                >
                    {roomIcon} {roomLabel}
                </h1>
            </div>

            {/* Hero Image */}
            {heroImage && (
                <img
                    src={heroImage.url}
                    alt={`${roomLabel} - Hero`}
                    style={imageStyle(layout.images.hero)}
                    crossOrigin="anonymous"
                />
            )}

            {/* Supporting Images */}
            {supportingImages[0] && (
                <img
                    src={supportingImages[0].url}
                    alt={`${roomLabel} - Support 1`}
                    style={imageStyle(layout.images.support1)}
                    crossOrigin="anonymous"
                />
            )}

            {supportingImages[1] && (
                <img
                    src={supportingImages[1].url}
                    alt={`${roomLabel} - Support 2`}
                    style={imageStyle(layout.images.support2)}
                    crossOrigin="anonymous"
                />
            )}

            {supportingImages[2] && (
                <img
                    src={supportingImages[2].url}
                    alt={`${roomLabel} - Support 3`}
                    style={imageStyle(layout.images.support3)}
                    crossOrigin="anonymous"
                />
            )}

            {/* Color Palette */}
            <div
                style={{
                    position: 'absolute',
                    left: layout.palette.x,
                    top: layout.palette.y,
                    width: layout.palette.width,
                    height: layout.palette.height,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: layout.palette.gap,
                }}
            >
                <span
                    style={{
                        fontSize: 12,
                        color: '#666',
                        fontFamily: "'Inter', sans-serif",
                        marginRight: 8,
                    }}
                >
                    Color Palette
                </span>
                {colorPalette.map((color, idx) => (
                    <div key={idx} style={{ textAlign: 'center' }}>
                        <div
                            style={{
                                width: layout.palette.swatchSize,
                                height: layout.palette.swatchSize,
                                backgroundColor: color,
                                borderRadius: layout.palette.borderRadius,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '2px solid white',
                            }}
                        />
                        <span
                            style={{
                                fontSize: 9,
                                color: '#888',
                                fontFamily: "'Inter', monospace",
                                marginTop: 4,
                                display: 'block',
                            }}
                        >
                            {color}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RoomPage;
