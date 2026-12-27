// MapSection.jsx — chargé en différé depuis Home (Leaflet dans son propre chunk)
import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Icônes servies localement (plus de dépendance à un CDN externe).
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Coordonnées de démonstration uniquement (zone centrale de Dakar).
const DEMO_LAT = 14.6928;
const DEMO_LNG = -17.4467;

const MapSection = () => {
  const [tileError, setTileError] = useState(false);

  return (
    <section id="location" className="border-y border-border bg-surface py-24">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="mb-12 text-center">
          <span className="text-xs font-medium uppercase tracking-widest text-accent">
            Où nous trouver
          </span>
          <h2 className="mb-4 mt-4 font-display text-3xl text-ivory md:text-5xl">
            Notre <span className="text-accent">agence</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base text-ivory/60 md:text-lg">
            Carte interactive de démonstration. L'emplacement affiché n'est pas l'adresse
            réelle d'une agence.
          </p>
        </div>

        <div className="relative h-[320px] overflow-hidden rounded-2xl border border-border bg-bg-elevated shadow-lg sm:h-[420px] lg:h-[500px]">
          {tileError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <p className="mb-3 text-ivory/70">
                Impossible de charger la carte pour le moment.
              </p>
              <p className="text-sm text-ivory/50">
                Vérifiez votre connexion réseau et réessayez.
              </p>
            </div>
          ) : (
            <MapContainer
              center={[DEMO_LAT, DEMO_LNG]}
              zoom={14}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                eventHandlers={{
                  tileerror: () => setTileError(true),
                }}
              />
              <Marker
                position={[DEMO_LAT, DEMO_LNG]}
                alt="Emplacement de démonstration DAKAR DRIVE"
              >
                <Popup>DAKAR DRIVE — Emplacement de démonstration</Popup>
              </Marker>
            </MapContainer>
          )}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 text-sm text-ivory/60 sm:flex-row">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent" />
            {DEMO_LAT.toFixed(4)}, {DEMO_LNG.toFixed(4)} · démonstration
          </span>
          <a
            href={`https://www.openstreetmap.org/directions?to=${DEMO_LAT},${DEMO_LNG}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline-offset-4 hover:underline"
          >
            Ouvrir l'itinéraire vers le point de démonstration
          </a>
        </div>
      </div>
    </section>
  );
};

export default MapSection;
