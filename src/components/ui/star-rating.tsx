import { Text, View } from "react-native";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  showNumber?: boolean;
  className?: string;
}

const SIZES = {
  sm: { star: "text-xs", text: "text-xs" },
  md: { star: "text-base", text: "text-sm" },
  lg: { star: "text-xl", text: "text-base" },
};

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  showNumber = true,
  className = "",
}: StarRatingProps) {
  const roundedRating = Math.round(rating);
  const sizeConfig = SIZES[size];

  const starsArray = Array.from({ length: maxStars }, (_, index) => index + 1);

  return (
    <View className={`flex-row items-center gap-1 ${className}`}>
      <View className={`flex-row`}>
        {starsArray.map((starNumber) => {
          const isFilled = starNumber <= roundedRating;

          return (
            <Text
              key={starNumber}
              className={`${sizeConfig.star} ${isFilled ? "text-amber-400" : "text-neutral-300"}`}
            >
              {isFilled ? "★" : "☆"}
            </Text>
          );
        })}
      </View>
      {showNumber && (
        <Text
          className={`ml-1 font-semibold text-neutral-700 ${sizeConfig.text}`}
        >
          {rating > 0 ? rating.toFixed(1) : "Brak ocen"}
        </Text>
      )}
    </View>
  );
}
