import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

export type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export interface PrayerTime {
  name: PrayerName;
  time: string;
  timestamp: number;
  enabled: boolean;
}

export interface BlockedApp {
  id: string;
  name: string;
  packageName: string;
  icon: string;
  blocked: boolean;
}

export interface PrayerSettings {
  calculationMethod: number;
  blockingDuration: number;
  toleranceMinutes: number;
  enabledPrayers: Record<PrayerName, boolean>;
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
}

interface PrayerContextType {
  prayerTimes: PrayerTime[];
  nextPrayer: PrayerTime | null;
  currentPrayer: PrayerTime | null;
  isBlockingActive: boolean;
  blockedApps: BlockedApp[];
  settings: PrayerSettings;
  isLoading: boolean;
  hasPrayed: boolean;
  cooldownActive: boolean;
  secondsUntilNextPrayer: number;
  blockingSecondsRemaining: number;
  markAsPrayed: () => void;
  toggleAppBlocked: (appId: string) => void;
  updateSettings: (settings: Partial<PrayerSettings>) => void;
  refreshPrayerTimes: () => Promise<void>;
  dismissBlocking: () => void;
}

const defaultSettings: PrayerSettings = {
  calculationMethod: 3,
  blockingDuration: 15,
  toleranceMinutes: 15,
  enabledPrayers: {
    Fajr: true,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
  city: "New York",
  country: "US",
  latitude: null,
  longitude: null,
};

const DEFAULT_BLOCKED_APPS: BlockedApp[] = [
  {
    id: "1",
    name: "Instagram",
    packageName: "com.instagram.android",
    icon: "logo-instagram",
    blocked: true,
  },
  {
    id: "2",
    name: "TikTok",
    packageName: "com.zhiliaoapp.musically",
    icon: "musical-notes",
    blocked: true,
  },
  {
    id: "3",
    name: "Snapchat",
    packageName: "com.snapchat.android",
    icon: "chatbubble",
    blocked: true,
  },
  {
    id: "4",
    name: "YouTube",
    packageName: "com.google.android.youtube",
    icon: "logo-youtube",
    blocked: true,
  },
  {
    id: "5",
    name: "Twitter / X",
    packageName: "com.twitter.android",
    icon: "logo-twitter",
    blocked: false,
  },
  {
    id: "6",
    name: "Facebook",
    packageName: "com.facebook.katana",
    icon: "logo-facebook",
    blocked: false,
  },
  {
    id: "7",
    name: "Netflix",
    packageName: "com.netflix.mediaclient",
    icon: "play-circle",
    blocked: false,
  },
  {
    id: "8",
    name: "Spotify",
    packageName: "com.spotify.music",
    icon: "musical-note",
    blocked: false,
  },
  {
    id: "9",
    name: "Reddit",
    packageName: "com.reddit.frontpage",
    icon: "chatbubbles",
    blocked: false,
  },
  {
    id: "10",
    name: "WhatsApp",
    packageName: "com.whatsapp",
    icon: "logo-whatsapp",
    blocked: false,
  },
];

const PRAYER_NAMES: PrayerName[] = [
  "Fajr",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
];

const ALADHAN_KEY_MAP: Record<PrayerName, string> = {
  Fajr: "Fajr",
  Dhuhr: "Dhuhr",
  Asr: "Asr",
  Maghrib: "Maghrib",
  Isha: "Isha",
};

function parseTimeToTodayTimestamp(timeStr: string): number {
  const [timePart] = timeStr.split(" ");
  const [h, m] = timePart.split(":").map(Number);
  const now = new Date();
  const d = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    h,
    m,
    0,
    0
  );
  return d.getTime();
}

const PrayerContext = createContext<PrayerContextType | null>(null);

