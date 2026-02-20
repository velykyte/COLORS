# Color Palette Generator

A client-side React + TypeScript web application that extracts color palettes from uploaded images using Color Thief and stores them in InstantDB.

## Features

- Upload JPG or PNG images
- Extract 5-8 dominant colors from images
- Save palettes to InstantDB
- Display all palettes in a responsive grid layout
- Like palettes
- Assign custom categories to palettes
- Filter palettes by category

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Technologies

- **React** + **TypeScript** - UI framework
- **Vite** - Build tool
- **InstantDB** - Real-time database
- **Color Thief** - Color extraction library

## Configuration

The InstantDB API key is configured in `src/lib/instantdb.ts`.

## Project Structure

```
src/
├── components/        # React components
├── lib/              # InstantDB setup
├── types/            # TypeScript type definitions
├── utils/            # Utility functions (color extraction, image compression)
├── App.tsx           # Main app component
└── main.tsx          # Entry point
```
