import { initializeApp } from "firebase/app";
import { doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";

import type { SpotStatus, WaterType } from "../src/types/spot";

type SeedReview = {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
};

type SeedSpot = {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  waterType: WaterType;
  status: SpotStatus;
  forPets: boolean;
  reviews: SeedReview[];
};

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

if (!firebaseConfig.projectId) {
  console.error("Missing EXPO_PUBLIC_FIREBASE_* variables in .env");
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const SEED_SPOTS: SeedSpot[] = [
  // Łódź (ZWiK)
  {
    id: "lodz-piotrkowska-schiller",
    name: "Poidełko Piotrkowska - Pasaż Schillera",
    description:
      "Miejskie poidełko ZWiK na reprezentacyjnym odcinku ul. Piotrkowskiej. Wygodny strumień do napełniania bidonów i miska dla psów.",
    latitude: 51.7623,
    longitude: 19.4578,
    waterType: "fountain",
    status: "working",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-1",
        userName: "Leon S. Kennedy",
        rating: 5,
        comment:
          "Super ciśnienie, woda chłodna i smaczna. Idealne po spacerze Piotrkowską!",
      },
      {
        id: "rev-2",
        userId: "seed-user-2",
        userName: "Jason Duval",
        rating: 4,
        comment: "Działa bez problemu, duży plus za miskę dla psa u dołu.",
      },
    ],
  },
  {
    id: "lodz-lagiewniki-wycieczkowa",
    name: "Zdrój głębinowy - Las Łagiewnicki (ul. Wycieczkowa 70)",
    description:
      "Popularny zdrój z naturalną wodą głębinową u wejścia do Lasu Łagiewnickiego. Często odwiedzany przez biegaczy i rowerzystów.",
    latitude: 51.8325,
    longitude: 19.4772,
    waterType: "spring",
    status: "working",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-3",
        userName: "Lucia Caminos",
        rating: 5,
        comment: "Najlepsza woda w Łodzi na trasie rowerowej przez Łagiewniki.",
      },
    ],
  },
  {
    id: "lodz-plac-wolnosci",
    name: "Zdrój miejski - Plac Wolności",
    description:
      "Historyczny zdrój wody pitnej przy Placu Wolności. W okresie zimowym okresowo wyłączany przed mrozem.",
    latitude: 51.7768,
    longitude: 19.4547,
    waterType: "tap",
    status: "winter_closed",
    forPets: false,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-1",
        userName: "Ada Wong",
        rating: 4,
        comment: "Latem działa świetnie, teraz zakręcony na zimę.",
      },
    ],
  },
  {
    id: "lodz-park-3-maja",
    name: "Poidełko - Park 3 Maja",
    description:
      "Punkt nawodnienia przy głównej alejce spacerowej w Parku 3 Maja. Zgłoszony słaby strumień wody.",
    latitude: 51.7717,
    longitude: 19.4932,
    waterType: "fountain",
    status: "broken",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-4",
        userName: "Arthur Morgan",
        rating: 2,
        comment: "Przycisk zacina się i prawie nie leci woda - wymaga naprawy.",
      },
    ],
  },

  // Warszawa (MPWiK)
  {
    id: "warszawa-bulwary-syrenka",
    name: "Źródełko - Bulwary Wiślane przy Syrence",
    description:
      "Miejskie źródełko MPWiK w kształcie Grubej Kaśki na Bulwarach Wiślanych. Dostosowane dla wózków, dzieci i psów.",
    latitude: 52.24,
    longitude: 21.0319,
    waterType: "fountain",
    status: "working",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-2",
        userName: "Geralt z Rivii",
        rating: 5,
        comment: "Obowiązkowy przystanek podczas biegania nad Wisłą!",
      },
    ],
  },
  {
    id: "warszawa-cnk-hol",
    name: "Poidełko - Centrum Nauki Kopernik",
    description:
      "Całoroczny punkt z warszawską kranówką wewnątrz budynku (hol główny). Dostępny w godzinach otwarcia CNK.",
    latitude: 52.2419,
    longitude: 21.0287,
    waterType: "tap",
    status: "working",
    forPets: false,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-5",
        userName: "Mr X",
        rating: 5,
        comment:
          "Działa cały rok nawet zimą, wygodnie napełnić większą butelkę.",
      },
    ],
  },
  {
    id: "warszawa-plac-zbawiciela",
    name: "Źródełko - Plac Zbawiciela",
    description:
      "Sezonowe poidełko miejskie w Śródmieściu Południowym z miską dla czworonogów.",
    latitude: 52.2196,
    longitude: 21.0181,
    waterType: "fountain",
    status: "winter_closed",
    forPets: true,
    reviews: [],
  },

  // Katowice (Katowickie Wodociągi)
  {
    id: "katowice-mariacka",
    name: "Zdrój uliczny - ul. Mariacka",
    description:
      "Jeden z czterech zdrojów katowickiej kranówki na deptaku przy ul. Mariackiej w samym centrum.",
    latitude: 50.2577,
    longitude: 19.0273,
    waterType: "fountain",
    status: "working",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-3",
        userName: "Claire Redfield",
        rating: 5,
        comment: "Czysto, sprawnie i świetna lokalizacja w centrum Katowic.",
      },
    ],
  },
  {
    id: "katowice-park-zadole",
    name: "Poidełko - Park Zadole (przy tężni)",
    description:
      "Zdrój z wodą pitną w rejonie tężni solankowej i amfiteatru w Parku Zadole.",
    latitude: 50.2196,
    longitude: 18.9675,
    waterType: "fountain",
    status: "working",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-4",
        userName: "Batman",
        rating: 4,
        comment:
          "Bardzo przydatne miejsce na spacerze w parku, pies też skorzystał.",
      },
    ],
  },
  {
    id: "katowice-plac-miarki",
    name: "Zdrój miejski - Plac Miarki",
    description:
      "Sezonowe poidełko na Placu Miarki. Na okres późnojesienny i zimowy zabezpieczone przed mrozem.",
    latitude: 50.2547,
    longitude: 19.0191,
    waterType: "tap",
    status: "winter_closed",
    forPets: false,
    reviews: [],
  },

  // Gdańsk (GIWK)
  {
    id: "gdansk-targ-rybny",
    name: "Zdrój wodny - Targ Rybny (Śródmieście)",
    description:
      "Charakterystyczny zdrój miejski GIWK w historycznym Śródmieściu Gdańska z dolną misą dla psów.",
    latitude: 54.3547,
    longitude: 18.6562,
    waterType: "fountain",
    status: "working",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-1",
        userName: "Jill Valentine",
        rating: 5,
        comment: "Świetny punkt dla turystów, woda zimna i czysta.",
      },
    ],
  },
  {
    id: "gdansk-park-orunski",
    name: "Poidełko - Park Oruński",
    description:
      "Zdrój GIWK w formie beczułki przy alejkach spacerowych i biegowych w Parku Oruńskim.",
    latitude: 54.3248,
    longitude: 18.6345,
    waterType: "fountain",
    status: "working",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-2",
        userName: "Jason Duval",
        rating: 4,
        comment: "Wygodne poidełko w pięknym parku, działa bez zarzutu.",
      },
    ],
  },
  {
    id: "gdansk-skwer-swietopelka",
    name: "Zdrój - Skwer Świętopełka Wielkiego",
    description:
      "Żeliwne poidełko w Śródmieściu Gdańska. Tymczasowo nieczynne z powodu usterki zaworu.",
    latitude: 54.3526,
    longitude: 18.6531,
    waterType: "tap",
    status: "broken",
    forPets: true,
    reviews: [
      {
        id: "rev-1",
        userId: "seed-user-5",
        userName: "Leon S. Kennedy",
        rating: 2,
        comment: "Zawór nie reaguje, brak wody dzisiaj.",
      },
    ],
  },
];

async function seed() {
  console.log(`Seeding ${SEED_SPOTS.length} real water spots to Firestore...`);

  for (const spot of SEED_SPOTS) {
    const ratingsCount = spot.reviews.length;
    const averageRating =
      ratingsCount > 0
        ? Number(
            (
              spot.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingsCount
            ).toFixed(2),
          )
        : 0;

    await setDoc(doc(db, "spots", spot.id), {
      name: spot.name,
      description: spot.description,
      latitude: spot.latitude,
      longitude: spot.longitude,
      waterType: spot.waterType,
      status: spot.status,
      forPets: spot.forPets,
      averageRating,
      ratingsCount,
      createdBy: "seed-script",
      createdAt: serverTimestamp(),
    });

    for (const review of spot.reviews) {
      await setDoc(doc(db, "spots", spot.id, "reviews", review.id), {
        userId: review.userId,
        userName: review.userName,
        rating: review.rating,
        comment: review.comment,
        createdAt: serverTimestamp(),
      });
    }

    console.log(`  ✓ ${spot.name} (${spot.reviews.length} reviews)`);
  }

  console.log("Done!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
