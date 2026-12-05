import type { Language } from "./types";

export const CENTER_CATEGORIES = ["all", "oneStop", "police", "medical", "legal"] as const;
export type CenterCategory = typeof CENTER_CATEGORIES[number];
type FacilityCategory = Exclude<CenterCategory, "all">;

export const directoryCopy = {
  en: {
    title: "Nearby Centers", subtitle: "One-Stop centers & police stations",
    all: "All Centers", oneStop: "One-Stop Centers", police: "Police Stations", medical: "Medical Centers", legal: "Legal & Support",
    name: "Center Name & Category", location: "Location / Sub-City", services: "Available Services & Hours", actions: "Quick Actions",
    call: "Call", directions: "Directions", demo: "Illustrative directory only. Facilities, services, and hours are unverified; calls use the demo support number.",
    hours: "Confirm availability before travelling.", oneStopServices: "Medical care · Counseling · Referrals", policeServices: "Reporting · Safety support", medicalServices: "Medical care · Post-exposure care", legalServices: "Legal guidance · Support",
    gandhi: "Gandhi Memorial Hospital One-Stop Center", kirkos: "Kirkos Sub-City Police Station", tirunesh: "Tirunesh Beijing Medical Center", ewla: "EWLA Free Legal Aid Desk",
    adama: "Adama One-Stop Center", dessie: "Dessie One-Stop Center", arbaminch: "Arba Minch One-Stop Center", kirkosLocation: "Kirkos, Addis Ababa", boleLocation: "Bole, Addis Ababa", addis: "Addis Ababa", adamaLocation: "Adama", dessieLocation: "Dessie", arbaminchLocation: "Arba Minch",
  },
  am: {
    title: "አቅራቢያ ያሉ ማዕከሎች", subtitle: "የአንድ-ጣቢያ ማዕከሎች እና ፖሊስ ጣቢያዎች",
    all: "ሁሉም ማዕከሎች", oneStop: "የአንድ-ጣቢያ ማዕከሎች", police: "ፖሊስ ጣቢያዎች", medical: "የሕክምና ማዕከሎች", legal: "ሕግ እና ድጋፍ",
    name: "የማዕከሉ ስም እና ምድብ", location: "አካባቢ / ክፍለ ከተማ", services: "አገልግሎቶች እና ሰዓታት", actions: "ፈጣን እርምጃዎች",
    call: "ይደውሉ", directions: "አቅጣጫ", demo: "የሙከራ ዝርዝር ብቻ። ማዕከሎች፣ አገልግሎቶች እና ሰዓታት አልተረጋገጡም፤ ጥሪዎች የሙከራ ድጋፍ ቁጥር ይጠቀማሉ።",
    hours: "ከመጓዝ በፊት አገልግሎቱን ያረጋግጡ።", oneStopServices: "ሕክምና · ምክር · ሪፈራል", policeServices: "ሪፖርት · የደህንነት ድጋፍ", medicalServices: "ሕክምና · ከተጋላጭነት በኋላ እንክብካቤ", legalServices: "የሕግ መመሪያ · ድጋፍ",
    gandhi: "የጋንዲ መታሰቢያ ሆስፒታል አንድ-ጣቢያ ማዕከል", kirkos: "የቂርቆስ ክፍለ ከተማ ፖሊስ ጣቢያ", tirunesh: "የትሩነሽ ቤጂንግ ሕክምና ማዕከል", ewla: "የኢትዮጵያ ሴት ጠበቆች ማህበር ነፃ የሕግ ድጋፍ",
    adama: "የአዳማ አንድ-ጣቢያ ማዕከል", dessie: "የደሴ አንድ-ጣቢያ ማዕከል", arbaminch: "የአርባ ምንጭ አንድ-ጣቢያ ማዕከል", kirkosLocation: "ቂርቆስ፣ አዲስ አበባ", boleLocation: "ቦሌ፣ አዲስ አበባ", addis: "አዲስ አበባ", adamaLocation: "አዳማ", dessieLocation: "ደሴ", arbaminchLocation: "አርባ ምንጭ",
  },
  om: {
    title: "Wiirtollee Dhihoo", subtitle: "Wiirtollee tajaajila tokko fi buufata poolisii",
    all: "Wiirtollee Hunda", oneStop: "Wiirtollee Tajaajila Tokko", police: "Buufata Poolisii", medical: "Wiirtollee Fayyaa", legal: "Seera fi Deeggarsa",
    name: "Maqaa Wiirtolaa fi Ramaddii", location: "Bakka / Kutaa Magaalaa", services: "Tajaajilaa fi Sa'aatii", actions: "Tarkaanfii Ariifataa",
    call: "Bilbili", directions: "Kallattii", demo: "Tarree fakkeenyaa qofa. Wiirtollee, tajaajilaa fi sa'aatiin hin mirkanoofne; bilbilli lakkoofsa deeggarsa demo fayyadama.",
    hours: "Imala dura tajaajila mirkaneessi.", oneStopServices: "Fayyaa · Gorsa · Dabarsa", policeServices: "Gabaasa · Deeggarsa nageenyaa", medicalServices: "Fayyaa · Kunuunsa saaxilamummaa boodaa", legalServices: "Gorsa seeraa · Deeggarsa",
    gandhi: "Wiirtola Tajaajila Tokko Hospitaala Gandhi", kirkos: "Buufata Poolisii Kutaa Magaalaa Kirkos", tirunesh: "Wiirtola Fayyaa Tirunesh Beijing", ewla: "Deeggarsa Seeraa Bilisaa EWLA",
    adama: "Wiirtola Tajaajila Tokko Adaamaa", dessie: "Wiirtola Tajaajila Tokko Dessie", arbaminch: "Wiirtola Tajaajila Tokko Arbaa Miincii", kirkosLocation: "Kirkos, Finfinnee", boleLocation: "Boolee, Finfinnee", addis: "Finfinnee", adamaLocation: "Adaamaa", dessieLocation: "Dessie", arbaminchLocation: "Arbaa Miincii",
  },
  ti: {
    title: "ኣብ ቀረባ ዘለዉ ማእከላት", subtitle: "ማእከላት ሓደ-መደበርን መደበራት ፖሊስን",
    all: "ኩሎም ማእከላት", oneStop: "ማእከላት ሓደ-መደበር", police: "መደበራት ፖሊስ", medical: "ማእከላት ሕክምና", legal: "ሕግን ደገፍን",
    name: "ስም ማእከልን ምድብን", location: "ቦታ / ክፍለ ከተማ", services: "ኣገልግሎታትን ሰዓታትን", actions: "ቅልጡፍ ስጉምቲ",
    call: "ደውል/ሊ", directions: "ኣንፈት", demo: "ናይ ፈተነ ዝርዝር ጥራይ። ማእከላት፣ ኣገልግሎታትን ሰዓታትን ኣይተረጋገጹን፤ ጻውዒት ናይ ፈተነ ደገፍ ቁጽሪ ይጥቀም።",
    hours: "ቅድሚ ምኻድ ኣገልግሎት ኣረጋግጹ።", oneStopServices: "ሕክምና · ምኽሪ · ምልኣኽ", policeServices: "ጸብጻብ · ደገፍ ድሕንነት", medicalServices: "ሕክምና · ድሕሪ ተጋላጽነት ክንክን", legalServices: "ምኽሪ ሕጊ · ደገፍ",
    gandhi: "ናይ ጋንዲ መዘከርታ ሆስፒታል ሓደ-መደበር", kirkos: "ናይ ቂርቆስ ክፍለ ከተማ መደበር ፖሊስ", tirunesh: "ማእከል ሕክምና ትሩነሽ ቤዥንግ", ewla: "ናይ EWLA ነፃ ሓገዝ ሕጊ",
    adama: "ናይ ኣዳማ ሓደ-መደበር", dessie: "ናይ ደሴ ሓደ-መደበር", arbaminch: "ናይ ኣርባ ምንጭ ሓደ-መደበር", kirkosLocation: "ቂርቆስ፣ ኣዲስ ኣበባ", boleLocation: "ቦሌ፣ ኣዲስ ኣበባ", addis: "ኣዲስ ኣበባ", adamaLocation: "ኣዳማ", dessieLocation: "ደሴ", arbaminchLocation: "ኣርባ ምንጭ",
  },
} satisfies Record<Language, Record<string, string>>;