export function PrayerProvider({ children }: { children: React.ReactNode }) {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [blockedApps, setBlockedApps] =
    useState<BlockedApp[]>(DEFAULT_BLOCKED_APPS);
  const [settings, setSettings] = useState<PrayerSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPrayed, setHasPrayed] = useState(false);
  const [cooldownActive, setCooldownActive] = useState(false);
  const [isBlockingActive, setIsBlockingActive] = useState(false);
  const [secondsUntilNextPrayer, setSecondsUntilNextPrayer] = useState(0);
  const [blockingSecondsRemaining, setBlockingSecondsRemaining] = useState(0);

  const cooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blockingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getNow = () => Date.now();

  const nextPrayer = React.useMemo(() => {
    if (!prayerTimes.length) return null;
    const now = getNow();
    const upcoming = prayerTimes.filter(
      (p) => p.enabled && p.timestamp > now
    );
    return upcoming.length > 0 ? upcoming[0] : prayerTimes.find((p) => p.enabled) ?? null;
  }, [prayerTimes]);

  const currentPrayer = React.useMemo(() => {
    if (!prayerTimes.length) return null;
    const now = getNow();
    const toleranceMs = settings.toleranceMinutes * 60 * 1000;
    return (
      prayerTimes.find(
        (p) =>
          p.enabled &&
          now >= p.timestamp &&
          now <= p.timestamp + toleranceMs
      ) ?? null
    );
  }, [prayerTimes, settings.toleranceMinutes]);

  useEffect(() => {
    if (currentPrayer && !hasPrayed && !cooldownActive) {
      setIsBlockingActive(true);
      const durationMs = settings.blockingDuration * 60 * 1000;
      setBlockingSecondsRemaining(settings.blockingDuration * 60);

      if (blockingTimerRef.current) clearInterval(blockingTimerRef.current);
      let remaining = settings.blockingDuration * 60;
      blockingTimerRef.current = setInterval(() => {
        remaining -= 1;
        setBlockingSecondsRemaining(remaining);
        if (remaining <= 0) {
          clearInterval(blockingTimerRef.current!);
          setIsBlockingActive(false);
          setHasPrayed(false);
        }
      }, 1000);
    } else if (!currentPrayer) {
      setIsBlockingActive(false);
      setHasPrayed(false);
      if (blockingTimerRef.current) clearInterval(blockingTimerRef.current);
    }
  }, [currentPrayer, hasPrayed, cooldownActive, settings.blockingDuration]);

  useEffect(() => {
    if (!nextPrayer) return;
    const tick = () => {
      const now = getNow();
      const diff = Math.max(
        0,
        Math.floor((nextPrayer.timestamp - now) / 1000)
      );
      setSecondsUntilNextPrayer(diff);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [nextPrayer]);

  const fetchPrayerTimes = useCallback(async (s: PrayerSettings) => {
    try {
      const today = new Date();
      const day = today.getDate();
      const month = today.getMonth() + 1;
      const year = today.getFullYear();

      let url = "";
      if (s.latitude !== null && s.longitude !== null) {
        url = `https://api.aladhan.com/v1/timings/${day}-${month}-${year}?latitude=${s.latitude}&longitude=${s.longitude}&method=${s.calculationMethod}`;
      } else {
        url = `https://api.aladhan.com/v1/timingsByCity/${day}-${month}-${year}?city=${encodeURIComponent(s.city)}&country=${encodeURIComponent(s.country)}&method=${s.calculationMethod}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.code === 200) {
        const timings = data.data.timings;
        const times: PrayerTime[] = PRAYER_NAMES.map((name) => ({
          name,
          time: timings[ALADHAN_KEY_MAP[name]],
          timestamp: parseTimeToTodayTimestamp(timings[ALADHAN_KEY_MAP[name]]),
          enabled: s.enabledPrayers[name],
        }));
        setPrayerTimes(times);
        await AsyncStorage.setItem(
          "cached_prayer_times",
          JSON.stringify({ date: `${day}-${month}-${year}`, times })
        );
        return times;
      }
    } catch (e) {
      const cached = await AsyncStorage.getItem("cached_prayer_times");
      if (cached) {
        const parsed = JSON.parse(cached);
        const restoredTimes = parsed.times.map((t: PrayerTime) => ({
          ...t,
          enabled: s.enabledPrayers[t.name],
        }));
        setPrayerTimes(restoredTimes);
      }
    }
    return [];
  }, []);

  const refreshPrayerTimes = useCallback(async () => {
    setIsLoading(true);
    await fetchPrayerTimes(settings);
    setIsLoading(false);
  }, [settings, fetchPrayerTimes]);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      const [savedSettings, savedApps] = await Promise.all([
        AsyncStorage.getItem("prayer_settings"),
        AsyncStorage.getItem("blocked_apps"),
      ]);

      let loadedSettings = defaultSettings;
      if (savedSettings) {
        loadedSettings = { ...defaultSettings, ...JSON.parse(savedSettings) };
        setSettings(loadedSettings);
      }
      if (savedApps) {
        setBlockedApps(JSON.parse(savedApps));
      }

      await fetchPrayerTimes(loadedSettings);
      setIsLoading(false);
    };
    init();
  }, []);

  const markAsPrayed = useCallback(() => {
    if (cooldownActive) return;
    setHasPrayed(true);
    setIsBlockingActive(false);
    if (blockingTimerRef.current) clearInterval(blockingTimerRef.current);
    setCooldownActive(true);
    cooldownRef.current = setTimeout(() => {
      setCooldownActive(false);
    }, 30000);
  }, [cooldownActive]);

  const dismissBlocking = useCallback(() => {
    setIsBlockingActive(false);
  }, []);

  const toggleAppBlocked = useCallback(
    async (appId: string) => {
      const updated = blockedApps.map((a) =>
        a.id === appId ? { ...a, blocked: !a.blocked } : a
      );
      setBlockedApps(updated);
      await AsyncStorage.setItem("blocked_apps", JSON.stringify(updated));
    },
    [blockedApps]
  );

  const updateSettings = useCallback(
    async (partial: Partial<PrayerSettings>) => {
      const updated = { ...settings, ...partial };
      setSettings(updated);
      await AsyncStorage.setItem("prayer_settings", JSON.stringify(updated));
      if (
        partial.city ||
        partial.country ||
        partial.latitude !== undefined ||
        partial.longitude !== undefined ||
        partial.calculationMethod !== undefined ||
        partial.enabledPrayers
      ) {
        await fetchPrayerTimes(updated);
      } else {
        setPrayerTimes((prev) =>
          prev.map((p) => ({
            ...p,
            enabled: updated.enabledPrayers[p.name],
          }))
        );
      }
    },
    [settings, fetchPrayerTimes]
  );

  return (
    <PrayerContext.Provider
      value={{
        prayerTimes,
        nextPrayer,
        currentPrayer,
        isBlockingActive,
        blockedApps,
        settings,
        isLoading,
        hasPrayed,
        cooldownActive,
        secondsUntilNextPrayer,
        blockingSecondsRemaining,
        markAsPrayed,
        toggleAppBlocked,
        updateSettings,
        refreshPrayerTimes,
        dismissBlocking,
      }}
    >
      {children}
    </PrayerContext.Provider>
  );
}

export function usePrayer() {
  const ctx = useContext(PrayerContext);
  if (!ctx) throw new Error("usePrayer must be used within PrayerProvider");
  return ctx;
}
