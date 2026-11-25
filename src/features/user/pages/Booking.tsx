import React, { useEffect, useMemo, useState } from "react";
import { useNavigate,Outlet } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Building2, Car, CalendarDays, Check, ClipboardCheck,
  Loader2, MapPin, Navigation, Pencil, Search, Truck, Warehouse, Wrench, Plus,
  X, Phone, Clock, Star, ExternalLink, ChevronLeft, ChevronRight, Sunrise, Sun, Sunset,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useVehicles } from "../queries/useVehicle";
import { useCategories } from "../queries/useCategories";
import { useGarage } from "../queries/useGarages";
import { useSlots } from "../queries/useSlots";
import { useCreateBookingOrder, useVerifyBookingPayment } from "../queries/useBookingPayment";
import type { Category, TimeSlot } from "../interface/bookingInterface";
import { useGeolocation } from "../hooks/useGeolocation";
import MapPicker from "../../../shared/components/MapPicker";
import { useNotifications } from "../../../shared/hook/useNotifications";
import { useGarageDetail } from "../queries/useGarages";
import type { BookingOutletContext } from "./GarageDetailsPage";

/* ------------------------------ types ------------------------------ */

interface Vehicle { id: string; name: string; plateNumber: string; imageUrl: string; type: string }
interface Garage {
  id: string; garageName: string; garageProfileImage?: string;
  formattedAddress?: string; advanceFee: number | null; distanceInKm?: number;
  description?: string; phone?: string; rating?: number; reviewCount?: number;
  workingHours?: string; services?: string[]; images?: string[];
  latitude?: number; longitude?: number;
}
type ServiceMode = "drive-in" | "pickup-drop";
interface LocationValue { latitude: number | null; longitude: number | null; formattedAddress: string }

const navLinks = [
  { label: "Home", href: "/dashboard" },
  { label: "Add Vehicle", href: "/add-vehicle" },
  { label: "My Vehicle", href: "/my-vehicle" },
  { label: "Repair", href: "/booking" },
  { label: "History", href: "/my-bookings" },
];

const heading = { fontFamily: "'Syne', sans-serif" } as const;
const GRADIENT = "linear-gradient(135deg, #3b82f6, #06b6d4)";
const pick = "border-cyan-400/70 bg-cyan-400/[0.07] shadow-[0_0_0_1px_rgba(34,211,238,0.35)]";
const idle = "border-white/[0.08] bg-[#0a0f1e] hover:border-white/25";

const STEPS = [
  { label: "Vehicle", icon: Car },
  { label: "Service", icon: Wrench },
  { label: "Garage", icon: Building2 },
  { label: "Schedule", icon: CalendarDays },
  { label: "Review", icon: ClipboardCheck },
];

const Loading = ({ text }: { text: string }) => (
  <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
    <Loader2 className="h-4 w-4 animate-spin" /> {text}
  </div>
);
const Empty = ({ text }: { text: string }) => (
  <div className="rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center text-sm text-slate-500">{text}</div>
);

function StepTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-white" style={heading}>{title}</h2>
      <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
    </div>
  );
}

/* ------------------------------ stepper ----------------------------- */

