export type SpotStatus = "working" | "broken" | "winter_closed";

export type WaterType = "fountain" | "tap" | "spring";

export interface Spot {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  waterType: WaterType;
  status: SpotStatus;
  forPets: boolean;
  averageRating: number;
  ratingsCount: number;
  createdBy: string;
  createdAt: string;
}

export type CreateSpotInput = Omit<
  Spot,
  "id" | "averageRating" | "ratingsCount" | "createdBy" | "createdAt"
>;

export interface Review {
  id: string;
  spotId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type CreateReviewInput = Pick<Review, "rating" | "comment">;
