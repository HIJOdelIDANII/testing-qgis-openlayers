"use client";
import { useEffect, useRef, useState } from "react";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import OSM from "ol/source/OSM";
import GeoJSON from "ol/format/GeoJSON";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { Style, Fill, Stroke, Text, Circle as CircleStyle } from "ol/style";
import { fromLonLat } from "ol/proj";
import "ol/ol.css";

// INSAT - Institut National des Sciences Appliquées et de Technologie, Tunis
const MAP_CENTER = [125.84, 58.07]; // [longitude, latitude]

// Moving objects configuration
interface MovingObject {
  id: string;
  name: string;
  color: string;
  position: [number, number]; // [lon, lat]
  speed: number;
  direction: number; // angle in radians
}

// Initial moving objects (simulated people/vehicles)
const initialObjects: MovingObject[] = [
  { id: "person1", name: "Ahmed", color: "#E91E63", position: [125.835, 58.072], speed: 0.00005, direction: 0 },
  { id: "person2", name: "Sara", color: "#4CAF50", position: [125.840, 58.068], speed: 0.00004, direction: Math.PI / 4 },
  { id: "person3", name: "Mohamed", color: "#FF9800", position: [125.845, 58.075], speed: 0.00006, direction: Math.PI / 2 },
  { id: "vehicle1", name: "Car 1", color: "#2196F3", position: [125.850, 58.065], speed: 0.0001, direction: Math.PI },
];

