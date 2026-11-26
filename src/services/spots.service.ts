import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  type DocumentData,
} from "firebase/firestore";

import { db } from "@/services/firebase";
import type {
  CreateReviewInput,
  CreateSpotInput,
  Review,
  Spot,
  SpotStatus,
  WaterType,
} from "@/types/spot";

const SPOTS_COLLECTION = "spots";
const REVIEWS_SUBCOLLECTION = "reviews";

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return new Date().toISOString();
}

function mapSpot(id: string, data: DocumentData): Spot {
  return {
    id,
    name: String(data.name ?? ""),
    description: String(data.description ?? ""),
    latitude: Number(data.latitude ?? 0),
    longitude: Number(data.longitude ?? 0),
    waterType: (data.waterType as WaterType) ?? "fountain",
    status: (data.status as SpotStatus) ?? "working",
    forPets: Boolean(data.forPets),
    averageRating: Number(data.averageRating ?? 0),
    ratingsCount: Number(data.ratingsCount ?? 0),
    createdBy: String(data.createdBy ?? ""),
    createdAt: toIsoDate(data.createdAt),
  };
}

function mapReview(id: string, spotId: string, data: DocumentData): Review {
  return {
    id,
    spotId,
    userId: String(data.userId ?? ""),
    userName: String(data.userName ?? "Anonim"),
    rating: Number(data.rating ?? 0),
    comment: String(data.comment ?? ""),
    createdAt: toIsoDate(data.createdAt),
  };
}

export async function getSpots(): Promise<Spot[]> {
  const spotsRef = collection(db, SPOTS_COLLECTION);
  const q = query(spotsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => mapSpot(docSnap.id, docSnap.data()));
}

export async function getSpotById(spotId: string): Promise<Spot | null> {
  const spotRef = doc(db, SPOTS_COLLECTION, spotId);
  const docSnap = await getDoc(spotRef);

  if (!docSnap.exists()) {
    return null;
  }

  return mapSpot(docSnap.id, docSnap.data());
}

export async function createSpot(
  input: CreateSpotInput,
  userId: string,
): Promise<string> {
  const spotsRef = collection(db, SPOTS_COLLECTION);
  const docRef = await addDoc(spotsRef, {
    ...input,
    name: input.name.trim(),
    description: input.description.trim(),
    averageRating: 0,
    ratingsCount: 0,
    createdBy: userId,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateSpotStatus(
  spotId: string,
  status: SpotStatus,
): Promise<void> {
  const spotRef = doc(db, SPOTS_COLLECTION, spotId);
  await updateDoc(spotRef, { status });
}

export async function getSpotReviews(spotId: string): Promise<Review[]> {
  const reviewsRef = collection(
    db,
    SPOTS_COLLECTION,
    spotId,
    REVIEWS_SUBCOLLECTION,
  );
  const q = query(reviewsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) =>
    mapReview(docSnap.id, spotId, docSnap.data()),
  );
}

export async function addSpotReview(
  spotId: string,
  input: CreateReviewInput,
  user: { uid: string; name: string },
): Promise<string> {
  const spotRef = doc(db, SPOTS_COLLECTION, spotId);
  const reviewRef = doc(
    collection(db, SPOTS_COLLECTION, spotId, REVIEWS_SUBCOLLECTION),
  );

  await runTransaction(db, async (transaction) => {
    const spotSnap = await transaction.get(spotRef);
    if (!spotSnap.exists()) {
      throw new Error("Spot not found");
    }

    const spotData = spotSnap.data();
    const currentCount = Number(spotData.ratingsCount ?? 0);
    const currentAvg = Number(spotData.averageRating ?? 0);
    const nextCount = currentCount + 1;
    const nextAvg = Number(
      ((currentAvg * currentCount + input.rating) / nextCount).toFixed(2),
    );

    transaction.set(reviewRef, {
      userId: user.uid,
      userName: user.name,
      rating: input.rating,
      comment: input.comment.trim(),
      createdAt: serverTimestamp(),
    });

    transaction.update(spotRef, {
      averageRating: nextAvg,
      ratingsCount: nextCount,
    });
  });

  return reviewRef.id;
}
