import { memo, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowLeft,
  Bike,
  Bus,
  Camera,
  Car,
  ChevronRight,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Settings2,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import GarageReviews from "../../../shared/components/GarageReviews";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type VehicleKind = "car" | "bike" | "truck" | "bus";

export interface GarageProfile {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  workingDays: string;
  workingHours: string;
  offDays: string;
  bannerImages: [string?, string?];
  vehicleTypes: string[];
  services: { id: string; name: string; icon?: string }[];
  rating?: number;
  reviewCount: number;
}

interface BannerProps {
  garage: GarageProfile;
  onEdit: () => void;
  onUploadImages: (files: File[]) => void;
  uploading: boolean;
}

function vehicleIcon(label: string): LucideIcon {
  const l = label.toLowerCase();
  if (l.includes("bike") || l.includes("two")) return Bike;
  if (l.includes("truck")) return Truck;
  if (l.includes("bus")) return Bus;
  return Car;
}

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */

const heading: CSSProperties = { fontFamily: "'Syne', sans-serif" };
const body: CSSProperties = { fontFamily: "'DM Sans', sans-serif" };

const card = "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm";
const subRow =
  "flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3";

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <h2
    className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400/80"
    style={body}
  >
    {children}
  </h2>
);

const IconChip = ({ Icon, iconUrl }: { Icon: LucideIcon; iconUrl?: string }) => (
  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-400/20 bg-blue-500/10 text-blue-400">
    {iconUrl ? (
      <img src={iconUrl} alt="" className="h-5 w-5 object-contain" />
    ) : (
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
    )}
  </span>
);

const RatingSummary = ({
  rating,
  reviewCount,
}: {
  rating?: number;
  reviewCount: number;
}) => {
  if (rating == null || reviewCount === 0) return null;
  return (
    <div className={`${card} flex items-center gap-4 p-4`}>
      <span className="text-4xl font-extrabold text-white" style={heading}>
        {rating.toFixed(1)}
      </span>
      <div>
        <div className="flex gap-0.5 text-amber-300">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={`h-4 w-4 ${n <= Math.round(rating) ? "fill-current" : "opacity-30"}`}
            />
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-500" style={body}>
          Based on {reviewCount} review{reviewCount === 1 ? "" : "s"}
        </p>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Top bar (back + title only; the layout already has bell/avatar)     */
/* ------------------------------------------------------------------ */

const TopBar = memo(({ onBack }: { onBack: () => void }) => (
  <div className="flex items-center gap-3 py-4">
    <button
      type="button"
      onClick={onBack}
      aria-label="Go back"
      className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
    >
      <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
    </button>
    <h1 className="text-lg font-bold tracking-tight text-white" style={heading}>
      Garage Profile
    </h1>
  </div>
));
TopBar.displayName = "TopBar";

/* ------------------------------------------------------------------ */
/* Cover banner (single full-width image)                              */
/* ------------------------------------------------------------------ */

const BannerTile = ({ src, alt, tone }: { src?: string; alt: string; tone: string }) =>
  src ? (
    <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
  ) : (
    <div className="h-full w-full" style={{ background: tone }} aria-hidden="true" />
  );

const Banner = memo(({ garage, onEdit, onUploadImages, uploading }: BannerProps) => {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10">
      <div className="h-56 sm:h-64 md:h-72">
        <BannerTile
          src={garage.bannerImages[0]}
          alt={`${garage.name} workshop`}
          tone="linear-gradient(135deg,#0f1b3d 0%,#14315f 55%,#0b4a63 100%)"
        />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a14] via-[#060a14]/55 to-transparent" />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []).slice(0, 1);
          if (files.length) onUploadImages(files);
          e.target.value = "";
        }}
      />

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-medium text-white backdrop-blur transition-colors hover:bg-black/60 disabled:opacity-60"
        style={body}
      >
        <Camera className="h-4 w-4" strokeWidth={1.75} />
        {uploading ? "Uploading..." : "Change photo"}
      </button>

      <button
        type="button"
        onClick={onEdit}
        className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-400"
        style={body}
      >
        <Pencil className="h-4 w-4" strokeWidth={1.75} />
        Edit Profile
      </button>

      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
        <h2
          className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl"
          style={heading}
        >
          {garage.name}
        </h2>
        <div
          className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-300/80"
          style={body}
        >
          <span>Owner: {garage.ownerName}</span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
            {garage.phone}
          </span>
        </div>
      </div>
    </section>
  );
});
Banner.displayName = "Banner";

/* ------------------------------------------------------------------ */
/* Left column                                                         */
/* ------------------------------------------------------------------ */

const ContactCard = memo(({ garage }: { garage: GarageProfile }) => (
  <section>
    <Eyebrow>Contact Information</Eyebrow>
    <div className={`${card} space-y-3 p-4`}>
      <div className={subRow}>
        <IconChip Icon={Mail} />
        <div className="min-w-0">
          <p className="text-xs text-slate-500" style={body}>
            Email
          </p>
          <p className="truncate text-sm text-slate-200" style={body}>
            {garage.email}
          </p>
        </div>
      </div>
      <div className={subRow}>
        <IconChip Icon={MapPin} />
        <div className="min-w-0">
          <p className="text-xs text-slate-500" style={body}>
            Address
          </p>
          <p className="text-sm leading-snug text-slate-200" style={body}>
            {garage.address || "Not added yet"}
          </p>
        </div>
      </div>
    </div>
  </section>
));
ContactCard.displayName = "ContactCard";

