"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import mapboxgl from "mapbox-gl";
import type { FeatureCollection } from "geojson";
import { useEffect, useMemo, useRef } from "react";
import type { MemberRow } from "@/types/database";
import { MEMBER_STATUS_OPTIONS } from "@/lib/constants";

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

const STATUS_COLORS: Record<string, string> = {
  active: "#16a34a",
  less_active: "#f59e0b",
  needs_visit: "#dc2626",
  visit_scheduled: "#2563eb",
  moved: "#737373",
  do_not_contact: "#525252",
};

interface MemberMapProps {
  members: Array<
    Pick<
      MemberRow,
      "id" | "first_name" | "last_name" | "latitude" | "longitude" | "status" | "age_group" | "ward_id"
    > & {
      ward?: { id: string; name: string | null };
    }
  >;
  onSelectMember: (id: string) => void;
}

export function MemberMap({ members, onSelectMember }: MemberMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  const geoJson = useMemo(() => {
    return {
      type: "FeatureCollection",
      features: members
        .filter((member) => typeof member.latitude === "number" && typeof member.longitude === "number")
        .map((member) => ({
          type: "Feature",
          properties: {
            id: member.id,
            name: `${member.first_name} ${member.last_name}`,
            status: member.status,
            ward: member.ward?.name ?? "Ward",
            age_group: member.age_group,
          },
          geometry: {
            type: "Point",
            coordinates: [Number(member.longitude), Number(member.latitude)],
          },
        })),
    };
  }, [members]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !mapboxgl.accessToken) return;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [-111.891, 40.7608],
      zoom: 10.5,
    });

    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    map.on("load", () => {
      map.addSource("members", {
        type: "geojson",
        data: geoJson,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50,
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "members",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#2563eb",
          "circle-radius": [
            "step",
            ["get", "point_count"],
            16,
            10,
            20,
            25,
            24,
          ],
          "circle-opacity": 0.7,
        },
      });

      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "members",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
          "text-size": 12,
        },
        paint: {
          "text-color": "#fff",
        },
      });

      map.addLayer({
        id: "unclustered",
        type: "circle",
        source: "members",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": [
            "case",
            ["==", ["get", "status"], "active"],
            STATUS_COLORS.active,
            ["==", ["get", "status"], "less_active"],
            STATUS_COLORS.less_active,
            ["==", ["get", "status"], "needs_visit"],
            STATUS_COLORS.needs_visit,
            ["==", ["get", "status"], "visit_scheduled"],
            STATUS_COLORS.visit_scheduled,
            ["==", ["get", "status"], "moved"],
            STATUS_COLORS.moved,
            STATUS_COLORS.do_not_contact,
          ],
          "circle-radius": 8,
          "circle-stroke-width": 1.5,
          "circle-stroke-color": "#fff",
        },
      });

      map.addLayer({
        id: "labels",
        type: "symbol",
        source: "members",
        filter: ["!", ["has", "point_count"]],
        layout: {
          "text-field": "{name}",
          "text-offset": [0, 1.2],
          "text-anchor": "top",
          "text-size": 11,
          "text-allow-overlap": false,
        },
        paint: {
          "text-halo-color": "#fff",
          "text-halo-width": 1,
          "text-color": "#1f2937",
        },
      });

      map.on("click", "clusters", (event) => {
        const features = map.queryRenderedFeatures(event.point, {
          layers: ["clusters"],
        });
        const clusterId = features[0]?.properties?.cluster_id;
        const source = map.getSource("members") as mapboxgl.GeoJSONSource;
        if (clusterId) {
          source.getClusterExpansionZoom(clusterId, (error, zoom) => {
            if (error) return;
            map.easeTo({
              center: features[0].geometry.coordinates as [number, number],
              zoom,
            });
          });
        }
      });

      map.on("click", "unclustered", (event) => {
        const feature = event.features?.[0];
        const id = feature?.properties?.id;
        if (typeof id === "string") {
          onSelectMember(id);
        }
      });

      map.on("mouseenter", "unclustered", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "unclustered", () => {
        map.getCanvas().style.cursor = "";
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const source = mapRef.current?.getSource("members") as mapboxgl.GeoJSONSource | undefined;
    if (source) {
      source.setData(geoJson as FeatureCollection);
    }
  }, [geoJson]);

  return (
    <div className="relative h-[540px] w-full overflow-hidden rounded-lg border">
      {mapboxgl.accessToken ? (
        <div ref={containerRef} className="h-full w-full" aria-label="Member map" role="application" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground">
          Set <code>NEXT_PUBLIC_MAPBOX_TOKEN</code> to enable the stewardship map.
        </div>
      )}
      <div className="absolute bottom-4 left-4 rounded-md bg-white/90 p-3 text-xs shadow">
        <p className="mb-2 font-semibold text-foreground">Legend</p>
        <ul className="space-y-1">
          {MEMBER_STATUS_OPTIONS.map((status) => (
            <li key={status.value} className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[status.value] ?? "#2563eb" }}
              />
              {status.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

