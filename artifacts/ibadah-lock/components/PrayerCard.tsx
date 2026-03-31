import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { PrayerTime } from "@/context/PrayerContext";

const PRAYER_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Fajr: "partly-sunny",
  Dhuhr: "sunny",
  Asr: "sunny-outline",
  Maghrib: "cloudy-night",
  Isha: "moon",
};

const PRAYER_ARABIC: Record<string, string> = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

interface PrayerCardProps {
  prayer: PrayerTime;
  isNext?: boolean;
  isCurrent?: boolean;
  isPast?: boolean;
}

export function PrayerCard({
  prayer,
  isNext = false,
  isCurrent = false,
  isPast = false,
}: PrayerCardProps) {
  const colors = useColors();

  const cardBg = isCurrent
    ? colors.primary
    : isNext
    ? colors.card
    : colors.card;

  const textColor = isCurrent ? colors.primaryForeground : colors.foreground;
  const subtextColor = isCurrent
    ? `${colors.primaryForeground}cc`
    : colors.mutedForeground;
  const iconColor = isCurrent
    ? colors.primaryForeground
    : isNext
    ? colors.gold
    : isPast
    ? colors.mutedForeground
    : colors.prayerInactive;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: cardBg,
          borderColor: isNext ? colors.gold : colors.border,
          borderWidth: isNext ? 1.5 : 1,
          opacity: isPast && !isCurrent ? 0.6 : 1,
        },
      ]}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={PRAYER_ICONS[prayer.name] ?? "time"}
          size={24}
          color={iconColor}
        />
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: textColor, fontFamily: "Inter_600SemiBold" }]}>
          {prayer.name}
        </Text>
        <Text style={[styles.arabic, { color: subtextColor, fontFamily: "Inter_400Regular" }]}>
          {PRAYER_ARABIC[prayer.name]}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.time, { color: textColor, fontFamily: "Inter_700Bold" }]}>
          {prayer.time}
        </Text>
        {isCurrent && (
          <View style={[styles.badge, { backgroundColor: colors.accentForeground }]}>
            <Text style={[styles.badgeText, { color: colors.gold, fontFamily: "Inter_600SemiBold" }]}>
              NOW
            </Text>
          </View>
        )}
        {isNext && !isCurrent && (
          <View style={[styles.badge, { backgroundColor: `${colors.gold}22` }]}>
            <Text style={[styles.badgeText, { color: colors.gold, fontFamily: "Inter_600SemiBold" }]}>
              NEXT
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.08)",
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
  },
  arabic: {
    fontSize: 13,
    marginTop: 2,
  },
  right: {
    alignItems: "flex-end",
    gap: 4,
  },
  time: {
    fontSize: 18,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
