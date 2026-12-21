export interface CatalogCategory {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
}

export interface CatalogService {
  service_no: number;
  category_id: number;
  name: string;
  slug: string;
  description: string;
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    "id": 1,
    "name": "Kuća, stan i unutrašnji radovi",
    "slug": "kuca-stan-i-unutrasnji-radovi",
    "sort_order": 1
  },
  {
    "id": 2,
    "name": "Dvorište, bašta i eksterijer",
    "slug": "dvoriste-basta-i-eksterijer",
    "sort_order": 2
  },
  {
    "id": 3,
    "name": "Sigurnosni sistemi i pametna zaštita",
    "slug": "sigurnosni-sistemi-i-pametna-zastita",
    "sort_order": 3
  },
  {
    "id": 4,
    "name": "Zgrade (ZEV) i održavanje objekata",
    "slug": "zgrade-zev-i-odrzavanje-objekata",
    "sort_order": 4
  }
];

export const CATALOG_SERVICES: CatalogService[] = [
  {
    "service_no": 1,
    "category_id": 1,
    "name": "Zidarski radovi",
    "slug": "zidarski-radovi",
    "description": "Zidanje pregradnih i nosećih zidova, popravke zidova, sanacija oštećenja i izvođenje manjih građevinskih radova."
  },
  {
    "service_no": 2,
    "category_id": 1,
    "name": "Malterisanje",
    "slug": "malterisanje",
    "description": "Ručno i mašinsko malterisanje unutrašnjih zidova i plafona, popravka oštećenog maltera."
  },
  {
    "service_no": 3,
    "category_id": 1,
    "name": "Gletovanje",
    "slug": "gletovanje",
    "description": "Priprema zidnih i plafonskih površina, nanošenje glet mase, brušenje i priprema za krečenje."
  },
  {
    "service_no": 4,
    "category_id": 1,
    "name": "Krečenje i molerski radovi",
    "slug": "krecenje-i-molerski-radovi",
    "description": "Krečenje stanova i kuća, farbanje zidova i plafona, dekorativne tehnike i obrada površina."
  },
  {
    "service_no": 5,
    "category_id": 1,
    "name": "Postavljanje tapeta",
    "slug": "postavljanje-tapeta",
    "description": "Postavljanje, uklanjanje i zamjena tapeta, dekorativnih zidnih obloga i foto-tapeta."
  },
  {
    "service_no": 6,
    "category_id": 1,
    "name": "Suva gradnja – gipsarski radovi",
    "slug": "suva-gradnja-gipsarski-radovi",
    "description": "Izrada pregradnih zidova, spuštenih plafona, obloga, niša i dekorativnih elemenata od gips-kartonskih ploča."
  },
  {
    "service_no": 7,
    "category_id": 1,
    "name": "Keramičarski radovi",
    "slug": "keramicarski-radovi",
    "description": "Postavljanje podnih i zidnih pločica, zamjena oštećene keramike, fugovanje i silikoniranje."
  },
  {
    "service_no": 8,
    "category_id": 1,
    "name": "Postavljanje laminata i parketa",
    "slug": "postavljanje-laminata-i-parketa",
    "description": "Ugradnja laminata, parketa i drugih podnih obloga, priprema podloge i završna obrada."
  },
  {
    "service_no": 9,
    "category_id": 1,
    "name": "Hoblovanje i lakiranje parketa",
    "slug": "hoblovanje-i-lakiranje-parketa",
    "description": "Brušenje, hoblovanje, lakiranje, uljenje i obnova postojećeg parketa."
  },
  {
    "service_no": 10,
    "category_id": 1,
    "name": "Postavljanje vinilnih i PVC podova",
    "slug": "postavljanje-vinilnih-i-pvc-podova",
    "description": "Ugradnja vinilnih, PVC i drugih elastičnih podnih obloga."
  },
  {
    "service_no": 11,
    "category_id": 1,
    "name": "Estrih i izravnavanje podova",
    "slug": "estrih-i-izravnavanje-podova",
    "description": "Izrada cementnih estriha, samonivelišućih masa i priprema podloga za završne podove."
  },
  {
    "service_no": 12,
    "category_id": 1,
    "name": "Hidroizolacija unutrašnjih prostora",
    "slug": "hidroizolacija-unutrasnjih-prostora",
    "description": "Zaštita kupatila, kuhinja, podruma i drugih prostorija od prodora vlage i vode."
  },
  {
    "service_no": 13,
    "category_id": 1,
    "name": "Adaptacija kupatila",
    "slug": "adaptacija-kupatila",
    "description": "Kompletno ili djelimično renoviranje kupatila, demontaža, keramika, instalacije, sanitarije i završni radovi."
  },
  {
    "service_no": 14,
    "category_id": 1,
    "name": "Adaptacija kuhinja",
    "slug": "adaptacija-kuhinja",
    "description": "Renoviranje kuhinjskih prostora, zamjena instalacija, zidnih i podnih obloga i montaža elemenata."
  },
  {
    "service_no": 15,
    "category_id": 1,
    "name": "Vodoinstalaterski radovi",
    "slug": "vodoinstalaterski-radovi",
    "description": "Izrada i popravka vodovodnih instalacija, zamjena cijevi, ventila, slavina i priključaka."
  },
  {
    "service_no": 16,
    "category_id": 1,
    "name": "Odgušenje kanalizacije",
    "slug": "odgusenje-kanalizacije",
    "description": "Mašinsko i ručno odgušenje odvoda, sifona, kanalizacionih cijevi i vertikala."
  },
  {
    "service_no": 17,
    "category_id": 1,
    "name": "Sanacija curenja vode",
    "slug": "sanacija-curenja-vode",
    "description": "Lociranje i otklanjanje kvarova na vodovodnim instalacijama, sanacija puknuća i zamjena oštećenih cijevi."
  },
  {
    "service_no": 18,
    "category_id": 1,
    "name": "Montaža sanitarija",
    "slug": "montaza-sanitarija",
    "description": "Ugradnja WC šolja, lavaboa, tuš-kabina, kada, bidea, vodokotlića i prateće opreme."
  },
  {
    "service_no": 19,
    "category_id": 1,
    "name": "Elektroinstalaterski radovi",
    "slug": "elektroinstalaterski-radovi",
    "description": "Izrada, popravka i rekonstrukcija kućnih elektroinstalacija, zamjena kablova, utičnica i prekidača."
  },
  {
    "service_no": 20,
    "category_id": 1,
    "name": "Montaža rasvjete",
    "slug": "montaza-rasvjete",
    "description": "Ugradnja lustera, plafonjera, LED rasvjete, reflektora, senzorskih svjetiljki i dekorativne rasvjete."
  },
  {
    "service_no": 21,
    "category_id": 1,
    "name": "Servis elektroormara",
    "slug": "servis-elektroormara",
    "description": "Pregled, popravka i zamjena osigurača, automatskih prekidača, FID sklopki i razvodnih ormara."
  },
  {
    "service_no": 22,
    "category_id": 1,
    "name": "Instalacije interneta i TV-a",
    "slug": "instalacije-interneta-i-tv-a",
    "description": "Postavljanje mrežnih kablova, antenskih instalacija, TV priključaka i komunikacionih utičnica."
  },
  {
    "service_no": 23,
    "category_id": 1,
    "name": "Centralno grijanje",
    "slug": "centralno-grijanje",
    "description": "Ugradnja, popravka i održavanje sistema centralnog grijanja, cijevi, ventila i radijatora."
  },
  {
    "service_no": 24,
    "category_id": 1,
    "name": "Servis kotlova i peći",
    "slug": "servis-kotlova-i-peci",
    "description": "Servisiranje i održavanje kotlova na čvrsto gorivo, pelet, gas i druge energente."
  },
  {
    "service_no": 25,
    "category_id": 1,
    "name": "Ugradnja radijatora",
    "slug": "ugradnja-radijatora",
    "description": "Montaža, zamjena, odzračivanje i održavanje radijatora i termostatskih ventila."
  },
  {
    "service_no": 26,
    "category_id": 1,
    "name": "Podno grijanje",
    "slug": "podno-grijanje",
    "description": "Projektovanje, ugradnja, popravka i održavanje električnog i toplovodnog podnog grijanja."
  },
  {
    "service_no": 27,
    "category_id": 1,
    "name": "Klima-uređaji",
    "slug": "klima-uredjaji",
    "description": "Montaža, demontaža, servisiranje, čišćenje i dezinfekcija klima-uređaja."
  },
  {
    "service_no": 28,
    "category_id": 1,
    "name": "Toplotne pumpe",
    "slug": "toplotne-pumpe",
    "description": "Ugradnja, puštanje u rad, servisiranje i održavanje sistema toplotnih pumpi."
  },
  {
    "service_no": 29,
    "category_id": 1,
    "name": "Ventilacija i odsisavanje",
    "slug": "ventilacija-i-odsisavanje",
    "description": "Ugradnja i održavanje ventilacionih sistema, ventilatora, aspiratora i odsisnih instalacija."
  },
  {
    "service_no": 30,
    "category_id": 1,
    "name": "Stolarija – drvena",
    "slug": "stolarija-drvena",
    "description": "Izrada, popravka, podešavanje i restauracija drvenih vrata, prozora i drugih elemenata."
  },
  {
    "service_no": 31,
    "category_id": 1,
    "name": "PVC i ALU stolarija",
    "slug": "pvc-i-alu-stolarija",
    "description": "Ugradnja, popravka i podešavanje PVC i aluminijumskih prozora i vrata."
  },
  {
    "service_no": 32,
    "category_id": 1,
    "name": "Bravarski radovi",
    "slug": "bravarski-radovi",
    "description": "Izrada i popravka metalnih vrata, ograda, rukohvata, rešetki i drugih metalnih konstrukcija."
  },
  {
    "service_no": 33,
    "category_id": 1,
    "name": "Montaža i popravka vrata",
    "slug": "montaza-i-popravka-vrata",
    "description": "Ugradnja sobnih, ulaznih, protivprovalnih i drugih vrata, zamjena šarki i brava."
  },
  {
    "service_no": 34,
    "category_id": 1,
    "name": "Servis brava i cilindara",
    "slug": "servis-brava-i-cilindara",
    "description": "Otvaranje vrata, zamjena cilindara, popravka brava i ugradnja dodatnih sigurnosnih mehanizama."
  },
  {
    "service_no": 35,
    "category_id": 1,
    "name": "Staklarski radovi",
    "slug": "staklarski-radovi",
    "description": "Zamjena stakala, ugradnja ogledala, staklenih pregrada, tuš-stijena i drugih staklenih elemenata."
  },
  {
    "service_no": 36,
    "category_id": 1,
    "name": "Montaža namještaja",
    "slug": "montaza-namjestaja",
    "description": "Sastavljanje, demontaža i montaža kuhinja, ormara, kreveta i drugog namještaja."
  },
  {
    "service_no": 37,
    "category_id": 1,
    "name": "Tapetarski radovi",
    "slug": "tapetarski-radovi",
    "description": "Presvlačenje, popravka i restauracija namještaja, stolica, garnitura i fotelja."
  },
  {
    "service_no": 38,
    "category_id": 1,
    "name": "Stolarski radovi",
    "slug": "stolarski-radovi",
    "description": "Izrada i popravka namještaja po mjeri, polica, kuhinjskih elemenata i drugih proizvoda od drveta."
  },
  {
    "service_no": 39,
    "category_id": 1,
    "name": "Izrada kuhinja po mjeri",
    "slug": "izrada-kuhinja-po-mjeri",
    "description": "Projektovanje, proizvodnja, montaža i podešavanje kuhinjskih elemenata."
  },
  {
    "service_no": 40,
    "category_id": 1,
    "name": "Dekorativni enterijerski radovi",
    "slug": "dekorativni-enterijerski-radovi",
    "description": "Izrada dekorativnih zidnih obloga, lajsni, rozeta, polica i drugih elemenata unutrašnjeg uređenja."
  },
  {
    "service_no": 41,
    "category_id": 1,
    "name": "Montaža zavjesa i garnišni",
    "slug": "montaza-zavjesa-i-garnisni",
    "description": "Postavljanje garnišni, roletni, venecijanera, zavjesa i sistema za zasjenjivanje."
  },
  {
    "service_no": 42,
    "category_id": 1,
    "name": "Čišćenje i održavanje enterijera",
    "slug": "ciscenje-i-odrzavanje-enterijera",
    "description": "Generalno čišćenje, pranje podova, prozora, namještaja i tepiha."
  },
  {
    "service_no": 43,
    "category_id": 1,
    "name": "Dubinsko čišćenje",
    "slug": "dubinsko-ciscenje",
    "description": "Mašinsko pranje namještaja, madraca, tepiha, tapaciranih površina i unutrašnjosti vozila."
  },
  {
    "service_no": 44,
    "category_id": 1,
    "name": "Dezinfekcija i dezinsekcija",
    "slug": "dezinfekcija-i-dezinsekcija",
    "description": "Tretmani dezinfekcije prostora, uništavanje insekata i suzbijanje štetočina."
  },
  {
    "service_no": 45,
    "category_id": 1,
    "name": "Deratizacija",
    "slug": "deratizacija",
    "description": "Suzbijanje miševa, pacova i drugih glodara u stambenim i poslovnim prostorima."
  },
  {
    "service_no": 46,
    "category_id": 1,
    "name": "Sanacija vlage i buđi",
    "slug": "sanacija-vlage-i-budji",
    "description": "Otkrivanje uzroka vlage, tretiranje buđi, sanacija zidova i primjena zaštitnih premaza."
  },
  {
    "service_no": 47,
    "category_id": 1,
    "name": "Sušenje prostora",
    "slug": "susenje-prostora",
    "description": "Iznajmljivanje i korišćenje profesionalnih odvlaživača, isušivanje zidova i prostora nakon poplava i havarija."
  },
  {
    "service_no": 48,
    "category_id": 1,
    "name": "Selidbe i transport",
    "slug": "selidbe-i-transport",
    "description": "Pakovanje, utovar, prevoz i istovar namještaja, kućnih uređaja i druge imovine."
  },
  {
    "service_no": 49,
    "category_id": 1,
    "name": "Odvoz građevinskog otpada",
    "slug": "odvoz-gradjevinskog-otpada",
    "description": "Sakupljanje, utovar i odvoz šuta, starog namještaja i otpada nastalog adaptacijom."
  },
  {
    "service_no": 50,
    "category_id": 1,
    "name": "Sitne kućne popravke – kućni majstor",
    "slug": "sitne-kucne-popravke-kucni-majstor",
    "description": "Zamjena sijalica, popravke ručki, šarki, brava, nosača, polica i drugi manji intervencijski poslovi."
  },
  {
    "service_no": 51,
    "category_id": 2,
    "name": "Uređenje dvorišta",
    "slug": "uredjenje-dvorista",
    "description": "Kompletno uređenje dvorišnog prostora, nivelacija, raspored zelenih i popločanih površina."
  },
  {
    "service_no": 52,
    "category_id": 2,
    "name": "Košenje trave",
    "slug": "kosenje-trave",
    "description": "Redovno i sezonsko košenje travnjaka, održavanje zelenih površina i uklanjanje pokošene trave."
  },
  {
    "service_no": 53,
    "category_id": 2,
    "name": "Održavanje travnjaka",
    "slug": "odrzavanje-travnjaka",
    "description": "Prihrana, zalivanje, prozračivanje, dosijavanje i obnova travnatih površina."
  },
  {
    "service_no": 54,
    "category_id": 2,
    "name": "Postavljanje travnog tepiha",
    "slug": "postavljanje-travnog-tepiha",
    "description": "Priprema zemljišta i postavljanje gotovog travnog busena."
  },
  {
    "service_no": 55,
    "category_id": 2,
    "name": "Uređenje cvjetnjaka",
    "slug": "uredjenje-cvjetnjaka",
    "description": "Projektovanje, formiranje i održavanje cvjetnih površina i dekorativnih gredica."
  },
  {
    "service_no": 56,
    "category_id": 2,
    "name": "Sadnja drveća i ukrasnog bilja",
    "slug": "sadnja-drveca-i-ukrasnog-bilja",
    "description": "Sadnja stabala, ukrasnog grmlja, cvijeća i drugih hortikulturnih vrsta."
  },
  {
    "service_no": 57,
    "category_id": 2,
    "name": "Orezivanje drveća",
    "slug": "orezivanje-drveca",
    "description": "Orezivanje krošnji, uklanjanje suhih i oštećenih grana i oblikovanje stabala."
  },
  {
    "service_no": 58,
    "category_id": 2,
    "name": "Sječa i uklanjanje stabala",
    "slug": "sjeca-i-uklanjanje-stabala",
    "description": "Kontrolisana sječa stabala, uklanjanje panjeva i odvoz drvnog materijala."
  },
  {
    "service_no": 59,
    "category_id": 2,
    "name": "Orezivanje živih ograda",
    "slug": "orezivanje-zivih-ograda",
    "description": "Formiranje, šišanje i održavanje živih ograda i ukrasnog grmlja."
  },
  {
    "service_no": 60,
    "category_id": 2,
    "name": "Uređenje živih ograda i zelenih barijera",
    "slug": "uredjenje-zivih-ograda-i-zelenih-barijera",
    "description": "Sadnja i održavanje prirodnih ograda i zelenih zaštitnih pojaseva."
  },
  {
    "service_no": 61,
    "category_id": 2,
    "name": "Sistemi za navodnjavanje",
    "slug": "sistemi-za-navodnjavanje",
    "description": "Projektovanje i ugradnja automatskih sistema za zalivanje travnjaka, bašta i zelenih površina."
  },
  {
    "service_no": 62,
    "category_id": 2,
    "name": "Bušenje bunara",
    "slug": "busenje-bunara",
    "description": "Istraživanje, bušenje i opremanje bunara za snabdijevanje vodom."
  },
  {
    "service_no": 63,
    "category_id": 2,
    "name": "Servis pumpi za vodu",
    "slug": "servis-pumpi-za-vodu",
    "description": "Ugradnja, popravka i održavanje pumpi, hidrofora i sistema za navodnjavanje."
  },
  {
    "service_no": 64,
    "category_id": 2,
    "name": "Uređenje bašta i povrtnjaka",
    "slug": "uredjenje-basta-i-povrtnjaka",
    "description": "Priprema zemljišta, obrada, formiranje baštenskih površina i sadnja povrća."
  },
  {
    "service_no": 65,
    "category_id": 2,
    "name": "Zaštita bilja",
    "slug": "zastita-bilja",
    "description": "Tretiranje biljaka protiv bolesti, štetočina i korova, uz primjenu odgovarajućih sredstava."
  },
  {
    "service_no": 66,
    "category_id": 2,
    "name": "Popločavanje dvorišta",
    "slug": "poplocavanje-dvorista",
    "description": "Postavljanje behaton ploča, betonskih elemenata, prirodnog kamena i drugih podnih obloga."
  },
  {
    "service_no": 67,
    "category_id": 2,
    "name": "Asfaltiranje površina",
    "slug": "asfaltiranje-povrsina",
    "description": "Izrada i sanacija asfaltnih prilaza, parkinga, staza i dvorišnih površina."
  },
  {
    "service_no": 68,
    "category_id": 2,
    "name": "Betoniranje",
    "slug": "betoniranje",
    "description": "Izrada betonskih staza, ploča, prilaza, temelja i drugih dvorišnih elemenata."
  },
  {
    "service_no": 69,
    "category_id": 2,
    "name": "Izrada i sanacija ograda",
    "slug": "izrada-i-sanacija-ograda",
    "description": "Izrada i popravka metalnih, betonskih, drvenih i drugih dvorišnih ograda."
  },
  {
    "service_no": 70,
    "category_id": 2,
    "name": "Izrada kapija",
    "slug": "izrada-kapija",
    "description": "Izrada, montaža i popravka pješačkih i kolskih kapija."
  },
  {
    "service_no": 71,
    "category_id": 2,
    "name": "Automatske kapije",
    "slug": "automatske-kapije",
    "description": "Ugradnja motora, daljinskog upravljanja, senzora i sistema automatskog otvaranja kapija."
  },
  {
    "service_no": 72,
    "category_id": 2,
    "name": "Izrada nadstrešnica",
    "slug": "izrada-nadstresnica",
    "description": "Izrada nadstrešnica za automobile, terase, ulaze i druge spoljne površine."
  },
  {
    "service_no": 73,
    "category_id": 2,
    "name": "Pergole i sjenice",
    "slug": "pergole-i-sjenice",
    "description": "Projektovanje, izrada i montaža drvenih, metalnih i aluminijumskih pergola i sjenica."
  },
  {
    "service_no": 74,
    "category_id": 2,
    "name": "Izrada terasa",
    "slug": "izrada-terasa",
    "description": "Izgradnja i uređenje terasa, podloga, stepeništa i pratećih elemenata."
  },
  {
    "service_no": 75,
    "category_id": 2,
    "name": "Montaža tendi i sjenila",
    "slug": "montaza-tendi-i-sjenila",
    "description": "Postavljanje tendi, pergola sa pomičnim krovom i sistema za zaštitu od sunca."
  },
  {
    "service_no": 76,
    "category_id": 2,
    "name": "Fasaderski radovi",
    "slug": "fasaderski-radovi",
    "description": "Izrada i sanacija fasada, završni dekorativni slojevi i popravka oštećenja."
  },
  {
    "service_no": 77,
    "category_id": 2,
    "name": "Termoizolacija objekata",
    "slug": "termoizolacija-objekata",
    "description": "Ugradnja fasadne izolacije, stiropora, kamene vune i drugih termoizolacionih materijala."
  },
  {
    "service_no": 78,
    "category_id": 2,
    "name": "Hidroizolacija temelja",
    "slug": "hidroizolacija-temelja",
    "description": "Zaštita temelja i podzemnih dijelova objekata od prodora vode i vlage."
  },
  {
    "service_no": 79,
    "category_id": 2,
    "name": "Sanacija krovova",
    "slug": "sanacija-krovova",
    "description": "Popravka i zamjena krovnog pokrivača, letvi, folija i drugih krovnih elemenata."
  },
  {
    "service_no": 80,
    "category_id": 2,
    "name": "Limarski krovopokrivački radovi",
    "slug": "limarski-krovopokrivacki-radovi",
    "description": "Izrada i popravka opšava, oluka, vjetar-lajsni, krovnih završetaka i limenih elemenata."
  },
  {
    "service_no": 81,
    "category_id": 2,
    "name": "Čišćenje oluka",
    "slug": "ciscenje-oluka",
    "description": "Uklanjanje lišća, granja i nečistoća iz horizontalnih i vertikalnih oluka."
  },
  {
    "service_no": 82,
    "category_id": 2,
    "name": "Izrada i popravka dimnjaka",
    "slug": "izrada-i-popravka-dimnjaka",
    "description": "Zidanje, sanacija, oblaganje i popravka dimnjaka i dimovodnih kanala."
  },
  {
    "service_no": 83,
    "category_id": 2,
    "name": "Dimnjačarske usluge",
    "slug": "dimnjacarske-usluge",
    "description": "Čišćenje i kontrola dimnjaka, dimovodnih i ventilacionih kanala."
  },
  {
    "service_no": 84,
    "category_id": 2,
    "name": "Pranje fasada",
    "slug": "pranje-fasada",
    "description": "Mašinsko i hemijsko čišćenje fasadnih površina i uklanjanje naslaga i nečistoća."
  },
  {
    "service_no": 85,
    "category_id": 2,
    "name": "Pranje krovova i terasa",
    "slug": "pranje-krovova-i-terasa",
    "description": "Čišćenje krovnih površina, terasa, nadstrešnica i drugih spoljašnjih površina."
  },
  {
    "service_no": 86,
    "category_id": 2,
    "name": "Pranje pod pritiskom",
    "slug": "pranje-pod-pritiskom",
    "description": "Čišćenje dvorišta, staza, zidova, prilaza i drugih površina visokotlačnim peračima."
  },
  {
    "service_no": 87,
    "category_id": 2,
    "name": "Izrada drenaže",
    "slug": "izrada-drenaze",
    "description": "Izrada drenažnih sistema oko objekata, temelja, dvorišta i drugih površina."
  },
  {
    "service_no": 88,
    "category_id": 2,
    "name": "Izrada kanalizacije",
    "slug": "izrada-kanalizacije",
    "description": "Postavljanje i sanacija vanjskih kanalizacionih cijevi, šahtova i priključaka."
  },
  {
    "service_no": 89,
    "category_id": 2,
    "name": "Izrada septičkih jama",
    "slug": "izrada-septickih-jama",
    "description": "Izgradnja, sanacija i održavanje septičkih jama i pratećih instalacija."
  },
  {
    "service_no": 90,
    "category_id": 2,
    "name": "Pražnjenje septičkih jama",
    "slug": "praznjenje-septickih-jama",
    "description": "Specijalizovano pražnjenje i odvoz sadržaja septičkih jama."
  },
  {
    "service_no": 91,
    "category_id": 2,
    "name": "Izrada potpornih zidova",
    "slug": "izrada-potpornih-zidova",
    "description": "Izgradnja i sanacija betonskih, kamenih i drugih potpornih konstrukcija."
  },
  {
    "service_no": 92,
    "category_id": 2,
    "name": "Zemljani radovi",
    "slug": "zemljani-radovi",
    "description": "Iskopi, nasipanje, nivelacija terena, priprema zemljišta i mašinsko uređenje površina."
  },
  {
    "service_no": 93,
    "category_id": 2,
    "name": "Iznajmljivanje građevinskih mašina",
    "slug": "iznajmljivanje-gradjevinskih-masina",
    "description": "Angažovanje mini-bagera, bagera, utovarivača, valjaka i druge mehanizacije."
  },
  {
    "service_no": 94,
    "category_id": 2,
    "name": "Izrada stepeništa",
    "slug": "izrada-stepenista",
    "description": "Izrada i sanacija vanjskih stepenica od betona, kamena, metala i drugih materijala."
  },
  {
    "service_no": 95,
    "category_id": 2,
    "name": "Ugradnja rasvjete u dvorištu",
    "slug": "ugradnja-rasvjete-u-dvoristu",
    "description": "Postavljanje vrtne, prilazne, dekorativne i sigurnosne rasvjete."
  },
  {
    "service_no": 96,
    "category_id": 2,
    "name": "Ugradnja automatskog osvjetljenja",
    "slug": "ugradnja-automatskog-osvjetljenja",
    "description": "Postavljanje rasvjete sa senzorima pokreta, tajmerima i fotoćelijama."
  },
  {
    "service_no": 97,
    "category_id": 2,
    "name": "Održavanje bazena",
    "slug": "odrzavanje-bazena",
    "description": "Čišćenje, dezinfekcija, kontrola kvaliteta vode i servisiranje bazenske opreme."
  },
  {
    "service_no": 98,
    "category_id": 2,
    "name": "Izrada i servis bazena",
    "slug": "izrada-i-servis-bazena",
    "description": "Izgradnja bazena, ugradnja opreme, pumpi, filtera i sistema za cirkulaciju vode."
  },
  {
    "service_no": 99,
    "category_id": 2,
    "name": "Izrada dječijih igrališta",
    "slug": "izrada-djecijih-igralista",
    "description": "Montaža ljuljaški, klackalica, tobogana i drugih elemenata za dječiju igru."
  },
  {
    "service_no": 100,
    "category_id": 2,
    "name": "Montaža vrtne opreme",
    "slug": "montaza-vrtne-opreme",
    "description": "Postavljanje klupa, stolova, žardinjera, korpi za otpatke i druge vrtne opreme."
  },
  {
    "service_no": 101,
    "category_id": 2,
    "name": "Održavanje parkinga i prilaza",
    "slug": "odrzavanje-parkinga-i-prilaza",
    "description": "Čišćenje, sanacija, obilježavanje parking mjesta i održavanje pristupnih površina."
  },
  {
    "service_no": 102,
    "category_id": 2,
    "name": "Zimsko održavanje dvorišta",
    "slug": "zimsko-odrzavanje-dvorista",
    "description": "Čišćenje snijega, uklanjanje leda, posipanje soli i održavanje prilaznih puteva."
  },
  {
    "service_no": 103,
    "category_id": 2,
    "name": "Odvoz zelenog otpada",
    "slug": "odvoz-zelenog-otpada",
    "description": "Sakupljanje i odvoz trave, granja, lišća i drugog biljnog otpada."
  },
  {
    "service_no": 104,
    "category_id": 2,
    "name": "Deratizacija i dezinsekcija eksterijera",
    "slug": "deratizacija-i-dezinsekcija-eksterijera",
    "description": "Tretiranje dvorišta i spoljašnjih površina protiv glodara, insekata i drugih štetočina."
  },
  {
    "service_no": 105,
    "category_id": 3,
    "name": "Video-nadzor (CCTV)",
    "slug": "video-nadzor-cctv",
    "description": "Projektovanje, ugradnja i održavanje sistema video-nadzora sa unutrašnjim i spoljnim kamerama."
  },
  {
    "service_no": 106,
    "category_id": 3,
    "name": "IP kamere",
    "slug": "ip-kamere",
    "description": "Ugradnja mrežnih kamera sa mogućnošću udaljenog pristupa i upravljanja."
  },
  {
    "service_no": 107,
    "category_id": 3,
    "name": "Bežični video-nadzor",
    "slug": "bezicni-video-nadzor",
    "description": "Ugradnja kamera koje koriste bežičnu komunikaciju, uz odgovarajuće napajanje i mrežnu infrastrukturu."
  },
  {
    "service_no": 108,
    "category_id": 3,
    "name": "Snimači za video-nadzor",
    "slug": "snimaci-za-video-nadzor",
    "description": "Ugradnja i podešavanje DVR i NVR uređaja, memorijskih kapaciteta i sistema za arhiviranje snimaka."
  },
  {
    "service_no": 109,
    "category_id": 3,
    "name": "Održavanje kamera",
    "slug": "odrzavanje-kamera",
    "description": "Čišćenje, podešavanje, zamjena i otklanjanje kvarova na kamerama i pripadajućoj opremi."
  },
  {
    "service_no": 110,
    "category_id": 3,
    "name": "Alarmni sistemi",
    "slug": "alarmni-sistemi",
    "description": "Ugradnja protivprovalnih alarmnih sistema, senzora i centralnih jedinica."
  },
  {
    "service_no": 111,
    "category_id": 3,
    "name": "Bežični alarmni sistemi",
    "slug": "bezicni-alarmni-sistemi",
    "description": "Ugradnja bežičnih senzora pokreta, otvaranja vrata i prozora i drugih zaštitnih elemenata."
  },
  {
    "service_no": 112,
    "category_id": 3,
    "name": "Protivpožarni alarmni sistemi",
    "slug": "protivpozarni-alarmni-sistemi",
    "description": "Projektovanje, ugradnja i održavanje sistema za automatsku dojavu požara."
  },
  {
    "service_no": 113,
    "category_id": 3,
    "name": "Detektori dima",
    "slug": "detektori-dima",
    "description": "Ugradnja i održavanje detektora dima u stambenim i poslovnim prostorima."
  },
  {
    "service_no": 114,
    "category_id": 3,
    "name": "Detektori toplote",
    "slug": "detektori-toplote",
    "description": "Ugradnja uređaja za detekciju povećane temperature i ranog upozoravanja na požar."
  },
  {
    "service_no": 115,
    "category_id": 3,
    "name": "Detektori gasa",
    "slug": "detektori-gasa",
    "description": "Ugradnja senzora za detekciju curenja prirodnog gasa, propana i drugih gasova."
  },
  {
    "service_no": 116,
    "category_id": 3,
    "name": "Detektori ugljen-monoksida",
    "slug": "detektori-ugljen-monoksida",
    "description": "Ugradnja i održavanje uređaja za rano upozoravanje na prisustvo ugljen-monoksida."
  },
  {
    "service_no": 117,
    "category_id": 3,
    "name": "Sistem kontrole pristupa",
    "slug": "sistem-kontrole-pristupa",
    "description": "Ugradnja sistema za kontrolu ulaska putem kartica, PIN kodova, čitača i drugih identifikacionih uređaja."
  },
  {
    "service_no": 118,
    "category_id": 3,
    "name": "Biometrijska kontrola pristupa",
    "slug": "biometrijska-kontrola-pristupa",
    "description": "Ugradnja uređaja za identifikaciju putem otiska prsta, prepoznavanja lica i drugih biometrijskih metoda."
  },
  {
    "service_no": 119,
    "category_id": 3,
    "name": "Interfonski sistemi",
    "slug": "interfonski-sistemi",
    "description": "Ugradnja audio i video-interfona, unutrašnjih jedinica i pozivnih tabli."
  },
  {
    "service_no": 120,
    "category_id": 3,
    "name": "Pametne brave",
    "slug": "pametne-brave",
    "description": "Ugradnja elektronskih brava sa PIN kodom, karticom, mobilnim telefonom ili biometrijom."
  },
  {
    "service_no": 121,
    "category_id": 3,
    "name": "Elektronski cilindri",
    "slug": "elektronski-cilindri",
    "description": "Ugradnja i podešavanje elektronskih cilindara za kontrolu pristupa vratima."
  },
  {
    "service_no": 122,
    "category_id": 3,
    "name": "Automatski sistemi zaključavanja",
    "slug": "automatski-sistemi-zakljucavanja",
    "description": "Ugradnja sistema centralnog zaključavanja vrata i daljinskog upravljanja."
  },
  {
    "service_no": 123,
    "category_id": 3,
    "name": "Protivprovalna zaštita",
    "slug": "protivprovalna-zastita",
    "description": "Ugradnja sigurnosnih vrata, dodatnih brava, zaštitnih okova i drugih mehaničkih sistema zaštite."
  },
  {
    "service_no": 124,
    "category_id": 3,
    "name": "Zaštita prozora i otvora",
    "slug": "zastita-prozora-i-otvora",
    "description": "Ugradnja sigurnosnih folija, rešetki, senzora otvaranja i dodatnih zaštitnih elemenata."
  },
  {
    "service_no": 125,
    "category_id": 3,
    "name": "Rampe za kontrolu vozila",
    "slug": "rampe-za-kontrolu-vozila",
    "description": "Ugradnja automatskih parking-rampi, upravljačkih jedinica i sistema identifikacije vozila."
  },
  {
    "service_no": 126,
    "category_id": 3,
    "name": "Automatske garažne kapije",
    "slug": "automatske-garazne-kapije",
    "description": "Ugradnja motora, upravljačkih sistema, daljinskih komandi i sigurnosnih senzora."
  },
  {
    "service_no": 127,
    "category_id": 3,
    "name": "Parking sistemi",
    "slug": "parking-sistemi",
    "description": "Ugradnja sistema za kontrolu ulaska i izlaska vozila, evidenciju i upravljanje parkingom."
  },
  {
    "service_no": 128,
    "category_id": 3,
    "name": "Automatsko prepoznavanje registarskih tablica",
    "slug": "automatsko-prepoznavanje-registarskih-tablica",
    "description": "Ugradnja ANPR sistema za identifikaciju vozila i kontrolu pristupa."
  },
  {
    "service_no": 129,
    "category_id": 3,
    "name": "GPS praćenje vozila",
    "slug": "gps-pracenje-vozila",
    "description": "Ugradnja GPS uređaja, praćenje lokacije vozila i evidencija kretanja."
  },
  {
    "service_no": 130,
    "category_id": 3,
    "name": "Sistemi za evidenciju radnog vremena",
    "slug": "sistemi-za-evidenciju-radnog-vremena",
    "description": "Ugradnja terminala za registraciju dolazaka i odlazaka zaposlenih."
  },
  {
    "service_no": 131,
    "category_id": 3,
    "name": "Pametni kućni sistemi",
    "slug": "pametni-kucni-sistemi",
    "description": "Integracija rasvjete, grijanja, hlađenja, roletni i drugih uređaja u jedinstven sistem upravljanja."
  },
  {
    "service_no": 132,
    "category_id": 3,
    "name": "Pametna rasvjeta",
    "slug": "pametna-rasvjeta",
    "description": "Ugradnja sistema za upravljanje rasvjetom putem aplikacije, senzora i automatizovanih scenarija."
  },
  {
    "service_no": 133,
    "category_id": 3,
    "name": "Pametno upravljanje grijanjem",
    "slug": "pametno-upravljanje-grijanjem",
    "description": "Ugradnja pametnih termostata i sistema za daljinsku kontrolu temperature."
  },
  {
    "service_no": 134,
    "category_id": 3,
    "name": "Pametni termostati",
    "slug": "pametni-termostati",
    "description": "Montaža i konfiguracija termostata sa mogućnošću programiranja i upravljanja putem telefona."
  },
  {
    "service_no": 135,
    "category_id": 3,
    "name": "Pametni senzori",
    "slug": "pametni-senzori",
    "description": "Ugradnja senzora za detekciju pokreta, vode, dima, temperature, vlage i otvaranja vrata."
  },
  {
    "service_no": 136,
    "category_id": 3,
    "name": "Detekcija poplave i curenja vode",
    "slug": "detekcija-poplave-i-curenja-vode",
    "description": "Ugradnja senzora za rano otkrivanje curenja i automatsko zatvaranje dovoda vode."
  },
  {
    "service_no": 137,
    "category_id": 3,
    "name": "Pametno upravljanje roletnama",
    "slug": "pametno-upravljanje-roletnama",
    "description": "Ugradnja motora i sistema za automatsko upravljanje roletnama, žaluzinama i zavjesama."
  },
  {
    "service_no": 138,
    "category_id": 3,
    "name": "Centralizovano upravljanje objektom",
    "slug": "centralizovano-upravljanje-objektom",
    "description": "Integracija tehničkih sistema u jedinstvenu platformu za nadzor i upravljanje objektom (BMS)."
  },
  {
    "service_no": 139,
    "category_id": 3,
    "name": "Video-pozivni sistemi",
    "slug": "video-pozivni-sistemi",
    "description": "Ugradnja uređaja za video-komunikaciju između ulaza i korisnika putem mreže ili mobilne aplikacije."
  },
  {
    "service_no": 140,
    "category_id": 3,
    "name": "Sigurnosna rasvjeta",
    "slug": "sigurnosna-rasvjeta",
    "description": "Ugradnja rasvjete za evakuacione puteve, izlaze i sigurnosno osvjetljenje objekata."
  },
  {
    "service_no": 141,
    "category_id": 3,
    "name": "Nužna i panik-rasvjeta",
    "slug": "nuzna-i-panik-rasvjeta",
    "description": "Ugradnja i ispitivanje rasvjete koja se aktivira u slučaju nestanka električne energije."
  },
  {
    "service_no": 142,
    "category_id": 3,
    "name": "Protivpožarni aparati",
    "slug": "protivpozarni-aparati",
    "description": "Nabavka, servisiranje, kontrola i ispitivanje aparata za početno gašenje požara."
  },
  {
    "service_no": 143,
    "category_id": 3,
    "name": "Hidrantna mreža",
    "slug": "hidrantna-mreza",
    "description": "Ugradnja, servisiranje, ispitivanje i održavanje unutrašnjih i spoljašnjih hidranata."
  },
  {
    "service_no": 144,
    "category_id": 3,
    "name": "Automatski sistemi za gašenje požara",
    "slug": "automatski-sistemi-za-gasenje-pozara",
    "description": "Ugradnja i održavanje sprinkler i drugih automatskih sistema za gašenje požara."
  },
  {
    "service_no": 145,
    "category_id": 3,
    "name": "Protivpožarna vrata",
    "slug": "protivpozarna-vrata",
    "description": "Ugradnja i održavanje vrata sa odgovarajućom protivpožarnom otpornošću."
  },
  {
    "service_no": 146,
    "category_id": 3,
    "name": "Protivpožarno zaptivanje",
    "slug": "protivpozarno-zaptivanje",
    "description": "Zaštita instalacionih prodora i otvora protivpožarnim materijalima i sistemima."
  },
  {
    "service_no": 147,
    "category_id": 3,
    "name": "Ispitivanje elektroinstalacija",
    "slug": "ispitivanje-elektroinstalacija",
    "description": "Mjerenje ispravnosti instalacija, uzemljenja, izolacije i zaštitnih uređaja."
  },
  {
    "service_no": 148,
    "category_id": 3,
    "name": "Gromobranske instalacije",
    "slug": "gromobranske-instalacije",
    "description": "Izrada, kontrola, mjerenje i održavanje gromobranskih instalacija i uzemljenja."
  },
  {
    "service_no": 149,
    "category_id": 3,
    "name": "Servis agregata",
    "slug": "servis-agregata",
    "description": "Ugradnja, servisiranje i održavanje agregata za rezervno napajanje."
  },
  {
    "service_no": 150,
    "category_id": 3,
    "name": "UPS sistemi",
    "slug": "ups-sistemi",
    "description": "Ugradnja, održavanje i zamjena baterija sistema za neprekidno napajanje."
  },
  {
    "service_no": 151,
    "category_id": 3,
    "name": "Rezervno napajanje",
    "slug": "rezervno-napajanje",
    "description": "Projektovanje i ugradnja sistema rezervnog napajanja za sigurnosnu i drugu kritičnu opremu."
  },
  {
    "service_no": 152,
    "category_id": 3,
    "name": "Mrežna infrastruktura",
    "slug": "mrezna-infrastruktura",
    "description": "Postavljanje LAN kablova, mrežnih ormara, rutera, svičeva i komunikacione opreme."
  },
  {
    "service_no": 153,
    "category_id": 3,
    "name": "Optičke instalacije",
    "slug": "opticke-instalacije",
    "description": "Postavljanje, spajanje i ispitivanje optičkih kablova i komunikacionih veza."
  },
  {
    "service_no": 154,
    "category_id": 3,
    "name": "Bežične mreže",
    "slug": "bezicne-mreze",
    "description": "Projektovanje i ugradnja Wi-Fi mreža, pristupnih tačaka i sistema za pokrivanje prostora."
  },
  {
    "service_no": 155,
    "category_id": 3,
    "name": "Serverski i komunikacioni ormari",
    "slug": "serverski-i-komunikacioni-ormari",
    "description": "Montaža, organizacija i održavanje komunikacionih i serverskih ormara."
  },
  {
    "service_no": 156,
    "category_id": 3,
    "name": "Pametno upravljanje kapijama i vratima",
    "slug": "pametno-upravljanje-kapijama-i-vratima",
    "description": "Integracija motora, senzora, interfona i elektronskih brava u jedinstveni sistem."
  },
  {
    "service_no": 157,
    "category_id": 3,
    "name": "Periodični pregledi sigurnosnih sistema",
    "slug": "periodicni-pregledi-sigurnosnih-sistema",
    "description": "Kontrola funkcionalnosti, testiranje, servisiranje i dokumentovanje ispravnosti ugrađenih sistema."
  },
  {
    "service_no": 158,
    "category_id": 4,
    "name": "Profesionalno upravljanje zgradama",
    "slug": "profesionalno-upravljanje-zgradama",
    "description": "Organizovanje i koordinacija poslova upravljanja i održavanja stambenih zgrada u skladu sa zakonskim propisima."
  },
  {
    "service_no": 159,
    "category_id": 4,
    "name": "Poslovi upravnika zgrade",
    "slug": "poslovi-upravnika-zgrade",
    "description": "Obavljanje administrativnih, tehničkih i organizacionih poslova upravljanja zajednicom etažnih vlasnika."
  },
  {
    "service_no": 160,
    "category_id": 4,
    "name": "Registracija ZEV-a",
    "slug": "registracija-zev-a",
    "description": "Pomoć pri osnivanju i registraciji zajednice etažnih vlasnika i pripremi potrebne dokumentacije."
  },
  {
    "service_no": 161,
    "category_id": 4,
    "name": "Administracija ZEV-a",
    "slug": "administracija-zev-a",
    "description": "Vođenje evidencije vlasnika, zapisnika, odluka, ugovora i druge dokumentacije zajednice."
  },
  {
    "service_no": 162,
    "category_id": 4,
    "name": "Finansijsko poslovanje ZEV-a",
    "slug": "finansijsko-poslovanje-zev-a",
    "description": "Evidencija uplata, rashoda, dugovanja, rezervnog fonda i izvještavanje etažnih vlasnika."
  },
  {
    "service_no": 163,
    "category_id": 4,
    "name": "Naplata zajedničke naknade",
    "slug": "naplata-zajednicke-naknade",
    "description": "Organizovanje i praćenje naplate sredstava za održavanje zajedničkih dijelova zgrade."
  },
  {
    "service_no": 164,
    "category_id": 4,
    "name": "Organizacija skupštine etažnih vlasnika",
    "slug": "organizacija-skupstine-etaznih-vlasnika",
    "description": "Priprema i organizovanje sastanaka, donošenje odluka i vođenje zapisnika."
  },
  {
    "service_no": 165,
    "category_id": 4,
    "name": "Izrada plana održavanja zgrade",
    "slug": "izrada-plana-odrzavanja-zgrade",
    "description": "Planiranje redovnih, periodičnih i investicionih radova na zajedničkim dijelovima objekta."
  },
  {
    "service_no": 166,
    "category_id": 4,
    "name": "Redovno održavanje zgrade",
    "slug": "redovno-odrzavanje-zgrade",
    "description": "Organizovanje i izvođenje svakodnevnih i periodičnih poslova održavanja zajedničkih prostora."
  },
  {
    "service_no": 167,
    "category_id": 4,
    "name": "Održavanje ulaza i hodnika",
    "slug": "odrzavanje-ulaza-i-hodnika",
    "description": "Čišćenje, krečenje, popravke zidova, podova, vrata i zajedničke rasvjete."
  },
  {
    "service_no": 168,
    "category_id": 4,
    "name": "Održavanje stepeništa",
    "slug": "odrzavanje-stepenista",
    "description": "Čišćenje, popravka stepenica, rukohvata, ograda i drugih elemenata."
  },
  {
    "service_no": 169,
    "category_id": 4,
    "name": "Održavanje liftova",
    "slug": "odrzavanje-liftova",
    "description": "Redovan servis, kontrola ispravnosti, popravka i održavanje liftovskih postrojenja."
  },
  {
    "service_no": 170,
    "category_id": 4,
    "name": "Ugradnja novih liftova",
    "slug": "ugradnja-novih-liftova",
    "description": "Organizovanje i izvođenje radova na ugradnji novih liftovskih postrojenja."
  },
  {
    "service_no": 171,
    "category_id": 4,
    "name": "Hitne intervencije na liftovima",
    "slug": "hitne-intervencije-na-liftovima",
    "description": "Otklanjanje kvarova, oslobađanje zaglavljenih putnika i intervencije ovlašćenih servisera."
  },
  {
    "service_no": 172,
    "category_id": 4,
    "name": "Održavanje zajedničkih elektroinstalacija",
    "slug": "odrzavanje-zajednickih-elektroinstalacija",
    "description": "Popravka i održavanje instalacija u hodnicima, podrumima, garažama i drugim zajedničkim prostorijama."
  },
  {
    "service_no": 173,
    "category_id": 4,
    "name": "Održavanje zajedničke rasvjete",
    "slug": "odrzavanje-zajednicke-rasvjete",
    "description": "Zamjena sijalica, rasvjetnih tijela, senzora i prekidača u zajedničkim prostorima."
  },
  {
    "service_no": 174,
    "category_id": 4,
    "name": "Održavanje vodovodnih instalacija zgrade",
    "slug": "odrzavanje-vodovodnih-instalacija-zgrade",
    "description": "Kontrola, popravka i zamjena zajedničkih vodovodnih cijevi, ventila i priključaka."
  },
  {
    "service_no": 175,
    "category_id": 4,
    "name": "Održavanje kanalizacionih instalacija",
    "slug": "odrzavanje-kanalizacionih-instalacija",
    "description": "Čišćenje, odgušenje i popravka vertikala, odvoda i zajedničke kanalizacione mreže."
  },
  {
    "service_no": 176,
    "category_id": 4,
    "name": "Sanacija krovova stambenih zgrada",
    "slug": "sanacija-krovova-stambenih-zgrada",
    "description": "Popravka krovnog pokrivača, konstrukcije, opšava i drugih krovnih elemenata."
  },
  {
    "service_no": 177,
    "category_id": 4,
    "name": "Održavanje ravnih krovova",
    "slug": "odrzavanje-ravnih-krovova",
    "description": "Kontrola i sanacija hidroizolacije, odvoda i zaštitnih slojeva ravnih krovova."
  },
  {
    "service_no": 178,
    "category_id": 4,
    "name": "Održavanje fasada zgrada",
    "slug": "odrzavanje-fasada-zgrada",
    "description": "Sanacija oštećenja, popravka fasadnih elemenata i obnova završnih slojeva."
  },
  {
    "service_no": 179,
    "category_id": 4,
    "name": "Termoizolacija zgrada",
    "slug": "termoizolacija-zgrada",
    "description": "Izrada i obnova fasadne termoizolacije i unapređenje energetske efikasnosti objekata."
  },
  {
    "service_no": 180,
    "category_id": 4,
    "name": "Sanacija balkona i lođa",
    "slug": "sanacija-balkona-i-lodja",
    "description": "Popravka betonskih elemenata, ograda, hidroizolacije i završnih obloga balkona."
  },
  {
    "service_no": 181,
    "category_id": 4,
    "name": "Sanacija zajedničkih terasa",
    "slug": "sanacija-zajednickih-terasa",
    "description": "Popravka podloga, hidroizolacije, odvoda i završnih slojeva zajedničkih terasa."
  },
  {
    "service_no": 182,
    "category_id": 4,
    "name": "Održavanje podruma",
    "slug": "odrzavanje-podruma",
    "description": "Čišćenje, sanacija vlage, popravka instalacija i održavanje zajedničkih podrumskih prostorija."
  },
  {
    "service_no": 183,
    "category_id": 4,
    "name": "Održavanje garaža",
    "slug": "odrzavanje-garaza",
    "description": "Čišćenje, sanacija podova, održavanje rasvjete, ventilacije i garažnih vrata."
  },
  {
    "service_no": 184,
    "category_id": 4,
    "name": "Održavanje zajedničkih vrata",
    "slug": "odrzavanje-zajednickih-vrata",
    "description": "Popravka ulaznih vrata, zamjena okova, zatvarača i sistema zaključavanja."
  },
  {
    "service_no": 185,
    "category_id": 4,
    "name": "Održavanje interfona",
    "slug": "odrzavanje-interfona",
    "description": "Servisiranje i popravka interfonskih uređaja i ulaznih komunikacionih sistema."
  },
  {
    "service_no": 186,
    "category_id": 4,
    "name": "Održavanje sistema kontrole pristupa",
    "slug": "odrzavanje-sistema-kontrole-pristupa",
    "description": "Servisiranje elektronskih brava, čitača kartica i sistema za kontrolu ulaska."
  },
  {
    "service_no": 187,
    "category_id": 4,
    "name": "Održavanje video-nadzora zgrade",
    "slug": "odrzavanje-video-nadzora-zgrade",
    "description": "Kontrola i servisiranje kamera, snimača i sistema video-nadzora zajedničkih prostora."
  },
  {
    "service_no": 188,
    "category_id": 4,
    "name": "Održavanje protivpožarnih sistema",
    "slug": "odrzavanje-protivpozarnih-sistema",
    "description": "Kontrola i servisiranje aparata, hidrantske mreže, detektora i sistema dojave požara."
  },
  {
    "service_no": 189,
    "category_id": 4,
    "name": "Održavanje gromobranskih instalacija",
    "slug": "odrzavanje-gromobranskih-instalacija",
    "description": "Periodični pregled i ispitivanje gromobranskih instalacija i sistema uzemljenja."
  },
  {
    "service_no": 190,
    "category_id": 4,
    "name": "Održavanje dimnjaka i ventilacije",
    "slug": "odrzavanje-dimnjaka-i-ventilacije",
    "description": "Čišćenje i kontrola dimovodnih i ventilacionih kanala zajedničkih dijelova objekta."
  },
  {
    "service_no": 191,
    "category_id": 4,
    "name": "Održavanje hidrostanica",
    "slug": "odrzavanje-hidrostanica",
    "description": "Servisiranje pumpi, automatike, ventila i sistema za povećanje pritiska vode."
  },
  {
    "service_no": 192,
    "category_id": 4,
    "name": "Održavanje kotlovnica",
    "slug": "odrzavanje-kotlovnica",
    "description": "Servisiranje kotlova, pumpi, gorionika, regulacije i drugih elemenata zajedničkog grijanja."
  },
  {
    "service_no": 193,
    "category_id": 4,
    "name": "Održavanje toplinskih podstanica",
    "slug": "odrzavanje-toplinskih-podstanica",
    "description": "Kontrola, servis i popravka izmjenjivača toplote, pumpi, ventila i regulacione opreme."
  },
  {
    "service_no": 194,
    "category_id": 4,
    "name": "Održavanje centralnog grijanja",
    "slug": "odrzavanje-centralnog-grijanja",
    "description": "Održavanje zajedničkih instalacija, cijevi, ventila i opreme za distribuciju toplote."
  },
  {
    "service_no": 195,
    "category_id": 4,
    "name": "Održavanje sistema ventilacije",
    "slug": "odrzavanje-sistema-ventilacije",
    "description": "Servisiranje ventilatora, kanala, rešetki i sistema za provjetravanje zajedničkih prostora."
  },
  {
    "service_no": 196,
    "category_id": 4,
    "name": "Održavanje sistema klimatizacije",
    "slug": "odrzavanje-sistema-klimatizacije",
    "description": "Servisiranje zajedničkih klima-sistema i rashladnih uređaja."
  },
  {
    "service_no": 197,
    "category_id": 4,
    "name": "Sanacija vlage u zgradama",
    "slug": "sanacija-vlage-u-zgradama",
    "description": "Otkrivanje i otklanjanje uzroka vlage u podrumima, hodnicima, garažama i drugim zajedničkim prostorima."
  },
  {
    "service_no": 198,
    "category_id": 4,
    "name": "Sanacija pukotina i oštećenja",
    "slug": "sanacija-pukotina-i-ostecenja",
    "description": "Popravka pukotina na zidovima, plafonima, fasadama i drugim konstruktivnim elementima."
  },
  {
    "service_no": 199,
    "category_id": 4,
    "name": "Sanacija betonskih konstrukcija",
    "slug": "sanacija-betonskih-konstrukcija",
    "description": "Obnova oštećenih betonskih elemenata, zaštita armature i sanacija korozije."
  },
  {
    "service_no": 200,
    "category_id": 4,
    "name": "Održavanje oluka i vertikala",
    "slug": "odrzavanje-oluka-i-vertikala",
    "description": "Čišćenje i popravka krovnih oluka, odvodnih cijevi i spojeva."
  },
  {
    "service_no": 201,
    "category_id": 4,
    "name": "Čišćenje zajedničkih prostora",
    "slug": "ciscenje-zajednickih-prostora",
    "description": "Redovno čišćenje hodnika, stepeništa, ulaza, liftova i drugih zajedničkih prostorija."
  },
  {
    "service_no": 202,
    "category_id": 4,
    "name": "Održavanje higijene zgrade",
    "slug": "odrzavanje-higijene-zgrade",
    "description": "Organizovanje redovnog čišćenja i održavanja higijenskog standarda zajedničkih dijelova objekta."
  },
  {
    "service_no": 203,
    "category_id": 4,
    "name": "Održavanje zelenih površina oko zgrade",
    "slug": "odrzavanje-zelenih-povrsina-oko-zgrade",
    "description": "Košenje, orezivanje, sadnja, zalivanje i uređenje zelenih površina koje pripadaju zgradi."
  },
  {
    "service_no": 204,
    "category_id": 4,
    "name": "Održavanje parking prostora",
    "slug": "odrzavanje-parking-prostora",
    "description": "Popravka parking površina, obilježavanje mjesta i održavanje pristupnih puteva."
  },
  {
    "service_no": 205,
    "category_id": 4,
    "name": "Zimsko održavanje zgrade",
    "slug": "zimsko-odrzavanje-zgrade",
    "description": "Čišćenje snijega i leda sa prilaza, stepeništa, trotoara i drugih zajedničkih površina."
  },
  {
    "service_no": 206,
    "category_id": 4,
    "name": "Održavanje odvodnje oko zgrade",
    "slug": "odrzavanje-odvodnje-oko-zgrade",
    "description": "Čišćenje slivnika, šahtova, drenažnih kanala i drugih sistema za odvodnju vode."
  },
  {
    "service_no": 207,
    "category_id": 4,
    "name": "Hitne intervencije u zgradama",
    "slug": "hitne-intervencije-u-zgradama",
    "description": "Organizovanje intervencija kod pucanja cijevi, poplava, kvarova instalacija i drugih havarija."
  },
  {
    "service_no": 208,
    "category_id": 4,
    "name": "Dežurna služba za intervencije",
    "slug": "dezurna-sluzba-za-intervencije",
    "description": "Organizovanje dostupnosti majstora i servisera za hitne intervencije, uključujući vanredno radno vrijeme."
  },
  {
    "service_no": 209,
    "category_id": 4,
    "name": "Osiguranje zgrade i zajedničke imovine",
    "slug": "osiguranje-zgrade-i-zajednicke-imovine",
    "description": "Posredovanje i organizacija osiguranja zajedničkih dijelova objekta i opreme."
  },
  {
    "service_no": 210,
    "category_id": 4,
    "name": "Tehnički pregledi objekata",
    "slug": "tehnicki-pregledi-objekata",
    "description": "Pregledi stanja konstrukcije, instalacija i tehničke opreme, uz izradu izvještaja o zatečenom stanju."
  },
  {
    "service_no": 211,
    "category_id": 4,
    "name": "Energetski pregledi zgrada",
    "slug": "energetski-pregledi-zgrada",
    "description": "Analiza potrošnje energije i prijedlozi mjera za unapređenje energetske efikasnosti."
  },
  {
    "service_no": 212,
    "category_id": 4,
    "name": "Energetska sanacija objekata",
    "slug": "energetska-sanacija-objekata",
    "description": "Izvođenje radova na unapređenju izolacije, stolarije, grijanja i drugih energetskih sistema."
  },
  {
    "service_no": 213,
    "category_id": 4,
    "name": "Upravljanje otpadom u zgradama",
    "slug": "upravljanje-otpadom-u-zgradama",
    "description": "Organizacija prostora za odlaganje otpada, održavanje kontejnerskih mjesta i koordinacija odvoza."
  },
  {
    "service_no": 214,
    "category_id": 4,
    "name": "Uklanjanje nepropisno odloženih predmeta",
    "slug": "uklanjanje-nepropisno-odlozenih-predmeta",
    "description": "Uklanjanje kabastog otpada i predmeta iz zajedničkih hodnika, podruma i drugih prostora."
  },
  {
    "service_no": 215,
    "category_id": 4,
    "name": "Održavanje zajedničke opreme",
    "slug": "odrzavanje-zajednicke-opreme",
    "description": "Popravka i zamjena opreme i uređaja koji služe zajedničkoj upotrebi etažnih vlasnika."
  },
  {
    "service_no": 216,
    "category_id": 4,
    "name": "Stručni nadzor nad radovima",
    "slug": "strucni-nadzor-nad-radovima",
    "description": "Praćenje izvođenja građevinskih i instalaterskih radova, kontrola kvaliteta i usklađenosti sa projektom."
  },
  {
    "service_no": 217,
    "category_id": 4,
    "name": "Izrada predmjera i predračuna",
    "slug": "izrada-predmjera-i-predracuna",
    "description": "Priprema tehničkih specifikacija, obračun količina i procjena troškova radova na objektu."
  },
  {
    "service_no": 218,
    "category_id": 4,
    "name": "Organizacija investicionog održavanja",
    "slug": "organizacija-investicionog-odrzavanja",
    "description": "Planiranje i koordinacija većih radova na rekonstrukciji, obnovi i unapređenju zajedničkih dijelova zgrade."
  },
  {
    "service_no": 219,
    "category_id": 4,
    "name": "Upravljanje izvođačima radova",
    "slug": "upravljanje-izvodjacima-radova",
    "description": "Organizacija, koordinacija i kontrola angažovanih majstora, servisera i specijalizovanih firmi."
  },
  {
    "service_no": 220,
    "category_id": 4,
    "name": "Evidencija kvarova i intervencija",
    "slug": "evidencija-kvarova-i-intervencija",
    "description": "Vođenje evidencije prijavljenih kvarova, izvršenih popravki, troškova i održavanja objekta."
  }
];
