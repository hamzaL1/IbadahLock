import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useStats } from "@/context/StatsContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");
const CHART_HEIGHT = 120;
const PRAYER_NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function WeeklyChart({ data }: { data: number[] }) {
  const colors = useColors();
  const max = 5;
  const today = new Date().getDay();
  const todayIdx = today === 0 ? 6 : today - 1;

  return (
    <View style={[styles.chart, { backgroundColor: colors.card }]}>
      <Text style={[styles.chartTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
        Weekly Progress
      </Text>
      <View style={styles.bars}>
        {data.map((val, i) => {
          const isToday = i === todayIdx;
          const fillH = max > 0 ? (val / max) * CHART_HEIGHT : 0;
          return (
            <View key={i} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: fillH,
                      backgroundColor: isToday ? colors.gold : colors.primary,
                      opacity: isToday ? 1 : 0.7,
                      borderRadius: 6,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, { color: isToday ? colors.gold : colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                {DAY_LABELS[i]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default function StatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { streak, totalPrayed, todayPrayed, weeklyData, getTodayRecord } =
    useStats();

  const todayRecord = getTodayRecord();

  const topPad = Platform.OS === "web" ? 67 : insets.top + 8;
  const botPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad,
          paddingBottom: botPad,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.springify()}>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Statistics
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).springify()}>
          <View
            style={[
              styles.streakCard,
              { backgroundColor: colors.primary },
            ]}
          >
            <Ionicons name="flame" size={40} color={colors.gold} />
            <Text style={[styles.streakNumber, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
              {streak}
            </Text>
            <Text style={[styles.streakLabel, { color: "#ffffffcc", fontFamily: "Inter_500Medium" }]}>
              Day Streak
            </Text>
            <Text style={[styles.streakSub, { color: "#ffffff88", fontFamily: "Inter_400Regular" }]}>
              Keep it up!
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).springify()}>
          <View style={styles.metricsRow}>
            <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.metricValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                {todayPrayed}/5
              </Text>
              <Text style={[styles.metricLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Today
              </Text>
            </View>
            <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.metricValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                {totalPrayed}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                All Time
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).springify()}>
          <WeeklyChart data={weeklyData} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Today's Prayers
          </Text>
          <View style={[styles.prayerGrid, { backgroundColor: colors.card }]}>
            {PRAYER_NAMES.map((name, i) => {
              const done = todayRecord.prayers[name];
              return (
                <View
                  key={name}
                  style={[
                    styles.prayerBadge,
                    {
                      backgroundColor: done
                        ? `${colors.primary}22`
                        : colors.muted,
                      borderColor: done ? colors.primary : "transparent",
                      borderWidth: done ? 1 : 0,
                    },
                  ]}
                >
                  <Ionicons
                    name={done ? "checkmark-circle" : "ellipse-outline"}
                    size={20}
                    color={done ? colors.primary : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.prayerBadgeText,
                      {
                        color: done ? colors.primary : colors.mutedForeground,
                        fontFamily: "Inter_500Medium",
                      },
                    ]}
                  >
                    {name}
                  </Text>
                </View>
              );
            })}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, marginBottom: 20 },
  streakCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  streakNumber: { fontSize: 60 },
  streakLabel: { fontSize: 18 },
  streakSub: { fontSize: 14 },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 4,
  },
  metricValue: { fontSize: 32 },
  metricLabel: { fontSize: 13 },
  chart: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  chartTitle: { fontSize: 16, marginBottom: 16 },
  bars: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: CHART_HEIGHT + 30,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barTrack: {
    height: CHART_HEIGHT,
    justifyContent: "flex-end",
    width: "60%",
  },
  barFill: {
    width: "100%",
  },
  barLabel: {
    fontSize: 11,
    marginTop: 6,
  },
  sectionTitle: { fontSize: 18, marginBottom: 12 },
  prayerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    padding: 16,
    borderRadius: 16,
  },
  prayerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  prayerBadgeText: { fontSize: 14 },
});
