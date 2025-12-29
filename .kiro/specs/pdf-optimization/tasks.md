# Implementation Plan: PDF Optimization

## Overview

This implementation plan converts the PDF optimization design into discrete coding tasks that will reduce PDF file sizes from 100MB+ to under 10MB while maintaining professional quality. Tasks focus on image compression, canvas capture optimization, and implementing the missing categorizeElements function.

## Tasks

- [x] 1. Set up optimization constants and configuration
  - Create optimization settings constants with reduced DPI and scale values
  - Define compression quality thresholds and file size limits
  - Set up content type detection patterns for format selection
  - _Requirements: 1.1, 3.1, 3.2, 3.3_

- [ ]* 1.1 Write property test for optimization settings
  - **Property 8: DPI limit enforcement for standard quality**
  - **Property 9: DPI limit enforcement for high quality**
  - **Property 10: Scale factor consistency**
  - **Validates: Requirements 3.1, 3.2, 3.3**

- [x] 2. Implement Quality Controller component
  - [x] 2.1 Create determineOptimalSettings function
    - Analyze element count and estimated file size
    - Return optimized DPI, scale, and quality settings
    - Implement automatic quality reduction for large files
    - _Requirements: 4.1, 4.2_

  - [ ]* 2.2 Write property test for quality controller
    - **Property 12: Automatic quality reduction**
    - **Property 13: Progressive compression activation**
    - **Validates: Requirements 4.1, 4.2**

  - [x] 2.3 Implement content-based format selection
    - Detect text/line art vs photographic content
    - Select PNG for text content, JPEG for photos
    - _Requirements: 4.3, 4.4_

  - [ ]* 2.4 Write property test for format selection
    - **Property 14: PNG format selection for text content**
    - **Property 15: JPEG format selection for photos**
    - **Validates: Requirements 4.3, 4.4**

- [x] 3. Implement Image Compressor component
  - [x] 3.1 Create compressImage function
    - Resize images larger than 1920x1080 proportionally
    - Compress to JPEG with 85% quality
    - Use progressive JPEG encoding
    - _Requirements: 1.1, 1.2, 1.4_

  - [ ]* 3.2 Write property test for image compression
    - **Property 1: Image compression consistency**
    - **Property 2: Image resizing proportionality**
    - **Property 4: Progressive JPEG encoding**
    - **Validates: Requirements 1.1, 1.2, 1.4**

- [x] 4. Implement missing categorizeElements function
  - [x] 4.1 Create element categorization logic
    - Categorize by room type from board data
    - Implement intelligent content detection fallback
    - Handle graceful fallback to simple pagination
    - _Requirements: 2.1, 2.2, 2.3_

  - [ ]* 4.2 Write property test for categorization
    - **Property 5: Element categorization accuracy**
    - **Property 6: Content detection fallback**
    - **Property 7: Graceful categorization fallback**
    - **Validates: Requirements 2.1, 2.2, 2.3**

  - [x] 4.3 Add error handling for invalid element data
    - Handle empty or corrupted element arrays
    - Provide meaningful fallbacks for missing data
    - _Requirements: 2.4_

- [x] 5. Optimize Canvas Capturer settings
  - [x] 5.1 Update html2canvas configuration
    - Reduce scale factor from 4 to 2
    - Set maximum DPI to 150 for standard, 200 for high quality
    - Optimize capture bounds calculation
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ]* 5.2 Write property test for canvas capture
    - **Property 11: Bounds optimization effectiveness**
    - **Validates: Requirements 3.4**

- [x] 6. Implement File Size Monitor component
  - [x] 6.1 Add file size estimation
    - Calculate estimated size before export
    - Display estimation to user during export
    - _Requirements: 5.1_

  - [x] 6.2 Add file size warnings and options
    - Warn when file size exceeds 5MB
    - Offer quality adjustment options
    - Display actual file size after export
    - Provide re-export options for oversized files
    - _Requirements: 5.2, 5.3, 5.4_

  - [ ]* 6.3 Write property test for file size monitoring
    - **Property 16: File size estimation display**
    - **Property 17: Large file size warning**
    - **Property 18: Actual file size reporting**
    - **Property 19: Re-export options for large files**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**

- [x] 7. Update PDF export functions
  - [x] 7.1 Modify exportAsPDF function
    - Integrate Quality Controller for optimal settings
    - Use Image Compressor for all images
    - Apply file size constraints
    - _Requirements: 1.3_

  - [x] 7.2 Fix exportMultiPagePDF function
    - Replace missing categorizeElements calls
    - Apply optimization settings consistently
    - _Requirements: 2.1, 2.2, 2.3_

  - [ ]* 7.3 Write property test for file size constraints
    - **Property 3: File size constraint enforcement**
    - **Validates: Requirements 1.3**

- [ ] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Integration and testing
  - [ ] 9.1 Test with various mood board configurations
    - Test with different numbers of images
    - Test with different image types and sizes
    - Verify file size reductions achieved
    - _Requirements: All_

  - [ ]* 9.2 Write integration tests
    - Test end-to-end PDF generation with optimization
    - Test multi-page export with categorization
    - Test error handling scenarios

- [ ] 10. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- Focus on reducing file sizes while maintaining visual quality