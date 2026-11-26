import type { Review, Spot } from "@/types/spot";

export const MOCK_SPOTS: Spot[] = [
  {
    id: "demo-1",
    name: "Poidełko przy wejściu do Parku",
    description:
      "Czysta, chłodna woda z kranikiem do napełniania bidonów oraz dolną miseczką dla psów.",
    latitude: 52.2297,
    longitude: 21.0122,
    waterType: "fountain",
    status: "working",
    forPets: true,
    averageRating: 4.5,
    ratingsCount: 2,
    createdBy: "mock-user-1",
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    id: "demo-2",
    name: "Zdrój na bulwarach",
    description: "Punkt przy ścieżce rowerowej, dobre ciśnienie wody.",
    latitude: 52.2355,
    longitude: 21.0285,
    waterType: "tap",
    status: "winter_closed",
    forPets: false,
    averageRating: 4.0,
    ratingsCount: 1,
    createdBy: "mock-user-2",
    createdAt: "2026-11-18T14:30:00.000Z",
  },
  {
    id: "demo-3",
    name: "Źródełko przy skwerze",
    description: "Obecnie zakręcony zawór po awarii, zgłoszone do naprawy.",
    latitude: 52.2215,
    longitude: 21.0045,
    waterType: "spring",
    status: "broken",
    forPets: true,
    averageRating: 3.0,
    ratingsCount: 1,
    createdBy: "mock-user-1",
    createdAt: "2026-11-15T08:15:00.000Z",
  },
];

export const MOCK_REVIEWS: Review[] = [
  {
    id: "rev-1",
    spotId: "demo-1",
    userId: "mock-user-2",
    userName: "Kasia",
    rating: 5,
    comment: "Świetne ciśnienie, łatwo napełnić bidon podczas biegu!",
    createdAt: "2026-11-21T16:20:00.000Z",
  },
  {
    id: "rev-2",
    spotId: "demo-1",
    userId: "mock-user-3",
    userName: "Tomek",
    rating: 4,
    comment: "Działa bez zarzutu, plus za miskę dla psa.",
    createdAt: "2026-11-22T09:45:00.000Z",
  },
];
