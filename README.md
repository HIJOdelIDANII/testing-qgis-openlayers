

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
