import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "../hooks/useTheme";

export default function MapComponent({ center, events = [], hotels = [], places = [], activeDay }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const polylineRef = useRef(null);
  const { theme } = useTheme();

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Default center to (0,0) if not provided
    const initialLat = center?.lat || 20;
    const initialLng = center?.lng || 77;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 13,
      zoomControl: false,
    });

    L.control.zoom({ position: "topright" }).addTo(map);
    mapRef.current = map;
    layerGroupRef.current = L.layerGroup().addTo(map);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update Tiles when Theme changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const isDark = theme === "dark";
    const tileUrl = isDark
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

    const attribution = isDark
      ? '&copy; <a href="https://carto.com/">CARTO</a>'
      : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>';

    L.tileLayer(tileUrl, { attribution, maxZoom: 20 }).addTo(map);
  }, [theme]);

  // Update Markers and Polylines when data changes
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    // Clear previous markers
    layerGroup.clearLayers();

    if (polylineRef.current) {
      map.removeLayer(polylineRef.current);
      polylineRef.current = null;
    }

    const bounds = [];

    // Helper to create custom SVG pins using reliable inline styles
    const createCustomIcon = (color, label) => {
      const isDark = theme === "dark";
      const bgColor = isDark ? "#1c1c1c" : "#ffffff";
      const textColor = isDark ? "#f2f2f2" : "#222222";
      
      return L.divIcon({
        html: `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px;">
            <div style="position: absolute; width: 32px; height: 32px; border-radius: 50%; background-color: ${bgColor}; box-shadow: 0 4px 6px rgba(0,0,0,0.15); border: 2px solid ${color}; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 11px; color: ${textColor};">
              ${label || ""}
            </div>
            <div style="position: absolute; top: 28px; width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid ${color};"></div>
          </div>
        `,
        className: "custom-map-marker-icon",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });
    };

    // 1. Add Hotel Markers
    hotels.forEach((hotel) => {
      if (hotel.lat && hotel.lng) {
        const marker = L.marker([hotel.lat, hotel.lng], {
          icon: createCustomIcon("#00A699", "🏨"),
        }).bindPopup(`
          <div style="padding: 4px; text-align: left; font-family: sans-serif;">
            <h4 style="margin: 0; font-weight: 800; color: #222222; font-size: 12px;">${hotel.name}</h4>
            <p style="margin: 2px 0 0 0; font-size: 10px; color: #717171;">${hotel.distance || ""}</p>
            <p style="margin: 4px 0 0 0; font-size: 10px; color: #FF385C; font-weight: 700;">₹${hotel.pricePerNight || ""}/night</p>
          </div>
        `);
        layerGroup.addLayer(marker);
        bounds.push([hotel.lat, hotel.lng]);
      }
    });

    // 2. Add Place Markers
    places.forEach((place) => {
      if (place.lat && place.lng) {
        const marker = L.marker([place.lat, place.lng], {
          icon: createCustomIcon("#F59E0B", "📍"),
        }).bindPopup(`
          <div style="padding: 4px; text-align: left; font-family: sans-serif;">
            <h4 style="margin: 0; font-weight: 800; color: #222222; font-size: 12px;">${place.name}</h4>
            <p style="margin: 2px 0 0 0; font-size: 10px; color: #717171;">${place.type || "Attraction"}</p>
            <p style="margin: 4px 0 0 0; font-size: 10px; font-weight: 700; color: #00A699;">${place.cost || "Free"}</p>
          </div>
        `);
        layerGroup.addLayer(marker);
        bounds.push([place.lat, place.lng]);
      }
    });

    // 3. Add Event Markers & Collect Path Coordinates
    const pathCoords = [];
    events.forEach((event, idx) => {
      if (event.lat && event.lng) {
        const num = idx + 1;
        const marker = L.marker([event.lat, event.lng], {
          icon: createCustomIcon("#FF385C", `${num}`),
        }).bindPopup(`
          <div style="padding: 4px; text-align: left; font-family: sans-serif; max-width: 200px;">
            <span style="display: inline-block; padding: 2px 6px; background-color: rgba(255, 56, 92, 0.1); color: #FF385C; border-radius: 4px; font-size: 9px; font-weight: 700; margin-bottom: 4px;">${event.time}</span>
            <h4 style="margin: 0; font-weight: 800; color: #222222; font-size: 12px;">${event.title}</h4>
            <p style="margin: 2px 0 0 0; font-size: 10px; color: #717171; line-height: 1.3;">${event.description || ""}</p>
          </div>
        `);
        layerGroup.addLayer(marker);
        pathCoords.push([event.lat, event.lng]);
        bounds.push([event.lat, event.lng]);
      }
    });

    // Draw Polyline for Event Path
    if (pathCoords.length > 1) {
      const polyline = L.polyline(pathCoords, {
        color: "#FF385C",
        weight: 3,
        opacity: 0.8,
        dashArray: "6, 6",
      }).addTo(map);
      polylineRef.current = polyline;
    }

    // Auto-fit bounds
    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    } else if (center?.lat && center?.lng) {
      map.setView([center.lat, center.lng], 13);
    }
  }, [events, hotels, places, center, theme]);

  return (
    <div className="w-full h-full rounded-3xl overflow-hidden border border-[#DDDDDD] dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 shadow-sm relative z-10">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
}
