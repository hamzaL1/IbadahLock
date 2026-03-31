import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface CountdownTimerProps {
  totalSeconds: number;
  label?: string;
  size?: "small" | "large";
}

export function CountdownTimer({
  totalSeconds,
  label,
  size = "large",
}: CountdownTimerProps) {
  const colors = useColors();

  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, "0");

  const timeStr = h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;

  const fontSize = size === "large" ? 52 : 28;
  const labelSize = size === "large" ? 13 : 11;

  return (
    <View style={styles.container}>
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: colors.mutedForeground,
              fontSize: labelSize,
              fontFamily: "Inter_500Medium",
              letterSpacing: 1.5,
            },
          ]}
        >
          {label.toUpperCase()}
        </Text>
      )}
      <Text
        style={[
          styles.time,
          {
            color: colors.foreground,
            fontSize,
            fontFamily: "Inter_700Bold",
          },
        ]}
      >
        {timeStr}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  label: {
    marginBottom: 4,
  },
  time: {
    letterSpacing: -1,
  },
});
