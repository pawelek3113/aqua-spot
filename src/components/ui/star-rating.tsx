import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  showNumber?: boolean;
  className?: string;
}

const ICON_SIZES = {
  sm: 13,
  md: 17,
  lg: 22,
};

const TEXT_SIZES = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  showNumber = true,
  className,
}: StarRatingProps) {
  const roundedRating = Math.round(rating);
  const iconSize = ICON_SIZES[size];
  const textSize = TEXT_SIZES[size];
  const stars = Array.from({ length: maxStars }, (_, i) => i + 1);

  return (
    <View className={cn("flex-row items-center gap-1", className)}>
      <View className="flex-row items-center gap-0.5">
        {stars.map((starNumber) => {
          const isFilled = starNumber <= roundedRating;

          return (
            <SymbolView
              key={starNumber}
              name={{
                ios: isFilled ? "star.fill" : "star",
                android: isFilled ? "star" : "star_border",
              }}
              tintColor={isFilled ? "#f59e0b" : "#94a3b8"}
              size={iconSize}
            />
          );
        })}
      </View>

      {showNumber && (
        <Text
          className={cn("text-muted-foreground ml-1 font-semibold", textSize)}
        >
          {rating > 0 ? rating.toFixed(1) : "Brak ocen"}
        </Text>
      )}
    </View>
  );
}
