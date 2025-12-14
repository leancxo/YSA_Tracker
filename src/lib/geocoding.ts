const MAPBOX_GEOCODE_URL = "https://api.mapbox.com/geocoding/v5/mapbox.places";

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  precision: string;
}

export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) {
    console.warn("Missing NEXT_PUBLIC_MAPBOX_TOKEN; skipping geocoding");
    return null;
  }

  const url = new URL(`${encodeURIComponent(address)}.json`, MAPBOX_GEOCODE_URL);
  url.searchParams.set("access_token", token);
  url.searchParams.set("autocomplete", "false");
  url.searchParams.set("country", "US");
  url.searchParams.set("limit", "1");

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Geocoding failed: ${response.statusText}`);
  }

  const data = await response.json();
  if (!data.features?.length) {
    return null;
  }

  const feature = data.features[0];
  return {
    latitude: feature.center[1],
    longitude: feature.center[0],
    precision: feature.geometry?.type ?? "unknown",
  };
}