function Stepper({ current, valid, onGo }: { current: number; valid: boolean[]; onGo: (i: number) => void }) {
  const canGo = (i: number) => valid.slice(0, i).every(Boolean);
  return (
    <ol className="flex items-center">
      {STEPS.map((s, i) => {
        const done = i < current && valid[i];
        const active = i === current;
        const Icon = s.icon;
        return (
          <React.Fragment key={s.label}>
            <li>
              <button
                type="button"
                disabled={!canGo(i)}
                onClick={() => onGo(i)}
                className="group flex items-center gap-2.5 disabled:cursor-not-allowed"
                aria-current={active ? "step" : undefined}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-slate-400 transition-all ${
                    active ? "border-transparent text-white shadow-lg shadow-blue-500/30"
                    : done ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300"
                    : "border-white/10 bg-[#0a0f1e]"
                  }`}
                  style={active ? { background: GRADIENT } : undefined}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon className="h-4 w-4" />}
                </span>
                <span className={`hidden text-sm font-medium md:block ${active ? "text-white" : done ? "text-slate-300" : "text-slate-500"}`}>
                  {s.label}
                </span>
              </button>
            </li>
            {i < STEPS.length - 1 && (
              <div className="mx-3 h-px flex-1 bg-white/10">
                <div className="h-full bg-cyan-400/60 transition-all duration-500" style={{ width: i < current ? "100%" : "0%" }} />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
}

/* ------------------------------ step 1 ------------------------------ */

function VehicleStep({ vehicles, loading, selectedId, onSelect }: {
  vehicles: Vehicle[]; loading: boolean; selectedId: string | null; onSelect: (id: string) => void;
}) {
  if (loading) return <Loading text="Loading your vehicles…" />;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {vehicles.map((v) => (
        <button key={v.id} type="button" onClick={() => onSelect(v.id)}
          className={`group overflow-hidden rounded-2xl border text-left transition-all ${selectedId === v.id ? pick : idle}`}>
          <div className="relative h-40 bg-white/5">
            {v.imageUrl && <img src={v.imageUrl} alt={v.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1e] to-transparent" />
            {selectedId === v.id && (
              <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-white" style={{ background: GRADIENT }}>
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
            )}
          </div>
          <div className="p-4">
            <p className="truncate text-sm font-semibold text-white">{v.name}</p>
            <p className="mt-0.5 text-xs tracking-wide text-slate-400">{v.plateNumber}</p>
          </div>
        </button>
      ))}
      <a href="/add-vehicle"
        className="flex min-h-[13rem] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 text-slate-400 transition-colors hover:border-cyan-400/50 hover:text-cyan-300">
        <Plus className="h-6 w-6" />
        <span className="text-sm font-medium">Add a vehicle</span>
      </a>
    </div>
  );
}

/* ------------------------------ step 2 ------------------------------ */

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
    const data = await res.json();
    return data.display_name ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

function LocationPicker({ value, onChange }: { value: LocationValue; onChange: (v: LocationValue) => void }) {
  const [resolving, setResolving] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const handleCoordinates = async (coords: { type: string; coordinates: number[] }) => {
    const [lng, lat] = coords.coordinates;
    setResolving(true);
    const address = await reverseGeocode(lat, lng);
    onChange({ latitude: lat, longitude: lng, formattedAddress: address });
    setResolving(false);
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0a0f1e] p-4">
      <p className="mb-3 text-sm font-semibold text-white">Where should we pick it up?</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={value.formattedAddress}
            onChange={(e) => onChange({ ...value, formattedAddress: e.target.value })}
            placeholder="House no, street, area, city…"
            className="w-full rounded-xl border border-white/10 bg-[#060a14] py-3 pl-10 pr-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20" />
        </div>
        <button type="button" onClick={() => setShowMap((s) => !s)}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 px-4 py-3 text-xs font-medium text-cyan-300 hover:bg-white/5">
          <Navigation className="h-4 w-4" /> {showMap ? "Hide map" : "Pin on map"}
        </button>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
        {resolving ? <><Loader2 className="h-3 w-3 animate-spin" /> Resolving address…</> : "Used for both pickup and drop-off."}
      </p>
      {showMap && <div className="mt-4 overflow-hidden rounded-xl border border-white/10"><MapPicker setCoordinates={handleCoordinates} /></div>}
    </div>
  );
}

function ServiceStep({ categories, loading, categoryId, onCategory, mode, onMode, location, onLocation }: {
  categories: Category[]; loading: boolean; categoryId: string | null; onCategory: (id: string) => void;
  mode: ServiceMode | null; onMode: (m: ServiceMode) => void;
  location: LocationValue; onLocation: (v: LocationValue) => void;
}) {
  const modes = [
    { id: "drive-in" as const, title: "Drive-in", desc: "Bring it to the garage", icon: Warehouse },
    { id: "pickup-drop" as const, title: "Pickup & drop", desc: "We collect it from you", icon: Truck },
  ];
  return (
    <div className="space-y-8">
      <div>
        <p className="mb-3 text-sm font-semibold text-white">What needs fixing?</p>
        {loading ? <Loading text="Loading categories…" /> : !categories.length ? <Empty text="No categories available." /> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <button key={c.id} type="button" onClick={() => onCategory(c.id)}
                className={`flex flex-col items-center gap-2.5 rounded-2xl border px-3 py-5 transition-all ${categoryId === c.id ? pick : idle}`}>
                {c.icon ? <img src={c.icon} alt="" className="h-7 w-7 object-contain" /> : <Wrench className="h-7 w-7 text-slate-400" />}
                <span className="text-xs font-medium text-white">{c.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-white">How do you want to get it serviced?</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {modes.map(({ id, title, desc, icon: Icon }) => (
            <button key={id} type="button" onClick={() => onMode(id)}
              className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all ${mode === id ? pick : idle}`}>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${mode === id ? "text-white" : "bg-white/5 text-slate-400"}`}
                style={mode === id ? { background: GRADIENT } : undefined}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="text-xs text-slate-400">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {mode === "pickup-drop" && <LocationPicker value={location} onChange={onLocation} />}
    </div>
  );
}

/* ------------------------------ step 3 ------------------------------ */

function GarageStep({ garages, loading, selectedId, onSelect, onView }: {
  garages: Garage[]; loading: boolean; selectedId: string | null;
  onSelect: (id: string) => void; onView: (id: string) => void;
}) {
  if (loading) return <Loading text="Finding garages near you…" />;
  if (!garages.length) return <Empty text="No garages found nearby for this service yet. Try a different category or location." />;
  return (
    <div className="flex flex-col gap-3">
      {garages.map((g) => {
        const sel = selectedId === g.id;
        return (
          <div key={g.id} className={`flex items-stretch overflow-hidden rounded-2xl border transition-all ${sel ? pick : idle}`}>
            <button type="button" onClick={() => onView(g.id)} aria-label={`View ${g.garageName}`}
              className="relative w-28 shrink-0 bg-white/5 sm:w-44">
              {g.garageProfileImage
                ? <img src={g.garageProfileImage} alt="" className="h-full w-full object-cover" />
                : <div className="flex h-full items-center justify-center text-slate-600"><Building2 className="h-7 w-7" /></div>}
              {sel && (
                <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ background: GRADIENT }}>
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}
            </button>
            <div className="flex min-w-0 flex-1 flex-col gap-1 p-4">
              <p className="truncate text-base font-semibold text-white">{g.garageName}</p>
              {g.formattedAddress && <p className="truncate text-xs text-slate-400">{g.formattedAddress}</p>}
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                {g.distanceInKm !== undefined && (
                  <span className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-slate-300">
                    <MapPin className="h-3 w-3 text-cyan-400" /> {g.distanceInKm} km away
                  </span>
                )}
                  {g.rating != null && (
    <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-2.5 py-1 font-medium text-amber-300">
      <Star className="h-3 w-3 fill-current" /> {g.rating.toFixed(1)}
      <span className="text-amber-300/60">({g.reviewCount})</span>
    </span>
  )}  
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-300">
                  {g.advanceFee !== null ? `₹${g.advanceFee} advance` : "No advance fee"}
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => onView(g.id)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/5">
                  View garage
                </button>
                <button type="button" onClick={() => onSelect(g.id)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition-all ${sel ? "border border-cyan-400/60 bg-cyan-400/10" : "hover:brightness-110"}`}
                  style={sel ? undefined : { background: GRADIENT }}>
                  {sel ? "Selected" : "Select"}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function GarageDrawer({ garage, selected, onSelect, onClose }: {
  garage: Garage; selected: boolean; onSelect: () => void; onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const gallery = [garage.garageProfileImage, ...(garage.images ?? [])].filter(Boolean) as string[];
  const [active, setActive] = useState(0);
  const query = garage.formattedAddress
    ?? (garage.latitude != null && garage.longitude != null ? `${garage.latitude},${garage.longitude}` : garage.garageName);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={garage.garageName}>
      <div className="drawer-fade absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside className="drawer-in absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#080d1a]">
        <div className="relative h-56 shrink-0 bg-white/5">
          {gallery.length
            ? <img src={gallery[active]} alt={garage.garageName} className="h-full w-full object-cover" />
            : <div className="flex h-full items-center justify-center text-slate-600"><Building2 className="h-10 w-10" /></div>}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-transparent to-black/30" />
          <button type="button" onClick={onClose} aria-label="Close" autoFocus
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70">
            <X className="h-4 w-4" />
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="custom-scrollbar flex gap-2 overflow-x-auto px-5 pt-3">
            {gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setActive(i)}
                className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${i === active ? "border-cyan-400" : "border-transparent opacity-60 hover:opacity-100"}`}>
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <div>
            <h3 className="text-xl font-bold text-white" style={heading}>{garage.garageName}</h3>
            {garage.formattedAddress && (
              <p className="mt-1.5 flex items-start gap-1.5 text-sm text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" /> {garage.formattedAddress}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {garage.rating != null && (
                <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-2.5 py-1 font-medium text-amber-300">
                  <Star className="h-3 w-3 fill-current" /> {garage.rating.toFixed(1)}
                  {garage.reviewCount != null && <span className="text-amber-300/60">({garage.reviewCount})</span>}
                </span>
              )}
              {garage.distanceInKm !== undefined && (
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-300">{garage.distanceInKm} km away</span>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0a0f1e] p-4">
            <p className="text-xs text-slate-500">Advance to book</p>
            <p className="mt-0.5 text-2xl font-extrabold text-white" style={heading}>
              {garage.advanceFee !== null ? `₹${garage.advanceFee}` : "No advance fee"}
            </p>
          </div>

          {garage.description && (
            <div>
              <p className="mb-1.5 text-sm font-semibold text-white">About</p>
              <p className="text-sm leading-relaxed text-slate-400">{garage.description}</p>
            </div>
          )}

          {!!garage.services?.length && (
            <div>
              <p className="mb-2 text-sm font-semibold text-white">Services offered</p>
              <div className="flex flex-wrap gap-2">
                {garage.services.map((sv) => (
                  <span key={sv} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300">{sv}</span>
                ))}
              </div>
            </div>
          )}

          {(garage.workingHours || garage.phone) && (
            <div className="space-y-3 text-sm text-slate-300">
              {garage.workingHours && <p className="flex items-center gap-2.5"><Clock className="h-4 w-4 text-slate-500" /> {garage.workingHours}</p>}
              {garage.phone && (
                <a href={`tel:${garage.phone}`} className="flex items-center gap-2.5 hover:text-cyan-300">
                  <Phone className="h-4 w-4 text-slate-500" /> {garage.phone}
                </a>
              )}
            </div>
          )}

          <a href={mapsUrl} target="_blank" rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm font-medium text-cyan-300 transition-colors hover:bg-white/5">
            <ExternalLink className="h-4 w-4" /> Get directions
          </a>
        </div>

        <div className="border-t border-white/10 p-4">
          <button type="button" onClick={onSelect}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-white transition-all ${selected ? "border border-cyan-400/60 bg-cyan-400/10" : "hover:brightness-110"}`}
            style={selected ? undefined : { background: GRADIENT }}>
            {selected ? <><Check className="h-4 w-4" strokeWidth={3} /> Selected · continue</> : "Select this garage"}
          </button>
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------ step 4 ------------------------------ */

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const isSameDay = (a: Date | null, b: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// "09:30 AM" or "14:00" -> 0..23 (null when the format is unknown)
const hourOf = (t: string): number | null => {
  const m = t.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let h = Number(m[1]);
  const ap = m[3]?.toUpperCase();
  if (ap === "PM" && h < 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return h;
};

const PERIODS = [
  { key: "morning", label: "Morning", icon: Sunrise, test: (h: number) => h < 12 },
  { key: "afternoon", label: "Afternoon", icon: Sun, test: (h: number) => h >= 12 && h < 17 },
  { key: "evening", label: "Evening", icon: Sunset, test: (h: number) => h >= 17 },
];

function ScheduleStep({ selectedDate, onSelectDate, slots, loadingSlots, selectedSlotId, onSelectSlot }: {
  selectedDate: Date | null; onSelectDate: (d: Date) => void; slots: TimeSlot[];
  loadingSlots: boolean; selectedSlotId: string | null; onSelectSlot: (id: string) => void;
}) {
  const today = useMemo(() => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; }, []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const cells = useMemo(() => {
    const y = month.getFullYear(), m = month.getMonth();
    const blanks: null[] = Array(new Date(y, m, 1).getDay()).fill(null);
    const days = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1));
    return [...blanks, ...days];
  }, [month]);

  const atCurrentMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const shift = (d: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + d, 1));

  const groups = useMemo(() => {
    const list = PERIODS.map((p) => ({ ...p, items: [] as TimeSlot[] }));
    const other: TimeSlot[] = [];
    slots.forEach((s) => {
      const h = hourOf(s.startTime);
      const g = h === null ? null : list.find((p) => p.test(h));
      (g ? g.items : other).push(s);
    });
    return { list: list.filter((g) => g.items.length), other };
  }, [slots]);

  const availableCount = slots.filter((s) => s.status === "available").length;
  const chosen = slots.find((s) => s.id === selectedSlotId);

  const SlotButton = ({ s }: { s: TimeSlot }) => {
    const off = s.status !== "available", sel = selectedSlotId === s.id;
    return (
      <button type="button" disabled={off} onClick={() => onSelectSlot(s.id)}
        title={s.status === "full" ? "Fully booked" : s.status === "blocked" ? "Blocked by garage" : undefined}
        className={`rounded-xl border py-2.5 text-sm font-medium transition-all ${
          off ? "cursor-not-allowed border-transparent bg-white/[0.03] text-slate-600 line-through"
          : sel ? "border-transparent text-white shadow-lg shadow-blue-500/30"
          : "border-white/10 text-slate-200 hover:border-cyan-400/50 hover:bg-cyan-400/[0.06]"}`}
        style={sel && !off ? { background: GRADIENT } : undefined}>
        {s.startTime}
      </button>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* ---------- calendar ---------- */}
      <div className="self-start rounded-2xl border border-white/[0.08] bg-[#0a0f1e] p-5">
        <div className="mb-5 flex items-center justify-between">
          <p className="text-lg font-bold text-white" style={heading}>
            {month.toLocaleDateString("en-US", { month: "long" })}
            <span className="ml-2 font-medium text-slate-500">{month.getFullYear()}</span>
          </p>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => shift(-1)} disabled={atCurrentMonth} aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-slate-300 transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => shift(1)} aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-slate-300 transition-colors hover:bg-white/5">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 text-center">
          {WEEKDAYS.map((d) => <span key={d} className="py-1 text-xs font-medium text-slate-500">{d}</span>)}
        </div>

        <div className="grid grid-cols-7 gap-y-1.5">
          {cells.map((date, i) => {
            if (!date) return <div key={i} />;
            const disabled = date < today, sel = isSameDay(date, selectedDate), isToday = isSameDay(date, today);
            return (
              <div key={i} className="flex justify-center">
                <button type="button" disabled={disabled} onClick={() => onSelectDate(date)}
                  aria-label={date.toDateString()} aria-pressed={sel}
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full text-sm transition-all sm:h-11 sm:w-11 ${
                    disabled ? "cursor-not-allowed text-slate-700"
                    : sel ? "font-bold text-white shadow-lg shadow-blue-500/30"
                    : "font-medium text-slate-200 hover:bg-white/[0.07]"}`}
                  style={sel ? { background: GRADIENT } : undefined}>
                  {date.getDate()}
                  {isToday && !sel && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-cyan-400" />}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-center gap-4 border-t border-white/5 pt-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyan-400" /> Today</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: GRADIENT }} /> Selected</span>
        </div>
      </div>

      {/* ---------- time slots ---------- */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0a0f1e] p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-bold text-white" style={heading}>
              {selectedDate ? selectedDate.toLocaleDateString("en-US", { weekday: "long" }) : "Available times"}
            </p>
            <p className="mt-0.5 text-sm text-slate-400">
              {selectedDate ? selectedDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "Select a date to see open slots"}
            </p>
          </div>
          {selectedDate && !loadingSlots && slots.length > 0 && (
            <span className="shrink-0 rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
              {availableCount} open
            </span>
          )}
        </div>

        {!selectedDate ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <CalendarDays className="h-8 w-8 text-slate-600" />
            <p className="text-sm text-slate-500">Choose a day on the calendar.</p>
          </div>
        ) : loadingSlots ? <Loading text="Loading slots…" />
          : !slots.length ? <p className="py-12 text-center text-sm text-slate-500">No slots on this day. Try another date.</p>
          : (
            <div className="custom-scrollbar max-h-[22rem] space-y-5 overflow-y-auto pr-1">
              {groups.list.map(({ key, label, icon: Icon, items }) => (
                <div key={key}>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </p>
                  <div className="grid grid-cols-3 gap-2">{items.map((s) => <SlotButton key={s.id} s={s} />)}</div>
                </div>
              ))}
              {groups.other.length > 0 && (
                <div className="grid grid-cols-3 gap-2">{groups.other.map((s) => <SlotButton key={s.id} s={s} />)}</div>
              )}
            </div>
          )}

        {chosen && selectedDate && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-cyan-400/[0.08] px-4 py-3 text-sm text-cyan-200">
            <Check className="h-4 w-4 shrink-0" strokeWidth={3} />
            {selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at {chosen.startTime}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ step 5 ------------------------------ */

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-0.5 break-words text-sm font-medium text-white">{value}</p>
      </div>
      <button type="button" onClick={onEdit} className="flex shrink-0 items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
        <Pencil className="h-3 w-3" /> Edit
      </button>
    </div>
  );
}

/* ------------------------------ page -------------------------------- */

export default function ScheduleRepairPage() {
  const navigate = useNavigate();
  const { logoutuser, user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications(!!user);

  const [step, setStep] = useState(0);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [serviceMode, setServiceMode] = useState<ServiceMode | null>(null);
  const [location, setLocation] = useState<LocationValue>({ latitude: null, longitude: null, formattedAddress: "" });
  const [selectedGarageId, setSelectedGarageId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [viewGarageId, setViewGarageId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const { data: vehicles, isLoading: isLoadingVehicles } = useVehicles();
  const { data: categories, isLoading: isLoadingCategories } = useCategories();
  const createOrderMutation = useCreateBookingOrder();
  const verifyPaymentMutation = useVerifyBookingPayment();

  const isPickup = serviceMode === "pickup-drop";
  const isDriveIn = serviceMode === "drive-in";
  const driveLocation = useGeolocation(isDriveIn);
  const locationSatisfied = !isPickup || location.formattedAddress.trim().length > 0;
  const readyForGarages = Boolean(selectedVehicleId && selectedCategoryId && serviceMode && locationSatisfied);

  const garageFilter = readyForGarages
    ? {
        categoryId: selectedCategoryId!,
        vehicleType: vehicles?.find((v: Vehicle) => v.id === selectedVehicleId)?.type ?? "",
        serviceMode: serviceMode!,
        latitude: isPickup ? location.latitude ?? undefined : driveLocation.latitude ?? undefined,
        longitude: isPickup ? location.longitude ?? undefined : driveLocation.longitude ?? undefined,
      }
    : null;
  const { data: garages, isLoading: isLoadingGarages } = useGarage(garageFilter);
      const { data:garageDetail} = useGarageDetail(viewGarageId)
  useEffect(() => { setSelectedGarageId(null); },
    [selectedVehicleId, selectedCategoryId, serviceMode, location.formattedAddress]);

  const toDateKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const slotFilter = selectedGarageId && selectedDate ? { serviceCenterId: selectedGarageId, date: toDateKey(selectedDate) } : null;
  const { data: slots, isLoading: isLoadingSlots } = useSlots(slotFilter);

  useEffect(() => { setSelectedSlotId(null); }, [selectedGarageId, selectedDate]);

  const canSubmit = Boolean(readyForGarages && selectedGarageId && selectedDate && selectedSlotId);
  const valid = [
    !!selectedVehicleId,
    !!(selectedCategoryId && serviceMode && locationSatisfied),
    !!selectedGarageId,
    !!(selectedDate && selectedSlotId),
    canSubmit,
  ];

  const vehicle = vehicles?.find((v: Vehicle) => v.id === selectedVehicleId);
  const category = categories?.find((c: Category) => c.id === selectedCategoryId);
  const garage = (garages as Garage[] | undefined)?.find((g) => g.id === selectedGarageId);
const viewedGarage = useMemo<Garage | undefined>(() => {
  const base = (garages as Garage[] | undefined)?.find((g) => g.id === viewGarageId);
  if (!base) return undefined;
  if (!garageDetail) return base;         

  const hours = garageDetail.availability
    ? `${garageDetail.availability.workingDays.join(", ")} · ${garageDetail.availability.workingHours.start} - ${garageDetail.availability.workingHours.end}`
    : undefined;

  return {
    ...base,
    images: garageDetail.images,
    services: garageDetail.services.map((s) => s.name),
    workingHours: hours,
    latitude: garageDetail.location?.lat,
    longitude: garageDetail.location?.lng,
  };
}, [garages, viewGarageId, garageDetail]);
  const slot = (slots as TimeSlot[] | undefined)?.find((s) => s.id === selectedSlotId);

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setBookingError(null);
    setSubmitting(true);
    try {
      const order = await createOrderMutation.mutateAsync({
        vehicleId: selectedVehicleId!,
        categoryId: selectedCategoryId!,
        serviceCenterId: selectedGarageId!,
        visitType: serviceMode!,
        pickupLocation: isPickup
          ? { type: "Point", coordinates: [location.longitude!, location.latitude!], formattedAddress: location.formattedAddress }
          : undefined,
        schedule: { date: toDateKey(selectedDate!), slotStartingTime: slot!.startTime, slotEndingTime: slot!.endTime },
        additionalInfo: additionalInfo || undefined,
      });

      const razorpay = new (window as any).Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount * 100,
        currency: "INR",
        name: "Motocline",
        description: "Service booking advance payment",
        order_id: order.razorpayOrderId,
        handler: async (response: any) => {
          try {
            const confirmation = await verifyPaymentMutation.mutateAsync({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            navigate(`/booking-confirmed/${confirmation.id}`);
          } catch {
            setBookingError("Payment succeeded but confirmation failed. Please contact support.");
          } finally {
            setSubmitting(false);
          }
        },
        modal: { ondismiss: () => setSubmitting(false) },
        theme: { color: "#06b6d4" },
      });
      razorpay.open();
    } catch (err: any) {
      setBookingError(err?.response?.data?.message ?? "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  const titles = [
    ["Choose your vehicle", "Which vehicle are we working on?"],
    ["Choose your service", "Tell us what you need and how you'd like it done."],
    ["Choose a garage", "Garages that offer this service for your vehicle."],
    ["Choose a time", `Slots at ${garage?.garageName ?? "your garage"}.`],
    ["Review and pay", "Check the details, then pay the advance to confirm."],
  ];

  const isLast = step === STEPS.length - 1;
  const goNext = () => (isLast ? handleSubmit() : valid[step] && setStep(step + 1));

  return (
    <div className="min-h-screen w-full bg-[#060a14] pb-32" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 9999px; }
        @keyframes stepIn { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
        .step-in { animation: stepIn .35s ease both; }
        @keyframes drawerIn { from { transform: translateX(100%); } to { transform: none; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .drawer-in { animation: drawerIn .3s cubic-bezier(.2,.8,.2,1) both; }
        .drawer-fade { animation: fadeIn .25s ease both; }
        @media (prefers-reduced-motion: reduce) { .step-in, .drawer-in, .drawer-fade { animation: none; } }
      `}</style>

      <Navbar
        links={navLinks}
        userInitials={user?.name?.slice(0, 2).toUpperCase() ?? "?"}
        userName={user?.name ?? ""}
        userEmail={user?.email ?? ""}
        onLogout={logoutuser}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onBellClick={() => navigate("/notifications")}
      />

      <div className="mx-auto max-w-4xl px-4 pt-[104px] sm:px-6">
        <h1 className="mb-8 text-3xl font-extrabold text-white sm:text-4xl" style={heading}>Book a repair</h1>

        <div className="mb-10">
          <Stepper current={step} valid={valid} onGo={setStep} />
        </div>

        <div key={step} className="step-in">
          <StepTitle title={titles[step][0]} subtitle={titles[step][1]} />

          {step === 0 && (
            <VehicleStep vehicles={vehicles ?? []} loading={isLoadingVehicles} selectedId={selectedVehicleId} onSelect={setSelectedVehicleId} />
          )}

          {step === 1 && (
            <ServiceStep
              categories={categories ?? []} loading={isLoadingCategories}
              categoryId={selectedCategoryId} onCategory={setSelectedCategoryId}
              mode={serviceMode}
              onMode={(m) => {
                setServiceMode(m);
                if (m === "drive-in") setLocation({ latitude: null, longitude: null, formattedAddress: "" });
              }}
              location={location} onLocation={setLocation}
            />
          )}

{step === 2 && (
  <GarageStep
    garages={garages ?? []}
    loading={isLoadingGarages}
    selectedId={selectedGarageId}
    onSelect={setSelectedGarageId}
    onView={(id) => navigate(`/booking/garage/${id}`)}
  />
)}

          {step === 3 && (
            <ScheduleStep selectedDate={selectedDate} onSelectDate={setSelectedDate} slots={slots ?? []}
              loadingSlots={isLoadingSlots} selectedSlotId={selectedSlotId} onSelectSlot={setSelectedSlotId} />
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0a0f1e] px-5 md:col-span-3">
                <div className="divide-y divide-white/5">
                  <ReviewRow label="Vehicle" value={vehicle ? `${vehicle.name} · ${vehicle.plateNumber}` : "-"} onEdit={() => setStep(0)} />
                  <ReviewRow label="Service" value={`${category?.name ?? "-"} · ${isPickup ? "Pickup & drop" : "Drive-in"}`} onEdit={() => setStep(1)} />
                  {isPickup && <ReviewRow label="Pickup address" value={location.formattedAddress} onEdit={() => setStep(1)} />}
                  <ReviewRow label="Garage" value={garage?.garageName ?? "-"} onEdit={() => setStep(2)} />
                  <ReviewRow
                    label="Date and time"
                    value={selectedDate && slot ? `${selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}, ${slot.startTime}` : "-"}
                    onEdit={() => setStep(3)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 md:col-span-2">
                <div className="rounded-2xl border border-white/[0.08] bg-[#0a0f1e] p-5">
                  <p className="text-xs text-slate-500">Advance to pay now</p>
                  <p className="mt-1 text-3xl font-extrabold text-white" style={heading}>
                    {garage?.advanceFee != null ? `₹${garage.advanceFee}` : "₹0"}
                  </p>
                </div>
                <div>
                  <label htmlFor="notes" className="mb-2 block text-sm font-semibold text-white">
                    Notes for the garage <span className="font-normal text-slate-500">(optional)</span>
                  </label>
                  <textarea id="notes" value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)} rows={5}
                    placeholder="E.g. Grinding noise from the front left wheel when braking…"
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#0a0f1e] p-4 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

    <Outlet
  context={{
    garages: (garages as Garage[] | undefined) ?? [],
    categoryId: selectedCategoryId,
    selectedGarageId,
    onSelectGarage: setSelectedGarageId,
  } satisfies BookingOutletContext}
/>

      {/* Action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#060a14]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
          {bookingError && <p className="mb-2 text-sm text-red-400">{bookingError}</p>}
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0 || submitting}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 disabled:invisible">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button type="button" onClick={goNext} disabled={!valid[step] || submitting}
              className="ml-auto flex min-w-[10rem] items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ background: GRADIENT }}>
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</>
                : isLast ? "Pay advance & book" : <>Continue <ArrowRight className="h-4 w-4" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}