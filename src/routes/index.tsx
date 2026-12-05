import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { Calculator } from "@/components/calculator";
import { LanguageProvider, languageLabels, useLanguage } from "@/components/language-provider";
import { OfflineProvider } from "@/components/offline-provider";
import { UrgentSupport } from "@/components/urgent-support";
import { VerificationCard } from "@/components/verification-card";
import { Button } from "@/components/ui/button";
import { LANGUAGES, type Language } from "@/lib/types";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Yenat Ekef | Private support" },
    { name: "description", content: "Yenat Ekef: a private, survivor-centered support prototype using fictional data." },
    { property: "og:title", content: "Yenat Ekef | Private support" },
    { property: "og:description", content: "Confidential support and referrals with an immediate exit to a calculator." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  const [language, setLanguage] = useState<Language>("en");
  return <LanguageProvider language={language} setLanguage={setLanguage}><Home /></LanguageProvider>;
}

function Home() {
  const { language, setLanguage, t } = useLanguage();
  const [unlocked, setUnlocked] = useState(false);
  const [verification, setVerification] = useState<string | null>(null);
  if (!unlocked) return <Calculator onUnlock={() => setUnlocked(true)} />;
  return <OfflineProvider><div className="app-frame">
    <header className="app-topbar"><div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
      <strong className="font-display text-xl">Yenat Ekef · የእናት እቅፍ</strong>
      <Button variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => { setVerification(null); setUnlocked(false); window.scrollTo(0, 0); }}><LogOut />{t("exit")}</Button>
      <div className="flex w-full flex-wrap gap-1">{LANGUAGES.map((item) => <Button key={item} variant="ghost" className="language-button" aria-pressed={language === item} onClick={() => setLanguage(item)}>{languageLabels[item]}</Button>)}</div>
    </div></header>
    <main className="mx-auto max-w-5xl px-5 py-8"><p className="mb-6 text-sm text-muted-foreground">{t("demoOnly")}</p><UrgentSupport onReferral={() => {}} onVerify={setVerification} /></main>
    {verification && <VerificationCard referralCode={verification} onClose={() => setVerification(null)} />}
  </div></OfflineProvider>;
}
