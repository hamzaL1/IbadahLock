import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePrayer, PrayerName } from "@/context/PrayerContext";
import { useColors } from "@/hooks/useColors";

const PRAYER_NAMES: PrayerName[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

const CALCULATION_METHODS = [
  { id: 1, name: "MWL", label: "Muslim World League" },
  { id: 2, name: "ISNA", label: "Islamic Society of North America" },
  { id: 3, name: "Egypt", label: "Egyptian General Authority" },
  { id: 4, name: "Makkah", label: "Umm Al-Qura, Makkah" },
  { id: 5, name: "Karachi", label: "University of Islamic Sciences, Karachi" },
  { id: 15, name: "Tehran", label: "Institute of Geophysics, University of Tehran" },
];

const DURATIONS = [10, 15, 20, 30];
const TOLERANCES = [5, 10, 15, 20, 30];

function SectionHeader({ title }: { title: string }) {
  const colors = useColors();
  return (
    <Text style={[styles.sectionHeader, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
      {title.toUpperCase()}
    </Text>
  );
}

function SettingRow({
  icon,
  label,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.settingLeft}>
        <View style={[styles.iconBox, { backgroundColor: `${colors.primary}18` }]}>
          <Ionicons name={icon} size={18} color={colors.primary} />
        </View>
        <Text style={[styles.settingLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
          {label}
        </Text>
      </View>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, refreshPrayerTimes } = usePrayer();
  const [cityInput, setCityInput] = useState(settings.city);
  const [countryInput, setCountryInput] = useState(settings.country);
  const [editingLocation, setEditingLocation] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top + 8;
  const botPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const handleLocationSave = async () => {
    await updateSettings({ city: cityInput, country: countryInput });
    setEditingLocation(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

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
            Settings
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).springify()}>
          <SectionHeader title="Location" />
          <View style={[styles.locationCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {editingLocation ? (
              <>
                <TextInput
                  style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted, fontFamily: "Inter_400Regular" }]}
                  value={cityInput}
                  onChangeText={setCityInput}
                  placeholder="City"
                  placeholderTextColor={colors.mutedForeground}
                />
                <TextInput
                  style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted, fontFamily: "Inter_400Regular" }]}
                  value={countryInput}
                  onChangeText={setCountryInput}
                  placeholder="Country code (e.g. US)"
                  placeholderTextColor={colors.mutedForeground}
                />
                <View style={styles.btnRow}>
                  <TouchableOpacity
                    style={[styles.btn, { backgroundColor: colors.muted }]}
                    onPress={() => setEditingLocation(false)}
                  >
                    <Text style={[styles.btnText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, { backgroundColor: colors.primary }]}
                    onPress={handleLocationSave}
                  >
                    <Text style={[styles.btnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                      Save
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <TouchableOpacity
                style={styles.locationDisplay}
                onPress={() => setEditingLocation(true)}
              >
                <Ionicons name="location" size={20} color={colors.primary} />
                <Text style={[styles.locationText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                  {settings.city}, {settings.country}
                </Text>
                <Ionicons name="pencil" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <SectionHeader title="Prayers to Block" />
          {PRAYER_NAMES.map((name) => (
            <SettingRow key={name} icon="moon" label={name}>
              <Switch
                value={settings.enabledPrayers[name]}
                onValueChange={(val) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateSettings({
                    enabledPrayers: { ...settings.enabledPrayers, [name]: val },
                  });
                }}
                trackColor={{ false: colors.muted, true: `${colors.primary}66` }}
                thumbColor={settings.enabledPrayers[name] ? colors.primary : "#fff"}
              />
            </SettingRow>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).springify()}>
          <SectionHeader title="Blocking Duration" />
          <View style={[styles.chipGroup, { backgroundColor: colors.card }]}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      settings.blockingDuration === d
                        ? colors.primary
                        : colors.muted,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateSettings({ blockingDuration: d });
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color:
                        settings.blockingDuration === d
                          ? colors.primaryForeground
                          : colors.mutedForeground,
                      fontFamily: "Inter_500Medium",
                    },
                  ]}
                >
                  {d} min
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).springify()}>
          <SectionHeader title="Prayer Tolerance (after adhan)" />
          <View style={[styles.chipGroup, { backgroundColor: colors.card }]}>
            {TOLERANCES.map((t) => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      settings.toleranceMinutes === t
                        ? colors.primary
                        : colors.muted,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateSettings({ toleranceMinutes: t });
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color:
                        settings.toleranceMinutes === t
                          ? colors.primaryForeground
                          : colors.mutedForeground,
                      fontFamily: "Inter_500Medium",
                    },
                  ]}
                >
                  {t} min
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(220).springify()}>
          <SectionHeader title="Calculation Method" />
          <View style={[styles.methodGroup, { backgroundColor: colors.card }]}>
            {CALCULATION_METHODS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.methodRow,
                  {
                    borderBottomColor: colors.border,
                    backgroundColor:
                      settings.calculationMethod === m.id
                        ? `${colors.primary}10`
                        : "transparent",
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateSettings({ calculationMethod: m.id });
                }}
              >
                <View style={styles.methodInfo}>
                  <Text style={[styles.methodName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                    {m.name}
                  </Text>
                  <Text style={[styles.methodLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    {m.label}
                  </Text>
                </View>
                {settings.calculationMethod === m.id && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, marginBottom: 20 },
  sectionHeader: {
    fontSize: 11,
    letterSpacing: 1.5,
    marginTop: 16,
    marginBottom: 8,
  },
  locationCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 4,
  },
  locationDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  locationText: { flex: 1, fontSize: 15 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 10,
  },
  btnRow: {
    flexDirection: "row",
    gap: 10,
  },
  btn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { fontSize: 14 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: { fontSize: 15 },
  chipGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    marginBottom: 4,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  chipText: { fontSize: 14 },
  methodGroup: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 4,
  },
  methodRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
  },
  methodInfo: { flex: 1 },
  methodName: { fontSize: 14 },
  methodLabel: { fontSize: 12, marginTop: 2 },
});
