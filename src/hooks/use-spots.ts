import { createSpot, getSpotById, getSpots } from "@/services/spots.service";
import { CreateSpotInput } from "@/types/spot";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

export const SPOTS_QUERY_KEY = ["spots"] as const;

export function useSpots() {
  const {
    status,
    data: spots = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: SPOTS_QUERY_KEY,
    queryFn: getSpots,
  });

  return { status, spots, error, isFetching, isLoading, refetch };
}

export function useSpot(spotId: string) {
  const {
    status,
    data: spot = null,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: [...SPOTS_QUERY_KEY, spotId],
    enabled: Boolean(spotId),
    queryFn: async () => {
      return await getSpotById(spotId);
    },
  });

  return { status, spot, error, isFetching, isLoading, refetch };
}

export function useCreateSpot() {
  const client = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (spotData: CreateSpotInput) => {
      if (!user?.uid) {
        throw new Error("Musisz być zalogowany, aby dodać punkt.");
      }
      return createSpot(spotData, user.uid);
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: SPOTS_QUERY_KEY });
    },
  });
}
