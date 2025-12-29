# Requirements Document

## Introduction

The current PDF export functionality generates files over 100MB even for simple mood boards due to inefficient image processing and compression settings. This feature will optimize PDF generation to produce professional-quality files under 10MB while maintaining visual quality.

## Glossary

- **PDF_Generator**: The system component responsible for creating PDF files
- **Image_Compressor**: The component that optimizes images before PDF inclusion
- **Canvas_Capturer**: The component that captures HTML canvas elements as images
- **Quality_Controller**: The component that manages compression vs quality trade-offs

## Requirements

### Requirement 1: Optimize Image Compression

**User Story:** As a user, I want PDF files to be reasonably sized, so that I can easily share them via email and store them efficiently.

#### Acceptance Criteria

1. WHEN generating a PDF, THE PDF_Generator SHALL compress images to JPEG format with 85% quality
2. WHEN the original image is larger than 1920x1080, THE Image_Compressor SHALL resize it proportionally
3. WHEN multiple images are included, THE PDF_Generator SHALL ensure total file size remains under 10MB
4. THE PDF_Generator SHALL use progressive JPEG encoding for better compression

### Requirement 2: Fix Missing categorizeElements Function

**User Story:** As a user, I want multi-page PDF exports to work without errors, so that I can organize my mood boards by categories.

#### Acceptance Criteria

1. WHEN exporting multi-page PDFs, THE PDF_Generator SHALL categorize elements by room type or content
2. WHEN room type is not available, THE PDF_Generator SHALL use intelligent content detection
3. WHEN categorization fails, THE PDF_Generator SHALL fall back to simple pagination
4. THE PDF_Generator SHALL handle empty or invalid element data gracefully

### Requirement 3: Reduce Canvas Capture Resolution

**User Story:** As a user, I want PDF generation to be faster and produce smaller files, so that the export process is efficient.

#### Acceptance Criteria

1. WHEN capturing canvas elements, THE Canvas_Capturer SHALL use maximum 150 DPI for standard quality
2. WHEN high quality is requested, THE Canvas_Capturer SHALL use maximum 200 DPI instead of 300 DPI
3. WHEN scaling canvas captures, THE Canvas_Capturer SHALL use scale factor of 2 instead of 4
4. THE Canvas_Capturer SHALL optimize capture bounds to exclude empty space

### Requirement 4: Implement Smart Quality Control

**User Story:** As a user, I want the system to automatically balance file size and quality, so that I get the best results without manual configuration.

#### Acceptance Criteria

1. WHEN the estimated file size exceeds 8MB, THE Quality_Controller SHALL automatically reduce image quality
2. WHEN there are more than 10 images, THE Quality_Controller SHALL use progressive compression
3. WHEN images contain mostly text or line art, THE Quality_Controller SHALL use PNG compression
4. WHEN images are photographic, THE Quality_Controller SHALL use JPEG compression

### Requirement 5: Add File Size Monitoring

**User Story:** As a user, I want to see the estimated file size during export, so that I can make informed decisions about quality settings.

#### Acceptance Criteria

1. WHEN starting PDF export, THE PDF_Generator SHALL display estimated file size
2. WHEN file size exceeds 5MB, THE PDF_Generator SHALL warn the user and offer quality options
3. WHEN export completes, THE PDF_Generator SHALL display actual file size
4. THE PDF_Generator SHALL provide options to re-export with different quality settings if size is too large