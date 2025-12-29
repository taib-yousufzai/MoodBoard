# Full Interior Mood Board & Project Proposal Generator

A comprehensive web application that automatically generates multi-page, designer-quality PDF proposals for interior design projects. The app creates complete professional presentations including mood boards, concepts, materials, budget, and timeline based on minimal user inputs.

## 🚀 Quick Start

**See [QUICK-START.md](./QUICK-START.md) for the fastest way to get started with your local images!**

## ✨ Key Features

### 🚀 Auto-Generated Proposal Pages
- **Cover Page** with brand identity and project overview
- **Table of Contents** with professional navigation
- **About Company** showcasing your expertise
- **Project Overview** with client goals and scope
- **Design Concept & Vision** with style principles
- **Mood Board Collection** (auto-curated images, fixed layouts)
- **Visual Inspiration Gallery** with mixed image arrangements
- **Material Selections** based on design style and budget
- **Budget Breakdown** with detailed cost distribution
- **Project Timeline** with phases and milestones
- **Contact & Next Steps** with clear call-to-action

### 🎨 Intelligent Design Generation
- **Auto-Curated Images**: No drag & drop - AI selects perfect images
- **Fixed Designer Layouts**: Professional, rounded shapes on neutral backgrounds
- **Auto Color Palettes**: 4-5 colors extracted from selected images
- **Style-Based Materials**: Selections match chosen design style
- **Smart Budget Ranges**: Detailed breakdowns for Basic, Standard, Premium, Luxury

### 📄 Professional Output
- **Print-Ready PDF**: A4 format, multi-page document
- **High-Resolution Images**: Quality suitable for client presentations
- **Brand-Consistent Typography**: Professional fonts and spacing
- **Complete Proposals**: 10+ pages of comprehensive content

### 🎯 User Experience
- **Minimal Input Required**: Just project details, rooms, style, and budget
- **No Design Skills Needed**: App handles all layout and design decisions
- **Fast Generation**: Complete proposals in under 2 minutes
- **Professional Results**: Matches quality of expensive design agencies

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Backend**: Firebase (Firestore + Storage)
- **Export**: html2canvas + jsPDF
- **Icons**: Lucide React

## Setup Instructions

### 1. Install Dependencies

```bash
cd mood-board-builder
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [https://console.firebase.google.com](https://console.firebase.google.com)
2. Enable Firestore Database and Storage
3. Copy your Firebase config
4. Update `src/config/firebase.js` with your credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. Set Up Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /images/{imageId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /moodboards/{boardId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### 4. Set Up Storage Security Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /images/{imageId} {
      allow read: if true;
      allow write: if request.auth != null && 
                     request.resource.size < 10 * 1024 * 1024 &&
                     request.resource.contentType.matches('image/.*');
    }
  }
}
```

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

### 6. Build for Production

```bash
npm run build
```

## Usage Guide

### Creating a Mood Board

1. Click "New Board" in the header
2. Enter project name, client name, and room type
3. Click "Create Board"

### Adding Images

1. Click "Upload" in the Image Library
2. Select an image file (JPG, PNG, or WEBP)
3. Add name, category, and tags
4. Click "Upload Image"

### Building Your Mood Board

1. Drag images from the library to the canvas
2. Click and drag to move elements
3. Use corner handles to resize
4. Click rotate button to adjust angle
5. Add colors from the color palette
6. Add text notes for materials and finishes

### Exporting

1. Click "Export" in the header
2. Choose "Export as Image" or "Export as PDF"
3. File will download automatically

### Sharing with Clients

1. Click "Share" in the header
2. Copy the generated link
3. Send to client for view-only access

## Project Structure

```
mood-board-builder/
├── src/
│   ├── components/
│   │   ├── ImageLibrary/      # Image management
│   │   ├── MoodBoard/          # Canvas and elements
│   │   ├── ColorPalette/       # Color tools
│   │   ├── Shared/             # Reusable UI components
│   │   └── Layout/             # Layout components
│   ├── store/                  # Zustand state management
│   ├── hooks/                  # Custom React hooks
│   ├── utils/                  # Helper functions
│   ├── config/                 # Firebase config
│   └── App.jsx                 # Main app component
├── public/
├── package.json
└── tailwind.config.js
```

## Customization

### Brand Colors

Edit `tailwind.config.js`:

```javascript
colors: {
  primary: '#2C3E50',    // Main text color
  secondary: '#E8B86D',  // Accent color
  accent: '#95A5A6',     // Secondary accent
  background: '#F8F9FA', // Background color
}
```

### Fonts

Edit `index.html` to change Google Fonts, then update `tailwind.config.js`:

```javascript
fontFamily: {
  sans: ['Inter', 'system-ui', 'sans-serif'],
  display: ['Playfair Display', 'serif'],
}
```

## Performance Tips

- Images are lazy-loaded in the library
- Use WebP format for smaller file sizes
- Limit canvas elements to 50-100 for best performance
- Export at appropriate resolution for your needs

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT License - feel free to use for commercial projects

## Support

For issues or questions, please create an issue in the repository.
