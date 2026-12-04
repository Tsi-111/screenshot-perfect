import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, ShieldCheck, X } from "lucide-react";
import { verifyCase } from "@/lib/cases.functions";
import { findLocalCase } from "@/lib/offline";
import { cityKeys, statusKeys, supportKeys } from "@/lib/translations";
import type { VerificationRecord } from "@/lib/types";
import { useLanguage } from "./language-provider";
import { useOffline } from "./offline-provider";

export function VerificationCard({ referralCode, onClose }: { referralCode: string; onClose: () => void }) {
  const { t } = useLanguage();
  const { isOffline } = useOffline();
  const verify = useServerFn(verifyCase);
  const [record, setRecord] = useState<VerificationRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (isOffline) {
      const local = findLocalCase(referralCode);
      setRecord(local);
      setLoading(false);
      return () => { active = false; };
    }
    verify({ data: { referralCode } })
      .then((value) => { if (active) setRecord(value); })
      .catch(() => { if (active) setRecord(findLocalCase(referralCode)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isOffline, referralCode, verify]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-espresso/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="verification-heading">
      <section className="surface-card w-full max-w-lg p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow-sanctuary"><ShieldCheck size={16} />{t("verificationOnly")}</div>
            <h2 id="verification-heading" className="section-heading mt-3">{t("verificationTitle")}</h2>
          </div>
          <button className="btn-secondary !min-h-10 !p-2.5" onClick={onClose} aria-label={t("close")}><X size={18} /></button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{t("verificationBody")}</p>
        {loading ? (
          <div className="mt-8 flex items-center gap-2 text-sm"><Loader2 className="animate-spin" size={18} />{t("loading")}</div>
        ) : record ? (
          <div className="referral-pass mt-6">
            <div className="flex items-center gap-2 font-bold text-sage"><CheckCircle2 size={20} />{record.referral_code}</div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("supportCityLabel")}</dt><dd className="font-bold">{t(cityKeys[record.city])}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("step2")}</dt><dd className="font-bold">{record.urgent_72h ? t("yes") : t("no")}</dd></div>
              <div><dt className="text-muted-foreground">{t("caseSupportLabel")}</dt><dd className="mt-2 flex flex-wrap gap-2">{record.support_needed.map((item) => <span key={item} className="rounded-full bg-card px-3 py-1 text-xs font-bold">{t(supportKeys[item])}</span>)}</dd></div>
              <div className="flex justify-between gap-4 border-t border-border pt-3"><dt className="text-muted-foreground">{t("verifyStatus")}</dt><dd className="font-bold text-sage">{t(statusKeys[record.status])}</dd></div>
            </dl>
          </div>
        ) : (
          <div className="warning-banner mt-6">{t("verifyNotFound")}</div>
        )}
        <button className="btn-secondary mt-6 w-full" onClick={onClose}>{t("closeVerification")}</button>
      </section>
    </div>
  );
}
