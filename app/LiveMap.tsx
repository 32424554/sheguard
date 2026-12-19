
"use client";

import { useEffect, useRef, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { MapPin, Clock, AlertTriangle, Navigation } from "lucide-react";

type PublicData = {
  incidentId: string;
  status: "active" | "resolved" | "cancelled" | "test";
  lastLat: number | null;
  lastLng: number | null;
  lastAccuracy: number | null;
  lastLocationAt: string | null;
  expiresAt: string;
};

type TrailPoint = { lat: number; lng: number; ts: number };

export default function LiveMap({
  data,
  token,
}: {
  data: PublicData;
  token: string;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const trailRef = useRef<any>(null);
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [latest, setLatest] = useState({
    lat: data.lastLat,
    lng: data.lastLng,
    accuracy: data.lastAccuracy,
    at: data.lastLocationAt,
  });
  const [stale, setStale] = useState(false);

  // ─── Load Leaflet + init map ───
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !mapRef.current || mapInstance.current) return;

      const startLat = data.lastLat ?? 20.5937;
      const startLng = data.lastLng ?? 78.9629;

      const map = L.map(mapRef.current, { zoomControl: true }).setView(
        [startLat, startLng],
        data.lastLat ? 16 : 5
      );

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);

      // Custom pink marker
      const icon = L.divIcon({
        className: "",
        html: `
          <div style="position:relative;width:24px;height:24px;">
            <div style="position:absolute;inset:0;border-radius:9999px;
              background:radial-gradient(circle,#ff4d8d,#c9184a);
              box-shadow:0 0 0 6px rgba(255,77,141,0.25);"></div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      if (data.lastLat && data.lastLng) {
        markerRef.current = L.marker([data.lastLat, data.lastLng], { icon }).addTo(map);
      }

      mapInstance.current = map;
    })();

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // ─── Subscribe to realtime updates ───
  useEffect(() => {
    if (data.status !== "active") return;

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const channel = supabase
      .channel(`incident:${data.incidentId}`)
      .on("broadcast", { event: "location" }, (payload: any) => {
        const { lat, lng, accuracy, ts } = payload.payload;
        setLatest({ lat, lng, accuracy, at: new Date(ts).toISOString() });
        setTrail((prev) => [...prev, { lat, lng, ts }]);

        // Move marker
        if (mapInstance.current && markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          mapInstance.current.panTo([lat, lng], { animate: true });
        } else if (mapInstance.current) {
          const L = require("leaflet");
          const icon = L.divIcon({
            className: "",
            html: `<div style="width:24px;height:24px;border-radius:9999px;
              background:radial-gradient(circle,#ff4d8d,#c9184a);
              box-shadow:0 0 0 6px rgba(255,77,141,0.25);"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });
          markerRef.current = L.marker([lat, lng], { icon }).addTo(mapInstance.current);
          mapInstance.current.setView([lat, lng], 16);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [data.incidentId, data.status]);

  // ─── Draw trail polyline ───
  useEffect(() => {
    (async () => {
      const L = (await import("leaflet")).default;
      if (!mapInstance.current) return;

      if (trailRef.current) {
        mapInstance.current.removeLayer(trailRef.current);
      }

      if (trail.length >= 2) {
        trailRef.current = L.polyline(
          trail.map((p) => [p.lat, p.lng]),
          { color: "#c9184a", weight: 4, opacity: 0.7 }
        ).addTo(mapInstance.current);
      }
    })();
  }, [trail]);

  // ─── Stale detector: if no update for 60s, warn ───
  useEffect(() => {
    const check = () => {
      if (!latest.at) {
        setStale(true);
        return;
      }
      const age = Date.now() - new Date(latest.at).getTime();
      setStale(age > 60_000);
    };
    check();
    const id = setInterval(check, 5000);
    return () => clearInterval(id);
  }, [latest.at]);

  const timeAgo = (iso: string | null) => {
    if (!iso) return "—";
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return `${s}s ago`;
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    return `${Math.floor(s / 3600)}h ago`;
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      {/* Status pill */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {data.status === "active" ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 text-green-800 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Emergency active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-100 text-purple-800 text-sm font-medium">
            <AlertTriangle className="w-4 h-4" />
            Incident {data.status}
          </span>
        )}

        {stale && data.status === "active" && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 text-sm font-medium">
            <AlertTriangle className="w-4 h-4" />
            Location may be stale
          </span>
        )}
      </div>

      {/* Map */}
      <div
        ref={mapRef}
        className="w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden shadow-lg border border-pink-100"
      />

      {/* Info cards */}
      <div className="mt-4 grid sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white/80 backdrop-blur border border-pink-100">
          <div className="flex items-center gap-2 text-purple-900/60 text-xs uppercase tracking-wide mb-1">
            <MapPin className="w-3.5 h-3.5" /> Coordinates
          </div>
          <p className="font-mono text-sm text-purple-950">
            {latest.lat != null && latest.lng != null
              ? `${latest.lat.toFixed(5)}, ${latest.lng.toFixed(5)}`
              : "Unavailable"}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/80 backdrop-blur border border-pink-100">
          <div className="flex items-center gap-2 text-purple-900/60 text-xs uppercase tracking-wide mb-1">
            <Clock className="w-3.5 h-3.5" /> Last updated
          </div>
          <p className="text-sm text-purple-950">
            {timeAgo(latest.at)}
            {latest.accuracy && (
              <span className="text-purple-900/60"> · ±{Math.round(latest.accuracy)}m</span>
            )}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/80 backdrop-blur border border-pink-100">
          <div className="flex items-center gap-2 text-purple-900/60 text-xs uppercase tracking-wide mb-1">
            <Navigation className="w-3.5 h-3.5" /> Link expires
          </div>
          <p className="text-sm text-purple-950">
            {new Date(data.expiresAt).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Navigation buttons */}
      {latest.lat != null && latest.lng != null && (
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${latest.lat},${latest.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold text-center shadow-lg shadow-pink-200 hover:shadow-pink-300 transition"
          >
            Get directions
          </a>
          <a
            href="tel:112"
            className="flex-1 py-3 px-5 rounded-full bg-white border border-pink-200 text-purple-900 font-semibold text-center hover:bg-pink-50 transition"
          >
            Call 112 (India emergency)
          </a>
        </div>
      )}

      {/* Honesty notice */}
      <p className="mt-6 text-xs text-purple-900/50 text-center">
        This link is private. Do not share it. Location updates stop automatically
        when the emergency is resolved.
      </p>
    </div>
  );
}
