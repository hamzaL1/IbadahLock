import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePrayer, BlockedApp } from "@/context/PrayerContext";
import { useColors } from "@/hooks/useColors";

function AppRow({ app, onToggle }: { app: BlockedApp; onToggle: () => void }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: app.blocked ? `${colors.primary}44` : colors.border,
          borderWidth: app.blocked ? 1.5 : 1,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: app.blocked ? `${colors.primary}18` : colors.muted }]}>
        <Ionicons
          name={app.icon as keyof typeof Ionicons.glyphMap}
          size={24}
          color={app.blocked ? colors.primary : colors.mutedForeground}
        />
      </View>
      <View style={styles.rowInfo}>
        <Text style={[styles.appName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          {app.name}
        </Text>
        <Text style={[styles.appPackage, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {app.packageName}
        </Text>
      </View>
      <Switch
        value={app.blocked}
        onValueChange={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onToggle();
        }}
        trackColor={{ false: colors.muted, true: `${colors.primary}66` }}
        thumbColor={app.blocked ? colors.primary : "#fff"}
      />
    </View>
  );
}

export default function AppsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { blockedApps, toggleAppBlocked } = usePrayer();

  const blockedCount = blockedApps.filter((a) => a.blocked).length;

  const topPad = Platform.OS === "web" ? 67 : insets.top + 8;
  const botPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={blockedApps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingTop: topPad,
          paddingBottom: botPad,
          paddingHorizontal: 20,
        }}
        ListHeaderComponent={() => (
          <Animated.View entering={FadeInDown.springify()}>
            <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Blocked Apps
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              These apps will be blocked during prayer times
            </Text>
            <View style={[styles.countBadge, { backgroundColor: `${colors.primary}18` }]}>
              <Ionicons name="shield" size={16} color={colors.primary} />
              <Text style={[styles.countText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
                {blockedCount} apps will be blocked
              </Text>
            </View>
          </Animated.View>
        )}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 40).springify()}>
            <AppRow app={item} onToggle={() => toggleAppBlocked(item.id)} />
          </Animated.View>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 16, lineHeight: 20 },
  countBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  countText: { fontSize: 15 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  rowInfo: { flex: 1 },
  appName: { fontSize: 15 },
  appPackage: { fontSize: 11, marginTop: 2 },
});
