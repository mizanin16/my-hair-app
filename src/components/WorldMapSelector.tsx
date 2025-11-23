import React from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    useMapEvents,
} from "react-leaflet";
import L, { LeafletMouseEvent } from "leaflet";
import "leaflet/dist/leaflet.css";

const markerIcon = new L.Icon({
    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

const ClickHandler: React.FC<{
    onSelect: (coords: { lat: number; lon: number }) => void;
}> = ({ onSelect }) => {
    useMapEvents({
        click(e: LeafletMouseEvent) {
            onSelect({ lat: e.latlng.lat, lon: e.latlng.lng });
        },
    });
    return null;
};

interface Props {
    selectedLat?: number;
    selectedLon?: number;
    onSelect: (coords: { lat: number; lon: number }) => void;
}

// Обход строгих типов — для TS, на runtime не влияет
const AnyMapContainer = MapContainer as any;
const AnyTileLayer = TileLayer as any;
const AnyMarker = Marker as any;

export const WorldMapSelector: React.FC<Props> = ({
                                                      selectedLat,
                                                      selectedLon,
                                                      onSelect,
                                                  }) => (
    <div style={{ height: 260, borderRadius: 16, overflow: "hidden" }}>
        <AnyMapContainer
            center={[30, 10]}
            zoom={2}
            style={{ height: "100%", width: "100%" }}
        >
            <AnyTileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ClickHandler onSelect={onSelect} />
            {selectedLat && selectedLon && (
                <AnyMarker position={[selectedLat, selectedLon]} icon={markerIcon} />
            )}
        </AnyMapContainer>
    </div>
);
