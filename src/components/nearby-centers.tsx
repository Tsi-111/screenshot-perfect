import { useState } from "react";
import { MapPin, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CENTER_CATEGORIES, directoryCopy, filterCenters, type CenterCategory } from "@/lib/center-directory";
import { useLanguage } from "./language-provider";

export function NearbyCenters() {
  const { language } = useLanguage();
  const copy = directoryCopy[language];
  const [category, setCategory] = useState<CenterCategory>("all");
  const centers = filterCenters(category);
  return <section className="mt-6 border-t border-border py-8" aria-labelledby="centers-heading">
    <div className="mb-6 flex items-start gap-4"><span className="tier-number"><MapPin size={20} /></span><div><h2 className="section-heading" id="centers-heading">{copy.title}</h2><p className="mt-3 text-sm text-muted-foreground">{copy.subtitle}</p></div></div>
    <div className="center-filters mb-6" role="group" aria-label={copy.title}>
      {CENTER_CATEGORIES.map((item) => <Button key={item} variant={category === item ? "default" : "outline"} aria-pressed={category === item} onClick={() => setCategory(item)}>{copy[item]}<span className="center-count">{filterCenters(item).length}</span></Button>)}
    </div>
    <p className="mb-4 text-sm leading-6 text-muted-foreground">{copy.demo}</p>
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={copy.title}>
      <table className="centers-table"><caption className="sr-only">{copy.title}</caption><thead><tr><th scope="col">{copy.name}</th><th scope="col">{copy.location}</th><th scope="col">{copy.services}</th><th scope="col">{copy.actions}</th></tr></thead><tbody>
        {centers.map((center) => <tr key={center.id}>
          <td><strong className="block font-semibold">{copy[center.name]}</strong><span className="mt-2 inline-block rounded-md bg-sage-soft px-2 py-1 text-xs text-sage">{copy[center.category]}</span></td>
          <td>{copy[center.location]}</td><td><p>{copy[center.services]}</p><p className="mt-2 text-xs text-muted-foreground">{copy.hours}</p></td>
          <td><div className="flex gap-2"><Button asChild variant="outline" size="sm"><a href="tel:+251919997225"><Phone />{copy.call}</a></Button><Button asChild variant="outline" size="sm"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(center.query)}`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><Navigation />{copy.directions}</a></Button></div></td>
        </tr>)}
      </tbody></table>
    </div>
  </section>;
}