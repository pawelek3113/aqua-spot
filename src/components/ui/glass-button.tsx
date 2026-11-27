import { cn } from "@/lib/utils";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { type ReactNode } from "react";
import { Pressable, StyleSheet, useColorScheme, View } from "react-native";

type GlassButtonProps = {
  onPress: () => void;
  children?: ReactNode;
  size?: number;
  className?: string;
  disabled?: boolean;
  accessibilityLabel: string;
  accessibilityHint?: string;
};

const useNativeGlass = isLiquidGlassAvailable();

export const GlassButton = ({
  onPress,
  children,
  size = 52,
  className,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
}: GlassButtonProps) => {
  const colorScheme = useColorScheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={{ width: size, height: size }}
      className={cn(
        "items-center justify-center rounded-full active:scale-95",
        className,
      )}
    >
      {useNativeGlass ? (
        <GlassView
          isInteractive
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View className={cn(disabled && "opacity-35")}>{children}</View>
        </GlassView>
      ) : (
        <View className="border-border bg-card/75 size-full items-center justify-center overflow-hidden rounded-full border">
          <BlurView
            intensity={65}
            tint={colorScheme === "dark" ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
          <View className={cn(disabled && "opacity-35")}>{children}</View>
        </View>
      )}
    </Pressable>
  );
};
