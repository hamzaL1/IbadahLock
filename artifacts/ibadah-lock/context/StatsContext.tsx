import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { PrayerName } from "./PrayerContext";

interface DayRecord {
  date: string;
  prayers: Record<PrayerName, boolean>;
}

interface StatsContextType {
  streak: number;
  totalPrayed: number;
  todayPrayed: number;
  weeklyData: number[];
  recentDays: DayRecord[];
  logPrayer: (prayer: PrayerName) => Promise<void>;
  getTodayRecord: () => DayRecord;
}

const PRAYER_NAMES: PrayerName[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const StatsContext = createContext<StatsContextType | null>(null);

export function StatsProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<DayRecord[]>([]);

  useEffect(() => {
    AsyncStorage.getItem("prayer_records").then((data) => {
      if (data) setRecords(JSON.parse(data));
    });
  }, []);

  const saveRecords = useCallback(async (r: DayRecord[]) => {
    setRecords(r);
    await AsyncStorage.setItem("prayer_records", JSON.stringify(r));
  }, []);

  const getTodayRecord = useCallback((): DayRecord => {
    const today = todayStr();
    return (
      records.find((r) => r.date === today) ?? {
        date: today,
        prayers: {
          Fajr: false,
          Dhuhr: false,
          Asr: false,
          Maghrib: false,
          Isha: false,
        },
      }
    );
  }, [records]);

  const logPrayer = useCallback(
    async (prayer: PrayerName) => {
      const today = todayStr();
      const existing = records.find((r) => r.date === today);
      let updated: DayRecord[];
      if (existing) {
        updated = records.map((r) =>
          r.date === today
            ? { ...r, prayers: { ...r.prayers, [prayer]: true } }
            : r
        );
      } else {
        const newRecord: DayRecord = {
          date: today,
          prayers: {
            Fajr: false,
            Dhuhr: false,
            Asr: false,
            Maghrib: false,
            Isha: false,
            [prayer]: true,
          },
        };
        updated = [...records, newRecord];
      }
      await saveRecords(updated);
    },
    [records, saveRecords]
  );

  const streak = React.useMemo(() => {
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      const rec = records.find((r) => r.date === key);
      if (!rec) break;
      const prayed = PRAYER_NAMES.filter((p) => rec.prayers[p]).length;
      if (prayed >= 3) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }, [records]);

  const totalPrayed = React.useMemo(
    () =>
      records.reduce(
        (acc, r) =>
          acc + PRAYER_NAMES.filter((p) => r.prayers[p]).length,
        0
      ),
    [records]
  );

  const todayPrayed = React.useMemo(() => {
    const rec = getTodayRecord();
    return PRAYER_NAMES.filter((p) => rec.prayers[p]).length;
  }, [getTodayRecord]);

  const weeklyData = React.useMemo(() => {
    const result: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      const rec = records.find((r) => r.date === key);
      result.push(
        rec ? PRAYER_NAMES.filter((p) => rec.prayers[p]).length : 0
      );
    }
    return result;
  }, [records]);

  return (
    <StatsContext.Provider
      value={{
        streak,
        totalPrayed,
        todayPrayed,
        weeklyData,
        recentDays: records.slice(-7).reverse(),
        logPrayer,
        getTodayRecord,
      }}
    >
      {children}
    </StatsContext.Provider>
  );
}

export function useStats() {
  const ctx = useContext(StatsContext);
  if (!ctx) throw new Error("useStats must be used within StatsProvider");
  return ctx;
}
