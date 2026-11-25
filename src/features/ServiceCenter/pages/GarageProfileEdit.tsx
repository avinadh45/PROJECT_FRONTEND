import { useEffect, useState,useRef } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { fetchMyGarageProfile, updateGarageProfile } from "../services/ServiceCenterService";
import { reverseGeocode } from "../../../shared/utils/reverseGeocode";
import MapPicker from "../../../shared/components/MapPicker";

const heading: CSSProperties = { fontFamily: "'Syne', sans-serif" };
const body: CSSProperties = { fontFamily: "'DM Sans', sans-serif" };

interface FormValues {
  garageName: string;
  ownerName: string;
  phone: string;
  formattedAddress: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;
type LatLng = { lat: number; lng: number };

// keep these rules identical to the backend Zod schema
function validate(v: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (v.garageName.trim().length < 2) errors.garageName = "Garage name must be at least 2 characters";
  if (v.ownerName.trim().length < 2) errors.ownerName = "Owner name must be at least 2 characters";
  if (!/^[6-9]\d{9}$/.test(v.phone.trim())) errors.phone = "Enter a valid 10-digit mobile number";
  if (v.formattedAddress.trim().length > 200) errors.formattedAddress = "Address is too long (max 200 characters)";
  return errors;
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-blue-400/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

const Field = ({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) => (
  <div>
    <label
      className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400/80"
      style={body}
    >
      {label}
    </label>
    {children}
    {error ? (
      <p className="mt-1.5 text-xs text-red-400" style={body}>{error}</p>
    ) : hint ? (
      <p className="mt-1.5 text-xs text-slate-500" style={body}>{hint}</p>
    ) : null}
  </div>
);

export default function GarageProfileEdit() {
  const navigate = useNavigate();
  const [initial, setInitial] = useState<FormValues | null>(null);
  const [values, setValues] = useState<FormValues>({
    garageName: "",
    ownerName: "",
    phone: "",
    formattedAddress: "",
  });
  const [initialLocation, setInitialLocation] = useState<LatLng | null>(null);
  const [location, setLocation] = useState<LatLng | null>(null);
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMyGarageProfile()
      .then((dto) => {
        const loaded: FormValues = {
          garageName: dto.garageName,
          ownerName: dto.ownerName,
          phone: dto.phone,
          formattedAddress: dto.formattedAddress ?? "",
        };
        setInitial(loaded);
        setValues(loaded);
        setEmail(dto.email);

        const coords = dto.location?.coordinates;
        if (coords && coords.length === 2) {
          const loc = { lat: coords[1], lng: coords[0] };   // stored as [lng, lat]
          setInitialLocation(loc);
          setLocation(loc);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const locationChanged =
    location?.lat !== initialLocation?.lat || location?.lng !== initialLocation?.lng;

  const isDirty =
    (initial !== null && JSON.stringify(initial) !== JSON.stringify(values)) || locationChanged;

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setServerError("");
  };

  const geocodeReq = useRef(0) 

  const handleMapPick = async(lat:number,lng:number)=>{

   setLocation({ lat, lng }); 
    setServerError("")

    const reqId = ++geocodeReq.current; 
    const address = await reverseGeocode(lat,lng) 
    if(reqId !== geocodeReq.current) return 
    if(address) {
      setValues((prev)=> ({...prev, formattedAddress: address.slice(0, 200)}))
      setErrors((prev)=> ({ ...prev, formattedAddress:undefined}))
    }
  }

  //   lat,
  //   lng,
  //   address,
  // }: {
  //   lat: number;
  //   lng: number;
  //   address?: string;
  // }) => {
  //   setLocation({ lat, lng });
  //   if (address) {
  //     setValues((prev) => ({ ...prev, formattedAddress: address.slice(0, 200) }));
  //     setErrors((prev) => ({ ...prev, formattedAddress: undefined }));
  //   }
  //   setServerError("");
  // };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    setSaving(true);
    setServerError("");
    try {
      await updateGarageProfile({
        garageName: values.garageName.trim(),
        ownerName: values.ownerName.trim(),
        phone: values.phone.trim(),
        formattedAddress: values.formattedAddress.trim(),
        // send coordinates only when the pin actually moved
        ...(locationChanged && location
          ? { latitude: location.lat, longitude: location.lng }
          : {}),
      });
      navigate("/service-center/garage");
    } catch (err: any) {
      setServerError(err.response?.data?.message ?? "Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-[60vh]" />;

  return (
    <div className="text-white" style={body}>
      <main className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="flex items-center gap-3 py-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <h1 className="text-lg font-bold tracking-tight text-white" style={heading}>
            Edit Garage Profile
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
        >
          <Field label="Garage name" error={errors.garageName}>
            <input
              className={inputClass}
              value={values.garageName}
              onChange={(e) => handleChange("garageName", e.target.value)}
            />
          </Field>

          <Field label="Owner name" error={errors.ownerName}>
            <input
              className={inputClass}
              value={values.ownerName}
              onChange={(e) => handleChange("ownerName", e.target.value)}
            />
          </Field>

          <Field label="Phone" error={errors.phone}>
            <input
              className={inputClass}
              inputMode="numeric"
              maxLength={10}
              value={values.phone}
              onChange={(e) => handleChange("phone", e.target.value.replace(/\D/g, ""))}
            />
          </Field>

          <Field
  label="Garage location"
  hint="Click on the map to move your garage pin. Customers find you by this location."
>
  <div className="relative z-0 overflow-hidden rounded-xl border border-white/10">
    <MapPicker
      initialPosition={initialLocation}
      setCoordinates={({ coordinates }) => handleMapPick(coordinates[1], coordinates[0])}
    />
  </div>
</Field>

          <Field
            label="Address"
            error={errors.formattedAddress}
            hint="Filled in from the map. You can adjust the wording."
          >
            <textarea
              className={`${inputClass} min-h-[88px] resize-none`}
              maxLength={200}
              value={values.formattedAddress}
              onChange={(e) => handleChange("formattedAddress", e.target.value)}
            />
          </Field>

          <Field label="Email" hint="Your email is your login and can't be changed here.">
            <input className={inputClass} value={email} disabled />
          </Field>

          {serverError && (
            <p className="rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm text-red-300">
              {serverError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !isDirty}
              className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}