import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import {
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePrayer } from "@/context/PrayerContext";
import { useStats } from "@/context/StatsContext";
import { useColors } from "@/hooks/useColors";

const { width, height } = Dimensions.get("window");

function GeometricPattern() {
  const colors = useColors();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: 6 }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.geoCircle,
            {
              width: 180 + i * 80,
              height: 180 + i * 80,
              borderRadius: (180 + i * 80) / 2,
              borderColor: `${colors.blockingAccent}${Math.max(6, 15 - i * 2).toString(16).padStart(2, "0")}`,
              top: height / 2 - (180 + i * 80) / 2,
              left: width / 2 - (180 + i * 80) / 2,
            },
          ]}
        />
      ))}
    </View>
  );
}

export function BlockingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentPrayer, blockingSecondsRemaining, markAsPrayed, cooldownActive } =
    usePrayer();
  const { logPrayer } = useStats();

  const mosqueScale = useSharedValue(0.9);
  const btnScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.4);

  useEffect(() => {
    mosqueScale.value = withSpring(1, { damping: 12 });
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 1500 }),
        withTiming(0.4, { duration: 1500 })
      ),
      -1
    );
  }, []);

  const mosqueStyle = useAnimatedStyle(() => ({
    transform: [{ scale: mosqueScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const handlePrayed = () => {
    if (cooldownActive) return;
    btnScale.value = withSequence(
      withSpring(0.92),
      withSpring(1)
    );
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (currentPrayer) logPrayer(currentPrayer.name);
    markAsPrayed();
  };

  const m = Math.floor(blockingSecondsRemaining / 60);
  const s = blockingSecondsRemaining % 60;
  const timeStr = `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;

  const topPad =
    Platform.OS === "web" ? 67 : insets.top;
  const botPad =
    Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.blockingBg, paddingTop: topPad, paddingBottom: botPad + 20 },
      ]}
    >
      <GeometricPattern />

      <View style={styles.top}>
        <Animated.View style={[styles.glowCircle, glowStyle, { backgroundColor: `${colors.blockingAccent}30` }]} />
        <Animated.View style={mosqueStyle}>
          <Ionicons name="business" size={80} color={colors.blockingAccent} />
        </Animated.View>
      </View>

      <View style={styles.middle}>
        <Text style={[styles.arabicCalligraphy, { color: colors.blockingAccent, fontFamily: "Inter_700Bold" }]}>
          الصلاة خير من النوم
        </Text>
        <Text style={[styles.headline, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
          Time to Pray
        </Text>
        <Text style={[styles.prayerName, { color: colors.blockingAccent, fontFamily: "Inter_600SemiBold" }]}>
          {currentPrayer?.name ?? "Prayer"} — {currentPrayer?.time ?? ""}
        </Text>
        <Text style={[styles.message, { color: "#94a3b8", fontFamily: "Inter_400Regular" }]}>
          Take a moment to connect with Allah.{"\n"}Your apps will be available after you pray.
        </Text>
      </View>

      <View style={styles.bottom}>
        <View style={[styles.timerContainer, { borderColor: `${colors.blockingAccent}44` }]}>
          <Text style={[styles.timerLabel, { color: "#94a3b8", fontFamily: "Inter_500Medium" }]}>
            BLOCKING FOR
          </Text>
          <Text style={[styles.timer, { color: colors.blockingAccent, fontFamily: "Inter_700Bold" }]}>
            {timeStr}
          </Text>
        </View>

        <Animated.View style={btnStyle}>
          <TouchableOpacity
            style={[
              styles.prayedBtn,
              {
                backgroundColor: cooldownActive ? "#1e3a5f" : colors.blockingAccent,
                opacity: cooldownActive ? 0.5 : 1,
              },
            ]}
            onPress={handlePrayed}
            disabled={cooldownActive}
            activeOpacity={0.85}
          >
            <Ionicons
              name="checkmark-circle"
              size={24}
              color={cooldownActive ? "#94a3b8" : "#0a1628"}
              style={{ marginRight: 10 }}
            />
            <Text
              style={[
                styles.prayedBtnText,
                { color: cooldownActive ? "#94a3b8" : "#0a1628", fontFamily: "Inter_700Bold" },
              ]}
            >
              {cooldownActive ? "Already marked..." : "I have prayed"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
  },
  top: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  glowCircle: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  geoCircle: {
    position: "absolute",
    borderWidth: 1,
  },
  middle: {
    flex: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  arabicCalligraphy: {
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 1,
  },
  headline: {
    fontSize: 36,
    textAlign: "center",
  },
  prayerName: {
    fontSize: 20,
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
  },
  bottom: {
    width: "100%",
    paddingHorizontal: 24,
    gap: 16,
  },
  timerContainer: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  timerLabel: {
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 4,
  },
  timer: {
    fontSize: 48,
    letterSpacing: -2,
  },
  prayedBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    borderRadius: 16,
    width: "100%",
  },
  prayedBtnText: {
    fontSize: 18,
  },
});
