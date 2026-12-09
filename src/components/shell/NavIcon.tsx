import type { NavIconName } from "@/lib/navigation";

const PATHS: Record<NavIconName, string> = {
  home: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  bookmark: "M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z",
  compare: "M7 4v16M17 4v16M7 8H4M7 16H4M17 8h3M17 16h3M10 12h4",
  store: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  pension: "M4 9h16v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 9V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v3M8 3v4M16 3v4M9 14h6",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4",
  check: "M5 12.5l4 4L19 7",
  chart: "M5 20V11M12 20V5M19 20v-7",
  simulator: "M4 18 9 12l4 3 7-9M15 6h5v5",
  sun: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4",
  moon: "M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z",
  sliders: "M5 7h9M18 7h1M5 17h3M12 17h7M16 5v4M10 15v4",
  won: "M4 7l3 10 3-8 2 0 3 8 3-10M3 11h18M3 14h18",
};

export function NavIcon({ name, active = false }: { name: NavIconName; active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={PATHS[name]}
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={open ? "M6 6 18 18M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
