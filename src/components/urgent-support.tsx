import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AlertCircle, Check, ChevronLeft, ChevronRight, HeartHandshake, MapPin, MessageSquareText, Phone, ScanLine, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const [gpsConsent, setGpsConsent] = useState(false);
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
      setGps("9.032,38.742 (demo)");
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
    setResult({ record: saved.value, queued: saved.queued });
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
        <h1>{t("heroTitle")}</h1>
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
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Button variant="outline" className="h-auto min-h-12 whitespace-normal" aria-pressed={safe === true} onClick={() => setSafe(true)}>{t("safeYes")}</Button>
                <Button variant="outline" className="h-auto min-h-12 whitespace-normal" aria-pressed={safe === false} onClick={() => setSafe(false)}>{t("safeNo")}</Button>
              </div>
              {safe === false && <div className="warning-banner mt-4"><AlertCircle size={20} /><a href="tel:+251919997225">{t("callSupport")}</a></div>}
            </div>
          )}
          {step === 2 && (
            <div>
              <h3 className="text-xl">{t("recentQuestion")}</h3>
              <div className="mt-5 flex gap-3">
                <Button variant="outline" aria-pressed={urgent === true} onClick={() => setUrgent(true)}>{t("yes")}</Button>
                <Button variant="outline" aria-pressed={urgent === false} onClick={() => setUrgent(false)}>{t("no")}</Button>
              </div>
              {urgent && <div className="mt-5 border-l-4 border-clay bg-clay-soft p-5">
                <h3>{t("medicalWindowTitle")}</h3>
                <p className="mt-2 text-sm">{t("medicalWindowBody")}</p>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
                  <li>{t("medicalFree")}</li><li>{t("medicalHiv")}</li><li>{t("medicalContraception")}</li>
                </ul>
              </div>}
            </div>
          )}
          {step === 3 && !result && (
            <div className="space-y-6">
              <fieldset>
                <legend className="text-xl">{t("supportQuestion")}</legend>
                <div className="mt-4 flex flex-wrap gap-3">{SUPPORT_OPTIONS.map((option) => <label key={option} className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm"><input type="checkbox" checked={support.includes(option)} onChange={() => toggleSupport(option)} />{t(supportKeys[option])}</label>)}</div>
              </fieldset>
              <label className="block text-sm">{t("cityQuestion")}<select className="field-sanctuary mt-2" value={city} onChange={(event) => { const selected = CITIES.find((item) => item === event.target.value); setCity(selected ?? ""); }}><option value="">{t("selectCity")}</option>{CITIES.map((item) => <option key={item} value={item}>{t(cityKeys[item])}</option>)}</select></label>
              <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={gpsConsent} onChange={(event) => { setGpsConsent(event.target.checked); if (!event.target.checked) { setGps(null); setGpsMessage(""); } }} />{t("gpsLabel")}</label>
              <Button variant="outline" disabled={!gpsConsent} className="h-auto min-h-11 whitespace-normal" onClick={addLocation}><MapPin />{t("gpsButton")}</Button>
              {gpsMessage && <p role="status" className="text-sm">{gpsMessage}</p>}
            </div>
          )}
          {result && <div className="referral-pass" role="status">
            <h3 className="text-xl">{t(result.queued ? "reportQueued" : "reportSuccess")}</h3>
            <p className="mt-4 text-sm">{t("referralCode")}</p>
            <strong className="mt-2 block break-all">{result.record.referral_code}</strong>
            <div className="qr-frame mt-5"><QRCodeSVG value={result.record.referral_code} size={160} /></div>
            <Button variant="outline" className="mt-5 h-auto min-h-11 whitespace-normal" onClick={() => onVerify(result.record.referral_code)}><ScanLine />{t("scanClinic")}</Button>
          </div>}
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          {!result && <div className="mt-7 flex flex-wrap justify-between gap-3">
            <Button variant="outline" disabled={step === 1} onClick={() => { setStep((current) => current - 1); setError(""); }}><ChevronLeft />{t("back")}</Button>
            {step < 3 ? <Button disabled={step === 1 ? safe === null : urgent === null} onClick={() => setStep((current) => current + 1)}>{t("next")}<ChevronRight /></Button> : <Button className="h-auto min-h-11 whitespace-normal" disabled={submitting} onClick={submitTriage}>{t(submitting ? "loading" : "submitReport")}</Button>}
          </div>}
        </div>
      </section>

      <section className="border-t border-border py-8">
        <TierHeading number="02" title={t("reportBystander")} body={t("bystanderIntro")} />
        {bystanderDone ? <div className="status-banner mt-5" role="status"><Check />{t("bystanderSent")}</div> : <div className="mt-6 space-y-5">
          <label className="block text-sm">{t("cityQuestion")}<select className="field-sanctuary mt-2" value={bystanderCity} onChange={(event) => setBystanderCity(CITIES.find((item) => item === event.target.value) ?? "")}><option value="">{t("selectCity")}</option>{CITIES.map((item) => <option key={item} value={item}>{t(cityKeys[item])}</option>)}</select></label>
          <label className="block text-sm">{t("bystanderSupport")}<select className="field-sanctuary mt-2" value={bystanderSupport} onChange={(event) => { const selected = SUPPORT_OPTIONS.find((item) => item === event.target.value); if (selected) setBystanderSupport(selected); }}>{SUPPORT_OPTIONS.map((item) => <option key={item} value={item}>{t(supportKeys[item])}</option>)}</select></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={bystanderUrgent} onChange={(event) => setBystanderUrgent(event.target.checked)} />{t("bystanderUrgent")}</label>
          <Button className="h-auto min-h-11 whitespace-normal" onClick={submitBystander}>{t("sendBystander")}</Button>
        </div>}
      </section>
    </div>
  );
}

function TierHeading({ number, title, body }: { number: string; title: string; body: string }) {
  return <div className="flex items-start gap-4"><span className="tier-number">{number}</span><div><h2 className="section-heading">{title}</h2><p className="mt-3 text-sm text-muted-foreground">{body}</p></div></div>;
}