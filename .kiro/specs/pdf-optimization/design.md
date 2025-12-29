# Design Document

## Overview

This design optimizes the PDF export functionality to reduce file sizes from 100MB+ to under 10MB while maintaining professional quality. The solution focuses on intelligent image compression, proper canvas capture settings, and implementing the missing categorizeElements function.

## Architecture

The PDF optimization system consists of four main components:

```mermaid
graph TD
    A[PDF Export Request] --> B[Quality Controller]
    B --> C[Canvas Capturer]
    B --> D[Image Compressor]
    C --> E[Element Categorizer]
    D --> E
    E --> F[PDF Generator]
    F --> G[File Size Monitor]
    G --> H[Optimized PDF Output]
```

## Components and Interfaces

### Quality Controller
- **Purpose**: Manages compression vs quality trade-offs
- **Interface**: `determineOptimalSettings(elementCount, estimatedSize)`
- **Returns**: `{ dpi: number, scale: number, jpegQuality: number, format: string }`

### Canvas Capturer  
- **Purpose**: Captures HTML elements with optimized settings
- **Interface**: `captureElement(element, settings)`
- **Settings**: `{ dpi: 150|200, scale: 2, format: 'jpeg'|'png' }`

### Image Compressor
- **Purpose**: Compresses and resizes images before PDF inclusion
- **Interface**: `compressImage(imageData, targetSize, quality)`
- **Returns**: Compressed image data with metadata

### Element Categorizer
- **Purpose**: Groups elements by room type or content for multi-page exports
- **Interface**: `categorizeElements(elementData, boardData)`
- **Returns**: `{ [categoryName]: elementData[] }`

## Data Models

### OptimizationSettings
```javascript
{
  dpi: 150 | 200,           // Reduced from 300
  scale: 2,                 // Reduced from 4  
  jpegQuality: 0.85,        // 85% quality
  maxImageSize: 1920,       // Max width/height in pixels
  targetFileSize: 8,        // Target size in MB
  format: 'jpeg' | 'png'    // Based on content type
}
```

### ElementData
```javascript
{
  element: HTMLElement,
  url: string,
  name: string,
  position: { x: number, y: number },
  size: { width: number, height: number },
  contentType: 'photo' | 'text' | 'mixed'
}
```

### CategoryResult
```javascript
{
  [categoryName: string]: {
    elements: ElementData[],
    estimatedSize: number,
    recommendedSettings: OptimizationSettings
  }
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Converting EARS to Properties

Based on the prework analysis, I'll convert the testable acceptance criteria into correctness properties:

Property 1: Image compression consistency
*For any* PDF generation operation, all included images should be compressed to JPEG format with exactly 85% quality
**Validates: Requirements 1.1**

Property 2: Image resizing proportionality  
*For any* image larger than 1920x1080 pixels, the Image_Compressor should resize it while maintaining the original aspect ratio
**Validates: Requirements 1.2**

Property 3: File size constraint enforcement
*For any* PDF export with multiple images, the final file size should not exceed 10MB
**Validates: Requirements 1.3**

Property 4: Progressive JPEG encoding
*For any* generated PDF, all JPEG images should use progressive encoding as verified by JPEG header analysis
**Validates: Requirements 1.4**

Property 5: Element categorization accuracy
*For any* multi-page PDF export with available room type data, elements should be correctly grouped by room type or content category
**Validates: Requirements 2.1**

Property 6: Content detection fallback
*For any* element set without room type information, the intelligent content detection should successfully categorize elements based on image content
**Validates: Requirements 2.2**

Property 7: Graceful categorization fallback
*For any* categorization operation that fails, the system should fall back to simple pagination without errors
**Validates: Requirements 2.3**

Property 8: DPI limit enforcement for standard quality
*For any* standard quality canvas capture, the DPI should not exceed 150
**Validates: Requirements 3.1**

Property 9: DPI limit enforcement for high quality
*For any* high quality canvas capture, the DPI should not exceed 200
**Validates: Requirements 3.2**

Property 10: Scale factor consistency
*For any* canvas capture operation, the scale factor should be exactly 2
**Validates: Requirements 3.3**

Property 11: Bounds optimization effectiveness
*For any* canvas with empty space, the capture bounds should exclude empty areas and only include content regions
**Validates: Requirements 3.4**

Property 12: Automatic quality reduction
*For any* PDF export where estimated file size exceeds 8MB, the Quality_Controller should automatically reduce image quality settings
**Validates: Requirements 4.1**

Property 13: Progressive compression activation
*For any* PDF export containing more than 10 images, progressive compression should be used
**Validates: Requirements 4.2**

Property 14: PNG format selection for text content
*For any* image containing mostly text or line art, PNG compression should be selected over JPEG
**Validates: Requirements 4.3**

Property 15: JPEG format selection for photos
*For any* photographic image content, JPEG compression should be selected over PNG
**Validates: Requirements 4.4**

Property 16: File size estimation display
*For any* PDF export initiation, an estimated file size should be displayed to the user
**Validates: Requirements 5.1**

Property 17: Large file size warning
*For any* PDF export where file size exceeds 5MB, a warning should be displayed with quality options
**Validates: Requirements 5.2**

Property 18: Actual file size reporting
*For any* completed PDF export, the actual file size should be displayed to the user
**Validates: Requirements 5.3**

Property 19: Re-export options for large files
*For any* PDF export resulting in a file larger than the target size, re-export options with different quality settings should be offered
**Validates: Requirements 5.4**

## Error Handling

The system handles errors through a layered approach:

1. **Input Validation**: Validate element data and board configuration before processing
2. **Graceful Degradation**: Fall back to simpler approaches when advanced features fail
3. **User Feedback**: Provide clear error messages and recovery options
4. **Resource Management**: Clean up temporary resources even when operations fail

Error scenarios include:
- Missing or corrupted image data
- Canvas capture failures
- Memory limitations during processing
- Network timeouts for remote images

## Testing Strategy

The testing approach combines unit tests for specific functionality with property-based tests for universal behaviors:

**Unit Tests**:
- Test specific compression ratios and formats
- Test categorization with known room types
- Test UI feedback with mock file sizes
- Test error handling with invalid inputs

**Property-Based Tests**:
- Test file size constraints across random image sets (minimum 100 iterations)
- Test compression consistency across various image types (minimum 100 iterations)  
- Test categorization accuracy with generated element data (minimum 100 iterations)
- Test DPI and scale factor enforcement across random capture scenarios (minimum 100 iterations)

Each property test will be tagged with: **Feature: pdf-optimization, Property {number}: {property_text}**

The testing framework will use a JavaScript property-based testing library such as fast-check for comprehensive input coverage.