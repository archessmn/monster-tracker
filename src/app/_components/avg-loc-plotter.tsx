"use client";

import "react-leaflet-markercluster/styles";

import { Icon } from "leaflet";
import dynamic from "next/dynamic";
import { Marker } from "react-leaflet";

const DynamicMapContainer = dynamic(
  () => import("react-leaflet").then((v) => v.MapContainer),
  { ssr: false },
);

const TileLayer = dynamic(
  () => import("react-leaflet").then((v) => v.TileLayer),
  { ssr: false },
);

export default function DrinkLogPlotter(props: {
  latitude: number;
  longitude: number;
}) {
  return (
    <DynamicMapContainer
      style={{ height: "50vh" }}
      center={[props.latitude, props.longitude]}
      zoom={6}
      maxZoom={22}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        opacity={0.7}
        maxNativeZoom={18}
        maxZoom={40}
      />
      <Marker
        position={[props.latitude, props.longitude]}
        icon={
          new Icon({
            iconUrl: "/marker.svg",
            iconSize: [30, 30],
            iconAnchor: [15, 30],
          })
        }
      />
    </DynamicMapContainer>
  );
}
