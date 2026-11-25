import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Navigate, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { ArrowLeft, Building2, Check, Clock, ExternalLink, Loader2, MapPin, Star } from "lucide-react";
import GarageReviews from "../../../shared/components/GarageReviews";
import { useGarageDetail } from "../queries/useGarages";
import { getOffDays } from "../../../shared/utils/mapGarageProfile";

const heading: CSSProperties = { fontFamily: "'Syne', sans-serif" };
const GRADIENT = "linear-gradient(135deg, #3b82f6, #06b6d4)";
const card = "rounded-2xl border border-white/[0.08] bg-[#0a0f1e]";

export interface BookingOutletContext {
  garages: { id: string; garageName: string; advanceFee: number | null; distanceInKm?: number }[];
  categoryId: string | null;
  selectedGarageId: string | null;
  onSelectGarage: (id: string) => void;
}

const Eyebrow = ({ children }: { children: string }) => (
  <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400/80">{children}</h3>
);

export default function GarageDetailsPage() {
  const navigate = useNavigate();
  const { garageId } = useParams();
  const ctx = useOutletContext<BookingOutletContext>();
  const listItem = ctx.garages.find((g) => g.id === garageId);

  const { data: detail, isLoading, isError } = useGarageDetail(listItem ? garageId ?? null : null);
  const [active, setActive] = useState(0);
  const reviewsRef = useRef<HTMLElement | null>(null);

  const goBack = useCallback(() => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/booking", { replace: true });
  }, [navigate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && goBack();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [goBack]);

  if (!ctx.categoryId || !listItem) return <Navigate to="/booking" replace />;

  const selected = ctx.selectedGarageId === listItem.id;
  const workingDays = detail?.availability?.workingDays ?? [];
  const offDays = getOffDays(workingDays);
  const images = detail?.images ?? [];
  const services = [...(detail?.services ?? [])].sort(
    (a, b) => Number(b.serviceId === ctx.categoryId) - Number(a.serviceId === ctx.categoryId),
  );
  const mapsUrl = detail?.location
    ? `https://www.google.com/maps/search/?api=1&query=${detail.location.lat},${detail.location.lng}`
    : undefined;

  const handleSelect = () => {
    ctx.onSelectGarage(listItem.id);
    goBack();
  };

  const scrollToReviews = () =>
    reviewsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#060a14]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="mx-auto max-w-4xl px-4 pb-28 pt-[96px] sm:px-6">
        <button
          type="button"
          onClick={goBack}
          className="mb-5 inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to garages
        </button>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-24 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading garage details…
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.06] px-6 py-10 text-center text-sm text-red-300">
            Could not load this garage. It may no longer be available.
          </div>
        )}

        {detail && (
          <div className="space-y-8">
            {/* Photos */}
            <div>
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                {images.length ? (
                  <img
                    src={images[active] ?? images[0]}
                    alt={detail.garageName}
                    className="h-64 w-full object-cover sm:h-80"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center text-slate-600 sm:h-80">
                    <Building2 className="h-10 w-10" />
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex gap-2">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActive(i)}
                      className={`h-16 w-24 overflow-hidden rounded-xl border-2 ${
                        i === active ? "border-cyan-400" : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Header */}
            <div>
              <h1 className="text-3xl font-extrabold text-white" style={heading}>
                {detail.garageName}
              </h1>
              {detail.formattedAddress && (
                <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-400">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" /> {detail.formattedAddress}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
                {listItem.distanceInKm !== undefined && (
                  <span className="rounded-full bg-white/5 px-3 py-1.5">{listItem.distanceInKm} km away</span>
                )}
                {detail.rating != null && (
                  <button
                    type="button"
                    onClick={scrollToReviews}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-400/10 px-3 py-1.5 font-medium text-amber-300 transition-colors hover:bg-amber-400/20"
                  >
                    <Star className="h-3.5 w-3.5 fill-current" /> {detail.rating.toFixed(1)}
                    <span className="text-amber-300/60">({detail.reviewCount ?? 0})</span>
                  </button>
                )}
                {detail.availability && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
                    <Clock className="h-3.5 w-3.5 text-cyan-300" />
                    {detail.availability.workingHours.start} - {detail.availability.workingHours.end}
                  </span>
                )}
              </div>
            </div>

            {/* Advance fee */}
            <div className={`${card} p-5`}>
              <p className="text-xs text-slate-500">Advance to book</p>
              <p className="mt-1 text-3xl font-extrabold text-white" style={heading}>
                {listItem.advanceFee !== null ? `₹${listItem.advanceFee}` : "No advance fee"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {/* Working days */}
              {workingDays.length > 0 && (
                <section>
                  <Eyebrow>Working days</Eyebrow>
                  <div className={`${card} space-y-1 p-4 text-sm`}>
                    <p className="text-slate-200">{workingDays.join(", ")}</p>
                    {offDays.length > 0 && <p className="text-red-300">Closed: {offDays.join(", ")}</p>}
                  </div>
                </section>
              )}

              {/* Vehicle types */}
              {detail.vehicleTypes.length > 0 && (
                <section>
                  <Eyebrow>Vehicles handled</Eyebrow>
                  <div className="flex flex-wrap gap-2">
                    {detail.vehicleTypes.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-xs text-cyan-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Services */}
            <section>
              <Eyebrow>Services offered</Eyebrow>
              <ul className="space-y-2">
                {services.map((s) => {
                  const isYours = s.serviceId === ctx.categoryId;
                  return (
                    <li
                      key={s.serviceId}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                        isYours ? "border-cyan-400/40 bg-cyan-500/[0.07]" : "border-white/10 bg-white/[0.03]"
                      }`}
                    >
                      {s.icon && <img src={s.icon} alt="" className="h-5 w-5 object-contain" />}
                      <span className="flex-1 text-sm text-slate-200">{s.name}</span>
                      {isYours && (
                        <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                          Your service
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Location */}
            {detail.location && (
              <section>
                <Eyebrow>Location</Eyebrow>
                <div className="relative z-0 overflow-hidden rounded-2xl border border-white/10">
                  <MapContainer
                    center={[detail.location.lat, detail.location.lng]}
                    zoom={15}
                    dragging={false}
                    scrollWheelZoom={false}
                    doubleClickZoom={false}
                    zoomControl={false}
                    style={{ height: "240px", width: "100%" }}
                  >
                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[detail.location.lat, detail.location.lng]} />
                  </MapContainer>
                </div>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm font-medium text-cyan-300 transition-colors hover:bg-white/5"
                  >
                    <ExternalLink className="h-4 w-4" /> Get directions
                  </a>
                )}
              </section>
            )}

            {/* Reviews */}
            <section ref={reviewsRef} className="scroll-mt-24">
              <Eyebrow>{`Reviews${detail.reviewCount ? ` (${detail.reviewCount})` : ""}`}</Eyebrow>
              <GarageReviews serviceCenterId={listItem.id} />
            </section>
          </div>
        )}
      </div>

      {/* Select bar */}
      <div className="fixed inset-x-0 bottom-0 border-t border-white/10 bg-[#060a14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={goBack}
            className="rounded-xl border border-white/10 px-5 py-3.5 text-sm font-medium text-slate-300 hover:bg-white/5"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleSelect}
            className={`ml-auto flex min-w-[12rem] items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold text-white transition-all ${
              selected ? "border border-cyan-400/60 bg-cyan-400/10" : "hover:brightness-110"
            }`}
            style={selected ? undefined : { background: GRADIENT }}
          >
            {selected ? (
              <>
                <Check className="h-4 w-4" strokeWidth={3} /> Selected · continue
              </>
            ) : (
              "Select this garage"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}