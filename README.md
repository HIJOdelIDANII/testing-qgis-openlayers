This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## MapOL Component

The main map component is located at `app/components/MapOL.tsx`. It uses [OpenLayers](https://openlayers.org/) to render an interactive indoor map.

### Features

- **Base Layer**: OpenStreetMap tiles as the background
- **GeoJSON Import**: Loads geographic features from `/public/eee.geojson` using the OpenLayers `GeoJSON` format parser
- **Moving Objects**: Animated markers representing people and vehicles that move around the map
- **Feature Styling**: Different colors for feature types (classroom, lab, admin, restroom, corridor, entrance)
- **Interactive Selection**: Click on features to view details in an info panel

### Key Dependencies

- `ol` (OpenLayers) - Map rendering library
- `ol/format/GeoJSON` - For parsing GeoJSON data

### GeoJSON Data

The component expects a GeoJSON file at `/public/eee.geojson`. Features can include properties like:
- `name` - Display name
- `type` - Feature type (classroom, lab, admin, restroom, corridor, entrance)
- `description` - Additional description
- `capacity` - Room capacity

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
