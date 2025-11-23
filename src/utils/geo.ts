import type {
    CitySuggestion,
    RegionId,
    UserLocation,
} from "../types";

import { REGIONS } from "../config/regions";

const GEO_DB_BASE = "https://wft-geo-db.p.rapidapi.com/v1/geo";

export async function searchCities(
    query: string
): Promise<CitySuggestion[]> {
    if (!query.trim()) return [];
    const apiKey = import.meta.env.VITE_GEODB_KEY as string | undefined;
    if (!apiKey) {
        console.warn("VITE_GEODB_KEY is not set");
        return [];
    }
    const res = await fetch(
        `${GEO_DB_BASE}/cities?namePrefix=${encodeURIComponent(
            query
        )}&limit=10&sort=-population`,
        {
            headers: {
                "X-RapidAPI-Key": apiKey,
                "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
            },
        }
    );
    const data = await res.json();
    return (data.data || []).map((item: any) => ({
        city: item.city,
        region: item.region,
        country: item.country,
        lat: item.latitude,
        lon: item.longitude,
    }));
}

export async function detectByIP(): Promise<UserLocation | null> {
    try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        return {
            country: data.country_name,
            regionName: data.region,
            city: data.city,
            lat: data.latitude,
            lon: data.longitude,
        };
    } catch (e) {
        console.warn("IP detection failed", e);
        return null;
    }
}

export async function reverseGeocode(
    lat: number,
    lon: number
): Promise<UserLocation> {
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=ru`
        );
        const data = await res.json();
        const address = data.address || {};
        return {
            country: address.country,
            regionName:
                address.state || address.region || address.county || "",
            city: address.city || address.town || address.village || "",
            lat,
            lon,
        };
    } catch (e) {
        console.warn("Reverse geocode failed", e);
        return { lat, lon };
    }
}

export function mapLocationToRegionId(loc: UserLocation): RegionId {
    const country = (loc.country || "").toLowerCase();
    const regionName = (loc.regionName || "").toLowerCase();
    const lon = loc.lon ?? 0;

    if (country.includes("россия") || country.includes("russia")) {
        if (lon > 60 || regionName.includes("сибир")) return "ru_siberia";
        return "ru_moscow";
    }

    if (
        country.includes("germany") ||
        country.includes("deutschland") ||
        country.includes("poland") ||
        country.includes("czech") ||
        country.includes("austria") ||
        country.includes("switzerland") ||
        country.includes("polska")
    ) {
        return "eu_central";
    }

    if (
        country.includes("united states") ||
        country.includes("usa") ||
        country.includes("canada")
    ) {
        return "us_east";
    }

    return "eu_central";
}

export function regionFromLocation(
    loc: UserLocation | null
) {
    if (!loc) return REGIONS[0];
    const id = mapLocationToRegionId(loc);
    return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}
