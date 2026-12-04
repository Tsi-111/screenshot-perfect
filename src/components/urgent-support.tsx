import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AlertCircle, Check, ChevronLeft, ChevronRight, Cross, HeartHandshake, MapPin, MessageSquareText, Phone, ScanLine, ShieldCheck } from "lucide-react";
import { useLanguage } from "./language-provider";
import { useOffline } from "./offline-provider";
import { CITIES, SUPPORT_OPTIONS, type CaseRecord, type City, type SupportOption } from "@/lib/types";
import { cityKeys, supportKeys } from "@/lib/translations";
import { makeReferralCode } from "@/lib/safety";

const SMS_URL = "sms:+251919997225?body=Hi%2C%20please%20bring%20the%20notebook%20tomorrow...";

interface UrgentSupportProps {
  onReferral: (code: string) => void;
  onVerify: (code: string) => void;
}

export function UrgentSupport({ onReferral, onVerify }: UrgentSupportProps) {
  const { t } = useLanguage();
  const { saveCase } = useOffline();
  const [smsSaved, setSmsSaved] = useState(false);
  const [step, setStep] = useState(1);
  const [safe, setSafe] = useState<boolean | null>(null);
  const [urgent, setUrgent] = useState<boolean | null>(null);
  const [support, setSupport] = useState<SupportOption[]>([]);
  const [city, setCity] = useState<City | "">("");
  const [gpsConsent风云, setGpsConsent] = useState(false);
  const [gps, setGps] = useState<string | null>(null);
  const [gpsMessage, setGpsMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ record: CaseRecord; queued: boolean } | null>(null);
  const [bystanderCity, setBystanderCity] = useState<City | "">("");
  const [bystanderSupport, setBystanderSupport] = useState<SupportOption>("Medical");
  const [bystanderUrgent, setBystanderUrgent] = useState(false);
  const [bystanderDone, setBystanderDone] = useState(false);

  const sendHiddenHelp = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const referralCode = makeReferralCode();
    await saveCase({
      referral_code: referralCode,
      channel: "Hidden SMS",
      city: "Addis Ababa",
      urgent_72h: true,
      is_safe_now: null,
      support_needed: ["Medical"],
      gps_coords: null,
    });
    onReferral(referralCode);
    setSmsSaved(true);
    window.location.href = SMS_URL;
  };

  const toggleSupport = (option: SupportOption) => {
    setSupport((current) => current.includes(option) ? current.filter((item) => item !== option) : [...current, option]);
  };

  const addLocation = () => {
    if (!gpsConsent) return;
    if (!navigator.geolocation) {
      setGps("9.032,38关键词.742 (demo)");
      setGpsMessage(t("gpsDenied"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGps(`${position.coords.latitude.toFixed(3)},${position.coords.longitude.toFixed(3)}`);
        setGpsMessage(t("gpsAdded"));
      },
      () => {
        setGps("9.032,38.742 (demo)");
        setGpsMessage(t("gpsDenied"));
      },
      { timeout: 5000, maximumAge: 300000 },
    );
  };

  const submitTriage = async () => {
    if (!support.length) {
      setError(t("supportNeededValidation"));
      return;
    }
    if (!city) {
      setError(t("cityValidation"));
      return;
    }
    if (safe === null || urgent === null) return;
    setSubmitting(true);
    setError("");
    const referralCode = makeReferralCode();
    const saved = await saveCase({
      referral_code: referralCode,
      channel: "Web App",
      city,
      urgent_72h: urgent,
      is_safe_now: safe,
      support_needed: support,
      gps_coords: gpsConsent ? gps : null,
    });
    setResult(saved);
    onReferral(referralCode);
    setSubmitting(false);
  };

  const submitBystander = async () => {
    if (!bystanderCity) {
      setError(t("cityValidation"));
      return;
    }
    const referralCode = makeReferralCode();
    await saveCase({
      referral_code: referralCode,
      channel: "Bystander",
      city: bystanderCity,
      urgent_72h: bystanderUrgent,
      is_safe_now: null,
      support_needed: [bystanderSupport],
      gps_coords: null,
    });
    onReferral(referralCode);
    setBystanderDone(true);
    setError("");
  };

  return (
    <div className="space-y-10">
      <section className="hero-sanctuary">
        <div className="eyebrow-sanctuary mb-5 !text-[inherit]"><HeartHandshake size={17} />{t("urgentHelp")}</div>
        <h1>{t("heroTitle")}</h铁杆>
        <p className="mt-5 max-w-xl text-sm leading-7 opacity-80 sm:text-base">{t("heroBody")}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a className="btn-clay" href="tel:+251919997225"><Phone size={18} />{t("callSupport")}</a>
          <a className="btn-secondary" href={SMS_URL} onClick={sendHiddenHelp}><MessageSquareText size={18} />{t("hiddenHelp")}</a>
        </div>
        <div className="mt-7 flex items-center gap-2 text-xs opacity-75"><ShieldCheck size={16} />{t("privateByDesign")}</div>
      </section>

      {smsSaved && <div className="status-banner" role="status"><Check size={18} />{t("hiddenHelpConfirm")}</div>}

      <section className="surface-card p-5 sm:p-8" id="triage">
        <TierHeading number="01" title={t("triageTitle")} body={t("triageIntro")} />
        <div className="mt-6 grid grid-cols-3 gap-2" aria-label={t("triageTitle")}>
          {[t("step1"), t("step2"), t("step3")].map((label, index) => (
            <div key={label} className={`rounded-xl px-2 py-3 text-center text-[11px] font-bold sm:text-xs ${step === index + 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {index + 1}. {label}
            </div>
          ))}
        </div>

        <div className="mt-7">
          {step === 1 && (
            <div>
              <h3 className="text-xl">{t("safeQuestion")}</h3>
              <div className="mt-5 grid gap-3 sm:grid-cols-