const WalletRow = memo(({ onOpen }: { onOpen: () => void }) => (
  <button
    type="button"
    onClick={onOpen}
    className={`${card} group flex w-full items-center gap-3 p-4 text-left transition-colors hover:border-blue-400/30 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400`}
  >
    <IconChip Icon={Wallet} />
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-semibold text-white" style={body}>
        Wallet
      </span>
      <span className="block text-xs text-slate-500" style={body}>
        Manage payments and rewards
      </span>
    </span>
    <ChevronRight
      className="h-5 w-5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-400"
      strokeWidth={1.75}
    />
  </button>
));
WalletRow.displayName = "WalletRow";

/* ------------------------------------------------------------------ */
/* Right column                                                        */
/* ------------------------------------------------------------------ */

const WorkingCard = memo(({ garage }: { garage: GarageProfile }) => (
  <section>
    <Eyebrow>Working Information</Eyebrow>
    <div className={`${card} space-y-3 p-4`}>
      <div className={`${subRow} justify-between gap-4`} style={body}>
        <span className="text-sm font-medium text-slate-200">
          {garage.workingDays || "Not set"}
        </span>
        <span className="text-sm text-slate-400">{garage.workingHours}</span>
      </div>
      {garage.offDays.length > 0 && (
        <div
          className="flex items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3"
          style={body}
        >
          <span className="text-sm font-medium text-red-300">{garage.offDays}</span>
          <span className="text-xs font-semibold tracking-wider text-red-400">CLOSED</span>
        </div>
      )}
    </div>
  </section>
));
WorkingCard.displayName = "WorkingCard";

const VehicleTypes = memo(({ types }: { types: string[] }) => (
  <section>
    <Eyebrow>Vehicle Types Handled</Eyebrow>
    {types.length === 0 ? (
      <p className="text-sm text-slate-500" style={body}>
        No vehicle types added yet
      </p>
    ) : (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {types.map((t) => {
          const Icon = vehicleIcon(t);
          return (
            <div key={t} className={`${card} flex flex-col items-center gap-2.5 px-3 py-4`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-blue-400/25 bg-blue-500/10 text-cyan-300">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span className="text-center text-xs font-medium text-slate-300" style={body}>
                {t}
              </span>
            </div>
          );
        })}
      </div>
    )}
  </section>
));
VehicleTypes.displayName = "VehicleTypes";

const ServicesList = memo(({ services }: { services: GarageProfile["services"] }) => (
  <section>
    <Eyebrow>Offered Services</Eyebrow>
    {services.length === 0 ? (
      <p className="text-sm text-slate-500" style={body}>
        No services added yet
      </p>
    ) : (
      <ul className="space-y-2.5">
        {services.map((s) => (
          <li key={s.id} className={`${subRow} ${card}`}>
            <IconChip Icon={Settings2} iconUrl={s.icon} />
            <span className="text-sm text-slate-200" style={body}>
              {s.name}
            </span>
          </li>
        ))}
      </ul>
    )}
  </section>
));
ServicesList.displayName = "ServicesList";

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

const ReviewsSection = memo(({ garage }: { garage: GarageProfile }) => (
  <section className="mt-10">
    <Eyebrow>Customer Reviews</Eyebrow>
    <div className="space-y-3">
      <RatingSummary rating={garage.rating} reviewCount={garage.reviewCount} />
      <GarageReviews
        serviceCenterId={garage.id}
        emptyText="No reviews yet. Customer reviews appear here after completed services."
      />
    </div>
  </section>
));
ReviewsSection.displayName = "ReviewsSection";

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

const Footer = () => (
  <footer className="mt-14 border-t border-white/5 py-8 text-center" style={body}>
    <p className="text-xs text-slate-600">
      © {new Date().getFullYear()} Motocline. All rights reserved.
    </p>
    <nav className="mt-2 flex items-center justify-center gap-5 text-xs text-slate-600">
      {["Privacy Policy", "Terms of Service", "Support Center"].map((l) => (
        <a
          key={l}
          href="#"
          className="transition-colors hover:text-slate-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          {l}
        </a>
      ))}
    </nav>
  </footer>
);

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

interface GarageProfilePageProps {
  garage: GarageProfile;
  onBack?: () => void;
  onEdit?: () => void;
  onOpenWallet?: () => void;
  onUploadImages: (files: File[]) => void;
  uploading?: boolean;
}

const GarageProfilePage = ({
  garage,
  onBack = () => window.history.back(),
  onEdit = () => {},
  onOpenWallet = () => {},
  onUploadImages,
  uploading = false,
}: GarageProfilePageProps) => (
  <div className="text-white" style={body}>
    <main className="relative mx-auto max-w-6xl px-4 sm:px-6">
      <TopBar onBack={onBack} />
      <Banner
        garage={garage}
        onEdit={onEdit}
        onUploadImages={onUploadImages}
        uploading={uploading}
      />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <ContactCard garage={garage} />
          <WalletRow onOpen={onOpenWallet} />
        </div>

        <div className="space-y-8">
          <WorkingCard garage={garage} />
          <VehicleTypes types={garage.vehicleTypes} />
          <ServicesList services={garage.services} />
        </div>
      </div>

      <ReviewsSection garage={garage} />

      <Footer />
    </main>
  </div>
);

export default GarageProfilePage;