function MapOL() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map | null>(null);
  const movingLayerRef = useRef<VectorLayer | null>(null);
  const animationRef = useRef<number | null>(null);
  const objectsRef = useRef<MovingObject[]>([...initialObjects]);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [movingObjects, setMovingObjects] = useState<MovingObject[]>(initialObjects);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    // GeoJSON source - loads from public folder
    const vectorSource = new VectorSource({
      url: "/eee.geojson",
      format: new GeoJSON(),
    });

    // Moving objects layer
    const movingSource = new VectorSource();
    const movingLayer = new VectorLayer({
      source: movingSource,
      style: (feature) => {
        const color = feature.get("color") || "#E91E63";
        const name = feature.get("name") || "";
        return new Style({
          image: new CircleStyle({
            radius: 10,
            fill: new Fill({ color }),
            stroke: new Stroke({ color: "white", width: 3 }),
          }),
          text: new Text({
            text: name,
            offsetY: -20,
            font: "bold 12px sans-serif",
            fill: new Fill({ color: "#333" }),
            stroke: new Stroke({ color: "#fff", width: 3 }),
          }),
        });
      },
    });
    movingLayerRef.current = movingLayer;

    // Create initial features for moving objects
    initialObjects.forEach((obj) => {
      const feature = new Feature({
        geometry: new Point(fromLonLat(obj.position)),
        id: obj.id,
        name: obj.name,
        color: obj.color,
      });
      feature.setId(obj.id);
      movingSource.addFeature(feature);
    });

    // Style function for features
    const styleFunction = (feature: any) => {
      const type = feature.get("type") || "default";
      const name = feature.get("name") || "";

      const colors: Record<string, { fill: string; stroke: string }> = {
        classroom: { fill: "rgba(255, 249, 230, 0.8)", stroke: "#FFB300" },
        lab: { fill: "rgba(255, 224, 178, 0.8)", stroke: "#FF6F00" },
        admin: { fill: "rgba(252, 228, 236, 0.8)", stroke: "#E91E63" },
        restroom: { fill: "rgba(236, 239, 241, 0.8)", stroke: "#607D8B" },
        corridor: { fill: "rgba(232, 234, 246, 0.6)", stroke: "#3F51B5" },
        entrance: { fill: "rgba(232, 245, 233, 0.8)", stroke: "#4CAF50" },
        default: { fill: "rgba(66, 133, 244, 0.4)", stroke: "#1A73E8" },
      };

      const color = colors[type] || colors.default;

      return new Style({
        fill: new Fill({ color: color.fill }),
        stroke: new Stroke({ color: color.stroke, width: 2 }),
        text: new Text({
          text: name,
          font: "12px sans-serif",
          fill: new Fill({ color: "#333" }),
          stroke: new Stroke({ color: "#fff", width: 2 }),
        }),
      });
    };

    // Vector layer for GeoJSON features
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: styleFunction,
    });

    // Base map layer (OpenStreetMap)
    const osmLayer = new TileLayer({
      source: new OSM(),
    });

    // Create map
    const map = new Map({
      target: mapRef.current,
      layers: [osmLayer, vectorLayer, movingLayer],
      view: new View({
        center: fromLonLat(MAP_CENTER),
        zoom: 10,
        maxZoom: 22,
        minZoom: 2,
      }),
    });

    // Animation loop for moving objects
    const animate = () => {
      objectsRef.current = objectsRef.current.map((obj) => {
        // Update position based on speed and direction
        const newLon = obj.position[0] + Math.cos(obj.direction) * obj.speed;
        const newLat = obj.position[1] + Math.sin(obj.direction) * obj.speed;

        // Bounce off boundaries (simple boundary check)
        let newDirection = obj.direction;
        if (newLon < 125.82 || newLon > 125.86) newDirection = Math.PI - newDirection;
        if (newLat < 58.06 || newLat > 58.08) newDirection = -newDirection;

        // Update feature geometry
        const feature = movingSource.getFeatureById(obj.id);
        if (feature) {
          feature.setGeometry(new Point(fromLonLat([newLon, newLat])));
        }

        return {
          ...obj,
          position: [newLon, newLat] as [number, number],
          direction: newDirection,
        };
      });

      setMovingObjects([...objectsRef.current]);
      animationRef.current = requestAnimationFrame(animate);
    };

    // Start animation
    animationRef.current = requestAnimationFrame(animate);

    // Click handler for features
    map.on("click", (evt) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f);
      if (feature) {
        setSelectedFeature({
          name: feature.get("name"),
          type: feature.get("type"),
          description: feature.get("description"),
          capacity: feature.get("capacity"),
        });
      } else {
        setSelectedFeature(null);
      }
    });

    // Pointer cursor on features
    map.on("pointermove", (evt) => {
      const hit = map.hasFeatureAtPixel(evt.pixel);
      map.getTargetElement().style.cursor = hit ? "pointer" : "";
    });

    mapInstance.current = map;

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      map.setTarget(undefined);
      mapInstance.current = null;
    };
  }, []);

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh" }}>
      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          background: "linear-gradient(135deg, #1A73E8 0%, #4285F4 100%)",
          padding: "16px 24px",
          zIndex: 100,
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        <h1 style={{ margin: 0, color: "white", fontSize: 24, fontWeight: 600 }}>
          INSAT - Indoor Map (OpenLayers)
        </h1>
      </div>

      {/* Map Container */}
      <div
        ref={mapRef}
        style={{
          width: "100%",
          height: "100%",
          paddingTop: 80,
        }}
      />

      {/* Feature Info Panel */}
      {selectedFeature && (
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 24,
            background: "white",
            borderRadius: 8,
            padding: 16,
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            zIndex: 100,
            minWidth: 250,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>{selectedFeature.name || "Unknown"}</h3>
            <button
              onClick={() => setSelectedFeature(null)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 18,
                color: "#666",
              }}
            >
              x
            </button>
          </div>
          {selectedFeature.type && (
            <p style={{ margin: "8px 0 0 0", color: "#666", fontSize: 14 }}>
              Type: {selectedFeature.type}
            </p>
          )}
          {selectedFeature.description && (
            <p style={{ margin: "4px 0 0 0", color: "#666", fontSize: 14 }}>
              {selectedFeature.description}
            </p>
          )}
          {selectedFeature.capacity && (
            <p style={{ margin: "4px 0 0 0", color: "#666", fontSize: 14 }}>
              Capacity: {selectedFeature.capacity}
            </p>
          )}
        </div>
      )}

    </div>
  );
}

export default MapOL;
