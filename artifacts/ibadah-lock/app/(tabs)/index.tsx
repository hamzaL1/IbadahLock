import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlockingScreen } from "@/components/BlockingScreen";
import { PrayerCard } from "@/components/PrayerCard";
import { CountdownTimer } from "@/components/CountdownTimer";
import { usePrayer } from "@/context/PrayerContext";
import { useStats } from "@/context/StatsContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    prayerTimes,
    nextPrayer,
    currentPrayer,
    isBlockingActive,
    settings,
    isLoading,
    secondsUntilNextPrayer,
    refreshPrayerTimes,
  } = usePrayer();
  const { streak, todayPrayed } = useStats();
  const [refreshing, setRefreshing] = React.useState(false);

  const now = Date.now();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await refreshPrayerTimes();
    setRefreshing(false);
  }, [refreshPrayerTimes]);

  if (isBlockingActive) {
    return <BlockingScreen />;
  }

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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <Animated.View entering={FadeInDown.delay(0).springify()}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.headerGreeting, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Assalamu Alaikum
              </Text>
              <Text style={[styles.headerCity, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                {settings.city}
              </Text>
            </View>
            <View style={[styles.streakBadge, { backgroundColor: `${colors.gold}22` }]}>
              <Ionicons name="flame" size={16} color={colors.gold} />
              <Text style={[styles.streakText, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
                {streak}
              </Text>
            </View>
          </View>
        </Animated.View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={[styles.loadingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Fetching prayer times...
            </Text>
          </View>
        ) : (
          <>
            <Animated.View
              entering={FadeInDown.delay(80).springify()}
              style={[styles.nextPrayerCard, { backgroundColor: colors.card }]}
            >
              {currentPrayer ? (
                <>
                  <Text style={[styles.nextLabel, { color: colors.primary, fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 }]}>
                    PRAYER TIME NOW
                  </Text>
                  <Text style={[styles.nextName, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    {currentPrayer.name}
                  </Text>
                  <Text style={[styles.nextTime, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
                    {currentPrayer.time}
                  </Text>
                </>
              ) : nextPrayer ? (
                <>
                  <Text style={[styles.nextLabel, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 }]}>
                    NEXT PRAYER
                  </Text>
                  <Text style={[styles.nextName, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    {nextPrayer.name}
                  </Text>
                  <Text style={[styles.nextTime, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
                    {nextPrayer.time}
                  </Text>
                  <CountdownTimer
                    totalSeconds={secondsUntilNextPrayer}
                    label="In"
                    size="large"
                  />
                </>
              ) : null}
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(160).springify()}>
              <View style={styles.statsRow}>
                <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                  <Ionicons name="checkmark-done" size={20} color={colors.primary} />
                  <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    {todayPrayed}/5
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Today
                  </Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                  <Ionicons name="flame" size={20} color={colors.gold} />
                  <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    {streak}
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Day Streak
                  </Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                  <Ionicons name="shield-checkmark" size={20} color={colors.teal} />
                  <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    ON
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Shield
                  </Text>
                </View>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(240).springify()}>
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                Prayer Schedule
              </Text>
              {prayerTimes.map((prayer, idx) => (
                <PrayerCard
                  key={prayer.name}
                  prayer={prayer}
                  isNext={prayer.name === nextPrayer?.name && !currentPrayer}
                  isCurrent={prayer.name === currentPrayer?.name}
                  isPast={prayer.timestamp < now && !currentPrayer}
                />
              ))}
            </Animated.View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  headerGreeting: { fontSize: 14 },
  headerCity: { fontSize: 24 },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  streakText: { fontSize: 18 },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 16,
  },
  loadingText: { fontSize: 15 },
  nextPrayerCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  nextLabel: { fontSize: 12 },
  nextName: { fontSize: 32 },
  nextTime: { fontSize: 24 },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: { fontSize: 20 },
  statLabel: { fontSize: 11 },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
});