type DirectoryKey = keyof typeof directoryCopy.en;
export interface DirectoryCenter { id: string; name: DirectoryKey; location: DirectoryKey; category: FacilityCategory; services: DirectoryKey; query: string }
export const DIRECTORY_CENTERS: DirectoryCenter[] = [
  { id: "gandhi", name: "gandhi", location: "kirkosLocation", category: "oneStop", services: "oneStopServices", query: "Gandhi Memorial Hospital Addis Ababa" },
  { id: "adama", name: "adama", location: "adamaLocation", category: "oneStop", services: "oneStopServices", query: "Adama Hospital Ethiopia" },
  { id: "dessie", name: "dessie", location: "dessieLocation", category: "oneStop", services: "oneStopServices", query: "Dessie Hospital Ethiopia" },
  { id: "arbaminch", name: "arbaminch", location: "arbaminchLocation", category: "oneStop", services: "oneStopServices", query: "Arba Minch General Hospital Ethiopia" },
  { id: "kirkos", name: "kirkos", location: "kirkosLocation", category: "police", services: "policeServices", query: "Kirkos Police Station Addis Ababa" },
  { id: "tirunesh", name: "tirunesh", location: "boleLocation", category: "medical", services: "medicalServices", query: "Tirunesh Beijing Hospital Addis Ababa" },
  { id: "ewla", name: "ewla", location: "addis", category: "legal", services: "legalServices", query: "Ethiopian Women Lawyers Association Addis Ababa" },
];

export function filterCenters(category: CenterCategory): DirectoryCenter[] {
  return DIRECTORY_CENTERS.filter((center) => category === "all" || center.category === category);
}