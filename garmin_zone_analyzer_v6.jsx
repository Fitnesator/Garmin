import React, { useState, useCallback, useMemo, createContext, useContext } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, Line, ComposedChart, ReferenceLine } from 'recharts';

// ============ TRANSLATIONS ============
const translations = {
  en: {
    // Months
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    // Zone modes
    zoneModes: {
      z2: { label: 'Zone 2', desc: 'Typical for %maxHR zones' },
      z1: { label: 'Zone 1', desc: 'Typical for %LTHR zones' },
      z1z2: { label: 'Zone 1 + 2', desc: 'Combined aerobic time' },
    },
    // Activity names
    activities: {
      running: 'Running', cycling: 'Cycling', indoor_cycling: 'Indoor Cycling',
      walking: 'Walking', hiking: 'Hiking', mountaineering: 'Mountaineering',
      strength_training: 'Strength', swimming: 'Swimming', lap_swimming: 'Pool Swimming',
      open_water_swimming: 'Open Water', fitness_equipment: 'Fitness', elliptical: 'Elliptical',
      other: 'Other', multi_sport: 'Multi Sport', trail_running: 'Trail Running',
      treadmill_running: 'Treadmill', yoga: 'Yoga', rowing: 'Rowing',
      skiing: 'Skiing', cross_country_skiing: 'XC Skiing', snowboarding: 'Snowboarding',
    },
    // UI strings
    title: 'Garmin Zone Analyzer v6',
    subtitle: 'Universal analysis for %maxHR and %LTHR zones',
    mainTitle: 'Aerobic + Z5 Analysis',
    // Landing page
    warningTitle: '⚠️ Important: Different Zone Systems',
    warningText: '<strong>Attia Zone 2</strong> = easy aerobic training (can talk) = 60-70% maxHR = <strong>70-81% LTHR</strong><br/>If your Garmin uses %LTHR zones, your "Zone 2" is actually tempo (Attia Z3)!',
    aerobicBaseTitle: '🧬 Aerobic Base',
    aerobicBaseDesc: 'Mitochondria, fat burning, metabolic flexibility',
    aerobicBaseGoal: 'Goal: 180-240 min/week',
    z5Title: '🔥 Zone 5 (VO2max)',
    z5Desc: '4x4 protocol, strongest predictor of longevity',
    z5Goal: 'Goal: 16-32 min/week',
    dropFiles: 'Drop JSON files here',
    selectFiles: 'Select files',
    exportInstructions: '📁 Export from Garmin:',
    exportPath: 'garmin.com/account → Data Management → Export →',
    noActivitiesError: 'No activities with HR data. Upload *_summarizedActivities.json.',
    // Zone selector
    zoneSelectorTitle: 'Which Garmin zone = your aerobic training?',
    zoneSelectorDesc: 'Select based on your Garmin zone settings. "Aerobic" = easy intensity where you can talk.',
    zoneSelectorTip: '<strong>Tip:</strong> If your zones are based on %LTHR (81-91% for Z2), select "Zone 1". If based on %maxHR (60-70% for Z2), select "Zone 2".',
    // Stats
    activities_count: 'activities',
    tracking: 'Tracking',
    goal: 'Goal',
    avgPerWeek: 'Avg/week',
    compliance: 'Compliance',
    weeksMetGoal: 'weeks met goal',
    // Protocol cards
    aerobicProtocolTitle: 'Aerobic Base',
    aerobicProtocolDesc: 'Mitochondria, fat burning, < 2 mmol/l lactate',
    z5ProtocolTitle: 'Zone 5 - VO2max',
    z5ProtocolDesc: '4x4 protocol, strongest predictor of longevity',
    minPerWeek: 'm/week',
    // View modes
    year: 'Year',
    months_view: 'Months',
    weeks: 'Weeks',
    // Charts
    yearlyTrendTitle: 'Aerobic training trend across years',
    aerobicMinWeek: 'Aerobic min/week',
    z5MinWeek: 'Z5 min/week',
    monthlyOverview: 'Monthly overview',
    weeklyAverages: 'weekly averages',
    aerobicGoal: 'Aerobic goal',
    z5Goal_label: 'Z5 goal',
    month: 'Month',
    total: 'Total',
    weeksCount: 'Weeks',
    weeklyDistTitle: 'Weekly distribution',
    allWeeks: 'all weeks',
    average: 'Average',
    median: 'Median',
    active: 'Active',
    weeksLabel: 'weeks',
    withoutActivity: 'without activity',
    withActivity: 'With activity',
    noActivity: 'No activity',
    week: 'Week',
    noTraining: 'No training',
    activitiesLabel: 'Activities:',
    activityByType: 'Aerobic % by activity',
    aerobicPct: 'Aerobic %',
    z5Pct: 'Z5 %',
    allZonesAcrossYears: 'All zones across years',
    footer: 'Attia protocol | Aerobic: 180-240 min/week | Z5: 16-32 min/week (4x4)',
  },
  cz: {
    // Months
    months: ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čvn', 'Čvc', 'Srp', 'Zář', 'Říj', 'Lis', 'Pro'],
    // Zone modes
    zoneModes: {
      z2: { label: 'Zóna 2', desc: 'Typické pro %maxHR zóny' },
      z1: { label: 'Zóna 1', desc: 'Typické pro %LTHR zóny' },
      z1z2: { label: 'Zóna 1 + 2', desc: 'Kombinovaný aerobní čas' },
    },
    // Activity names
    activities: {
      running: 'Běh', cycling: 'Kolo', indoor_cycling: 'Kolo indoor',
      walking: 'Chůze', hiking: 'Turistika', mountaineering: 'Horolezectví',
      strength_training: 'Síla', swimming: 'Plavání', lap_swimming: 'Plavání bazén',
      open_water_swimming: 'Plavání open', fitness_equipment: 'Fitness', elliptical: 'Eliptický',
      other: 'Ostatní', multi_sport: 'Multi sport', trail_running: 'Trail běh',
      treadmill_running: 'Běžecký pás', yoga: 'Jóga', rowing: 'Veslování',
      skiing: 'Lyžování', cross_country_skiing: 'Běžky', snowboarding: 'Snowboard',
    },
    // UI strings
    title: 'Garmin Zone Analyzer v6',
    subtitle: 'Univerzální analýza pro %maxHR i %LTHR zóny',
    mainTitle: 'Aerobní + Z5 Analýza',
    // Landing page
    warningTitle: '⚠️ Důležité: Různé systémy zón',
    warningText: '<strong>Attia Zone 2</strong> = lehký aerobní trénink (můžete mluvit) = 60-70% maxHR = <strong>70-81% LTHR</strong><br/>Pokud máte Garmin nastavený na %LTHR, vaše "Zone 2" je ve skutečnosti tempo (Attia Z3)!',
    aerobicBaseTitle: '🧬 Aerobní základ',
    aerobicBaseDesc: 'Mitochondrie, spalování tuků, metabolická flexibilita',
    aerobicBaseGoal: 'Cíl: 180-240 min/týden',
    z5Title: '🔥 Zóna 5 (VO2max)',
    z5Desc: '4x4 protokol, nejsilnější prediktor dlouhověkosti',
    z5Goal: 'Cíl: 16-32 min/týden',
    dropFiles: 'Přetáhněte JSON soubory',
    selectFiles: 'Vyberte soubory',
    exportInstructions: '📁 Export z Garminu:',
    exportPath: 'garmin.com/account → Data Management → Export →',
    noActivitiesError: 'Žádné aktivity s HR daty. Nahrajte *_summarizedActivities.json.',
    // Zone selector
    zoneSelectorTitle: 'Která Garmin zóna = váš aerobní trénink?',
    zoneSelectorDesc: 'Vyberte podle vašeho nastavení zón v Garminu. "Aerobní" = lehká intenzita, kde můžete mluvit.',
    zoneSelectorTip: '<strong>Tip:</strong> Pokud máte zóny podle %LTHR (81-91% pro Z2), vyberte "Zóna 1". Pokud máte zóny podle %maxHR (60-70% pro Z2), vyberte "Zóna 2".',
    // Stats
    activities_count: 'aktivit',
    tracking: 'Sledování',
    goal: 'Cíl',
    avgPerWeek: 'Průměr/týden',
    compliance: 'Plnění',
    weeksMetGoal: 'týdnů splnilo cíl',
    // Protocol cards
    aerobicProtocolTitle: 'Aerobní základ',
    aerobicProtocolDesc: 'Mitochondrie, spalování tuků, < 2 mmol/l laktátu',
    z5ProtocolTitle: 'Zóna 5 - VO2max',
    z5ProtocolDesc: '4x4 protokol, nejsilnější prediktor dlouhověkosti',
    minPerWeek: 'm/týden',
    // View modes
    year: 'Rok',
    months_view: 'Měsíce',
    weeks: 'Týdny',
    // Charts
    yearlyTrendTitle: 'Trend aerobního tréninku napříč roky',
    aerobicMinWeek: 'Aerobní min/týden',
    z5MinWeek: 'Z5 min/týden',
    monthlyOverview: 'Měsíční přehled',
    weeklyAverages: 'týdenní průměry',
    aerobicGoal: 'Aerobní cíl',
    z5Goal_label: 'Z5 cíl',
    month: 'Měsíc',
    total: 'Celkem',
    weeksCount: 'Týdnů',
    weeklyDistTitle: 'Týdenní distribuce',
    allWeeks: 'všechny týdny',
    average: 'Průměr',
    median: 'Medián',
    active: 'Aktivní',
    weeksLabel: 'týdnů',
    withoutActivity: 'bez aktivity',
    withActivity: 'S aktivitou',
    noActivity: 'Bez aktivity',
    week: 'Týden',
    noTraining: 'Žádný trénink',
    activitiesLabel: 'Aktivity:',
    activityByType: 'Aerobní % podle aktivity',
    aerobicPct: 'Aerobní %',
    z5Pct: 'Z5 %',
    allZonesAcrossYears: 'Všechny zóny napříč roky',
    footer: 'Attia protokol | Aerobní: 180-240 min/týden | Z5: 16-32 min/týden (4x4)',
  }
};

// Language context
const LangContext = createContext('en');
const useLang = () => useContext(LangContext);
const useT = () => {
  const lang = useLang();
  return translations[lang];
};

// ============ CONSTANTS ============
const COLORS = ['#94a3b8', '#60a5fa', '#34d399', '#fbbf24', '#f97316', '#ef4444'];
const ATTIA_AEROBIC_MIN = 180;
const ATTIA_Z5_MIN = 16;

// ============ UTILITIES ============
function formatTime(seconds) {
  if (!seconds || seconds < 0) return '0m';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function formatMinutes(minutes) {
  if (!minutes || minutes < 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function getISOWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function parseGarminData(jsonData) {
  let activities = [];
  if (Array.isArray(jsonData)) {
    jsonData.forEach(item => {
      if (item?.summarizedActivitiesExport) {
        activities = [...activities, ...item.summarizedActivitiesExport];
      } else if (item?.activityId || item?.beginTimestamp) {
        activities.push(item);
      }
    });
  } else if (jsonData?.summarizedActivitiesExport) {
    activities = jsonData.summarizedActivitiesExport;
  }
  return activities.filter(act => {
    if (!act.beginTimestamp) return false;
    for (let i = 0; i <= 5; i++) {
      if (act[`hrTimeInZone_${i}`] !== undefined && act[`hrTimeInZone_${i}`] > 0) return true;
    }
    return false;
  });
}

function analyzeActivities(activities, monthNames) {
  const yearlyData = {};
  const activityTypeData = {};

  activities.forEach(act => {
    const timestamp = act.beginTimestamp;
    const date = new Date(timestamp > 1e12 ? timestamp : timestamp * 1000);
    const year = date.getFullYear();
    const month = date.getMonth();
    const week = getISOWeek(date);
    const yearKey = year.toString();
    const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
    const weekKey = `${year}-W${String(week).padStart(2, '0')}`;
    const actType = act.activityType || 'unknown';

    if (year < 2010 || year > 2030) return;

    if (!yearlyData[yearKey]) {
      yearlyData[yearKey] = { zones: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, activities: 0, months: {}, weeks: {} };
    }
    if (!yearlyData[yearKey].months[monthKey]) {
      yearlyData[yearKey].months[monthKey] = { zones: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, activities: 0, month, weeks: new Set(), activityTypes: {} };
    }
    if (!yearlyData[yearKey].weeks[weekKey]) {
      yearlyData[yearKey].weeks[weekKey] = { zones: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, activities: 0, activityTypes: {} };
    }
    yearlyData[yearKey].months[monthKey].weeks.add(weekKey);

    if (!activityTypeData[actType]) {
      activityTypeData[actType] = { zones: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, count: 0, byYear: {} };
    }
    if (!activityTypeData[actType].byYear[yearKey]) {
      activityTypeData[actType].byYear[yearKey] = { zones: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, count: 0 };
    }

    for (let i = 0; i <= 5; i++) {
      const zoneTime = (act[`hrTimeInZone_${i}`] || 0) / 1000;
      yearlyData[yearKey].zones[i] += zoneTime;
      yearlyData[yearKey].months[monthKey].zones[i] += zoneTime;
      yearlyData[yearKey].weeks[weekKey].zones[i] += zoneTime;
      activityTypeData[actType].zones[i] += zoneTime;
      activityTypeData[actType].byYear[yearKey].zones[i] += zoneTime;
    }

    yearlyData[yearKey].activities++;
    yearlyData[yearKey].months[monthKey].activities++;
    yearlyData[yearKey].weeks[weekKey].activities++;
    yearlyData[yearKey].months[monthKey].activityTypes[actType] = (yearlyData[yearKey].months[monthKey].activityTypes[actType] || 0) + 1;
    yearlyData[yearKey].weeks[weekKey].activityTypes[actType] = (yearlyData[yearKey].weeks[weekKey].activityTypes[actType] || 0) + 1;
    activityTypeData[actType].count++;
    activityTypeData[actType].byYear[yearKey].count++;
  });

  return { yearlyData, activityTypeData, totalActivities: activities.length };
}

function calculateYearStats(yearData, aerobicZones, yearNum, monthNames) {
  if (!yearData) return null;

  const total = Object.values(yearData.zones).reduce((a, b) => a + b, 0);
  const activeWeeks = Object.values(yearData.weeks).filter(w => w.activities > 0);
  const getAerobicTime = (zones) => aerobicZones.reduce((sum, z) => sum + (zones[z] || 0), 0);

  const weeklyAerobic = activeWeeks.map(w => getAerobicTime(w.zones) / 60);
  const weeklyZ5 = activeWeeks.map(w => w.zones[5] / 60);

  const avgWeeklyAerobic = weeklyAerobic.length > 0 ? weeklyAerobic.reduce((a, b) => a + b, 0) / weeklyAerobic.length : 0;
  const avgWeeklyZ5 = weeklyZ5.length > 0 ? weeklyZ5.reduce((a, b) => a + b, 0) / weeklyZ5.length : 0;

  const weeksAerobicGoal = weeklyAerobic.filter(t => t >= ATTIA_AEROBIC_MIN).length;
  const weeksZ5Goal = weeklyZ5.filter(t => t >= ATTIA_Z5_MIN).length;

  const monthlyStats = Object.entries(yearData.months)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, data]) => {
      const monthTotal = Object.values(data.zones).reduce((a, b) => a + b, 0);
      const monthWeeks = Array.from(data.weeks || []).map(wk => yearData.weeks[wk]).filter(Boolean).filter(w => w.activities > 0);
      const numWeeks = monthWeeks.length || 1;

      const avgWeeklyAerobicInMonth = monthWeeks.length > 0
        ? monthWeeks.reduce((sum, w) => sum + getAerobicTime(w.zones) / 60, 0) / monthWeeks.length : 0;
      const avgWeeklyZ5InMonth = monthWeeks.length > 0
        ? monthWeeks.reduce((sum, w) => sum + w.zones[5] / 60, 0) / monthWeeks.length : 0;

      return {
        month: monthNames[data.month],
        monthNum: data.month,
        aerobicHours: getAerobicTime(data.zones) / 3600,
        aerobicMinutes: getAerobicTime(data.zones) / 60,
        z5Hours: data.zones[5] / 3600,
        totalHours: monthTotal / 3600,
        activities: data.activities,
        numWeeks,
        avgWeeklyAerobic: avgWeeklyAerobicInMonth,
        avgWeeklyZ5: avgWeeklyZ5InMonth,
        meetsAerobicGoal: avgWeeklyAerobicInMonth >= ATTIA_AEROBIC_MIN,
        meetsZ5Goal: avgWeeklyZ5InMonth >= ATTIA_Z5_MIN,
        activityTypes: data.activityTypes || {}
      };
    });

  const currentYear = new Date().getFullYear();
  const currentWeek = getISOWeek(new Date());
  const year = parseInt(yearNum) || currentYear;
  const maxWeek = year < currentYear ? 52 : (year === currentYear ? currentWeek : 52);

  const weeklyDistribution = [];
  for (let w = 1; w <= maxWeek; w++) {
    const weekKey = `${year}-W${String(w).padStart(2, '0')}`;
    const weekData = yearData.weeks[weekKey];
    const aerobic = weekData ? getAerobicTime(weekData.zones) / 60 : 0;
    const z5 = weekData ? weekData.zones[5] / 60 : 0;
    const hasActivity = weekData && weekData.activities > 0;
    weeklyDistribution.push({
      week: w,
      aerobic,
      z5,
      meetsAerobic: aerobic >= ATTIA_AEROBIC_MIN,
      meetsZ5: z5 >= ATTIA_Z5_MIN,
      hasActivity,
      activityTypes: weekData?.activityTypes || {}
    });
  }

  const totalAerobic = getAerobicTime(yearData.zones);

  return {
    total,
    zones: yearData.zones,
    activities: yearData.activities,
    totalAerobic,
    avgWeeklyAerobic,
    avgWeeklyZ5,
    weeksAerobicGoal,
    weeksZ5Goal,
    totalWeeks: activeWeeks.length,
    totalWeeksInYear: maxWeek,
    aerobicCompliance: activeWeeks.length > 0 ? (weeksAerobicGoal / activeWeeks.length * 100) : 0,
    z5Compliance: activeWeeks.length > 0 ? (weeksZ5Goal / activeWeeks.length * 100) : 0,
    monthlyStats,
    weeklyDistribution,
    zonePercents: Object.fromEntries([0,1,2,3,4,5].map(i => [`z${i}`, total > 0 ? (yearData.zones[i] / total * 100) : 0])),
    medianWeeklyAerobic: weeklyAerobic.length > 0 ? [...weeklyAerobic].sort((a,b) => a-b)[Math.floor(weeklyAerobic.length/2)] : 0,
  };
}

// ============ COMPONENTS ============
function LanguageToggle({ lang, setLang }) {
  return (
    <div className="flex bg-gray-700 rounded overflow-hidden">
      <button
        onClick={() => setLang('cz')}
        className={`px-2 py-1 text-xs font-medium ${lang === 'cz' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
      >
        🇨🇿 CZ
      </button>
      <button
        onClick={() => setLang('en')}
        className={`px-2 py-1 text-xs font-medium ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
      >
        🇬🇧 EN
      </button>
    </div>
  );
}

function ZoneModeSelector({ value, onChange }) {
  const t = useT();
  return (
    <div className="bg-blue-900/30 rounded-xl p-4 border border-blue-700/50">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">⚙️</span>
        <h3 className="font-semibold">{t.zoneSelectorTitle}</h3>
      </div>
      <p className="text-xs text-gray-400 mb-3">{t.zoneSelectorDesc}</p>
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(t.zoneModes).map(([key, mode]) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`p-3 rounded-lg text-left transition-all ${
              value === key
                ? 'bg-emerald-600 border-emerald-400 border-2'
                : 'bg-gray-700/50 border-gray-600 border hover:bg-gray-700'
            }`}
          >
            <div className="font-semibold text-sm">{mode.label}</div>
            <div className="text-xs text-gray-300 mt-1">{mode.desc}</div>
          </button>
        ))}
      </div>
      <div className="mt-3 text-xs text-gray-400" dangerouslySetInnerHTML={{ __html: t.zoneSelectorTip }} />
    </div>
  );
}

function ProtocolCard({ title, icon, color, current, target, unit, compliance, weeksGoal, totalWeeks, description }) {
  const t = useT();
  const score = Math.min(100, (current / target) * 100);
  const scoreColor = score >= 100 ? 'text-emerald-400' : score >= 75 ? 'text-yellow-400' : 'text-red-400';
  const barColor = score >= 100 ? 'bg-emerald-500' : score >= 75 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{icon}</span>
        <h3 className="font-semibold text-sm">{title}</h3>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-gray-700/50 rounded-lg p-2">
          <div className="text-xs text-gray-400">{t.goal}</div>
          <div className="text-base font-bold" style={{ color }}>{target}{unit}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2">
          <div className="text-xs text-gray-400">{t.avgPerWeek}</div>
          <div className={`text-base font-bold ${scoreColor}`}>{formatMinutes(current)}</div>
        </div>
      </div>
      <div className="mb-2">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">{t.compliance}</span>
          <span className={scoreColor}>{score.toFixed(0)}%</span>
        </div>
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.min(100, score)}%` }} />
        </div>
      </div>
      <div className="text-xs text-gray-400">
        <strong className="text-gray-300">{weeksGoal}</strong>/{totalWeeks} {t.weeksMetGoal} ({compliance.toFixed(0)}%)
      </div>
      <div className="mt-2 text-xs text-gray-500 italic">{description}</div>
    </div>
  );
}

function MonthlyChart({ stats, year, zoneLabel }) {
  const t = useT();
  if (!stats || stats.monthlyStats.length === 0) return null;

  const formatActivityName = (name) => t.activities[name] || name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const CustomMonthTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0]?.payload;
    if (!data) return null;
    const actTypes = Object.entries(data.activityTypes || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);

    return (
      <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 text-xs shadow-lg">
        <div className="font-bold text-white mb-2">{label} - {data.activities} {t.activities_count}</div>
        <div className="text-emerald-400">{zoneLabel}: {formatMinutes(data.avgWeeklyAerobic)}/{t.week.toLowerCase()}</div>
        <div className="text-red-400">Z5: {formatMinutes(data.avgWeeklyZ5)}/{t.week.toLowerCase()}</div>
        {actTypes.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-600">
            <div className="text-gray-400 mb-1">{t.activitiesLabel}</div>
            {actTypes.map(([type, count]) => (
              <div key={type} className="text-gray-300">• {formatActivityName(type)}: {count}×</div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <h3 className="font-semibold mb-3">{t.monthlyOverview} {year} - {t.weeklyAverages} ({zoneLabel})</h3>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={stats.monthlyStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} />
            <YAxis stroke="#9ca3af" fontSize={10} tickFormatter={(v) => `${v}m`} domain={[0, 'auto']} />
            <Tooltip content={<CustomMonthTooltip />} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <ReferenceLine y={ATTIA_AEROBIC_MIN} stroke="#34d399" strokeDasharray="5 5" label={{ value: t.aerobicGoal, fill: '#34d399', fontSize: 9 }} />
            <ReferenceLine y={ATTIA_Z5_MIN} stroke="#ef4444" strokeDasharray="5 5" label={{ value: t.z5Goal_label, fill: '#ef4444', fontSize: 9 }} />
            <Bar dataKey="avgWeeklyAerobic" name={`${zoneLabel} ${t.minPerWeek}`} fill="#34d399" radius={[4, 4, 0, 0]} />
            <Bar dataKey="avgWeeklyZ5" name={`Z5 ${t.minPerWeek}`} fill="#ef4444" radius={[4, 4, 0, 0]} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700">
              <th className="text-left py-1">{t.month}</th>
              <th className="text-right">{zoneLabel}/{t.week.toLowerCase()}</th>
              <th className="text-right">Z5/{t.week.toLowerCase()}</th>
              <th className="text-right">{zoneLabel} {t.total.toLowerCase()}</th>
              <th className="text-right">{t.weeksCount}</th>
            </tr>
          </thead>
          <tbody>
            {stats.monthlyStats.map((m, i) => (
              <tr key={i} className="border-b border-gray-700/50">
                <td className="py-1">{m.month}</td>
                <td className={`text-right ${m.meetsAerobicGoal ? 'text-emerald-400' : 'text-gray-300'}`}>
                  {formatMinutes(m.avgWeeklyAerobic)} {m.meetsAerobicGoal && '✓'}
                </td>
                <td className={`text-right ${m.meetsZ5Goal ? 'text-red-400' : 'text-gray-300'}`}>
                  {formatMinutes(m.avgWeeklyZ5)} {m.meetsZ5Goal && '✓'}
                </td>
                <td className="text-right text-gray-400">{m.aerobicHours.toFixed(1)}h</td>
                <td className="text-right text-gray-400">{m.numWeeks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function WeeklyDistributionChart({ stats, zoneLabel }) {
  const t = useT();
  if (!stats || stats.weeklyDistribution.length === 0) return null;

  const inactiveWeeks = stats.weeklyDistribution.filter(w => !w.hasActivity).length;
  const activeWeeksCount = stats.weeklyDistribution.filter(w => w.hasActivity).length;

  const formatActivityName = (name) => t.activities[name] || name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const CustomBar = (props) => {
    const { x, y, width, height, payload, dataKey } = props;
    const isInactive = !payload.hasActivity;
    if (dataKey === 'aerobic') {
      return <rect x={x} y={y} width={width} height={height} fill={isInactive ? '#374151' : '#34d399'} opacity={isInactive ? 0.3 : 0.8} />;
    }
    return <rect x={x} y={y} width={width} height={height} fill="#ef4444" opacity={0.8} />;
  };

  const CustomWeekTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0]?.payload;
    if (!data) return null;
    const actTypes = Object.entries(data.activityTypes || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const totalActs = Object.values(data.activityTypes || {}).reduce((a, b) => a + b, 0);

    return (
      <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 text-xs shadow-lg">
        <div className="font-bold text-white mb-2">
          {t.week} {data.week} {!data.hasActivity && <span className="text-gray-500">({t.noActivity.toLowerCase()})</span>}
        </div>
        {data.hasActivity ? (
          <>
            <div className="text-emerald-400">{zoneLabel}: {formatMinutes(data.aerobic)}</div>
            <div className="text-red-400">Z5: {formatMinutes(data.z5)}</div>
            {actTypes.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-600">
                <div className="text-gray-400 mb-1">{totalActs} {t.activities_count}:</div>
                {actTypes.map(([type, count]) => (
                  <div key={type} className="text-gray-300">• {formatActivityName(type)}: {count}×</div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-gray-500 italic">{t.noTraining}</div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <h3 className="font-semibold mb-2">{t.weeklyDistTitle} ({zoneLabel} + Z5) - {t.allWeeks}</h3>
      <p className="text-xs text-gray-400 mb-3">
        {t.average}: <strong className="text-emerald-400">{formatMinutes(stats.avgWeeklyAerobic)}</strong> |
        {t.median}: <strong className="text-emerald-300">{formatMinutes(stats.medianWeeklyAerobic)}</strong> |
        Z5: <strong className="text-red-400">{formatMinutes(stats.avgWeeklyZ5)}</strong> |
        {t.active}: <strong className="text-blue-400">{activeWeeksCount}/{stats.weeklyDistribution.length}</strong> {t.weeksLabel}
        {inactiveWeeks > 0 && <span className="text-gray-500"> ({inactiveWeeks} {t.withoutActivity})</span>}
      </p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={stats.weeklyDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="week" stroke="#9ca3af" fontSize={8} interval={3} tickFormatter={(v) => `W${v}`} />
            <YAxis stroke="#9ca3af" fontSize={9} tickFormatter={(v) => `${v}m`} />
            <Tooltip content={<CustomWeekTooltip />} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <ReferenceLine y={ATTIA_AEROBIC_MIN} stroke="#34d399" strokeDasharray="3 3" label={{ value: `${ATTIA_AEROBIC_MIN}m`, fill: '#34d399', fontSize: 8 }} />
            <ReferenceLine y={ATTIA_Z5_MIN} stroke="#ef4444" strokeDasharray="3 3" />
            <Bar dataKey="aerobic" name={zoneLabel} shape={<CustomBar dataKey="aerobic" />} />
            <Bar dataKey="z5" name="Z5" fill="#ef4444" opacity={0.8} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-500 rounded"></span> {t.withActivity}</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-gray-600 opacity-50 rounded"></span> {t.noActivity}</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500 rounded"></span> Z5</span>
      </div>
    </div>
  );
}

function ActivityTypeCard({ activityTypeData, selectedYear, aerobicZones }) {
  const t = useT();
  const formatActivityName = (name) => t.activities[name] || name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const data = useMemo(() => {
    return Object.entries(activityTypeData)
      .map(([type, d]) => {
        const yearData = selectedYear === 'all' ? d : d.byYear[selectedYear];
        if (!yearData) return null;
        const total = Object.values(yearData.zones).reduce((a, b) => a + b, 0);
        if (total < 60) return null;
        const aerobicTime = aerobicZones.reduce((sum, z) => sum + (yearData.zones[z] || 0), 0);
        return {
          name: formatActivityName(type),
          aerobic: total > 0 ? (aerobicTime / total * 100) : 0,
          z5: total > 0 ? (yearData.zones[5] / total * 100) : 0,
          hours: total / 3600,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.aerobic - a.aerobic)
      .slice(0, 8);
  }, [activityTypeData, selectedYear, aerobicZones, t]);

  if (data.length === 0) return null;

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <h3 className="font-semibold mb-3">{t.activityByType}</h3>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis type="number" stroke="#9ca3af" fontSize={10} tickFormatter={(v) => `${v}%`} domain={[0, 100]} />
            <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={10} width={95} tick={{ fill: '#d1d5db' }} />
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '11px' }} formatter={(v) => `${v.toFixed(1)}%`} />
            <Bar dataKey="aerobic" name={t.aerobicPct} fill="#34d399" />
            <Bar dataKey="z5" name={t.z5Pct} fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ZoneBar({ stats }) {
  if (!stats) return null;
  const zones = [0, 1, 2, 3, 4, 5].map(i => ({ zone: i, name: `Z${i}`, color: COLORS[i] }));

  return (
    <div className="grid grid-cols-6 gap-1">
      {zones.map((z) => {
        const pct = stats.zonePercents[`z${z.zone}`] || 0;
        const time = stats.zones[z.zone] || 0;
        return (
          <div key={z.zone} className="bg-gray-800 rounded-lg p-2 text-center" style={{ borderBottom: `3px solid ${z.color}` }}>
            <div className="text-xs text-gray-400">{z.name}</div>
            <div className="text-base font-bold" style={{ color: z.color }}>{pct.toFixed(1)}%</div>
            <div className="text-xs text-gray-500">{formatTime(time)}</div>
          </div>
        );
      })}
    </div>
  );
}

function YearlyTrendChart({ yearlyData, aerobicZones, monthNames }) {
  const t = useT();
  const chartData = useMemo(() => {
    const years = Object.keys(yearlyData).sort();
    return years.map(year => {
      const stats = calculateYearStats(yearlyData[year], aerobicZones, year, monthNames);
      if (!stats) return null;
      return { year, avgWeeklyAerobic: stats.avgWeeklyAerobic, avgWeeklyZ5: stats.avgWeeklyZ5 };
    }).filter(Boolean);
  }, [yearlyData, aerobicZones, monthNames]);

  if (chartData.length === 0) return null;

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <h3 className="font-semibold mb-3">{t.yearlyTrendTitle}</h3>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="year" stroke="#9ca3af" fontSize={10} />
            <YAxis stroke="#34d399" fontSize={10} tickFormatter={(v) => `${v}m`} />
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '11px' }} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <ReferenceLine y={ATTIA_AEROBIC_MIN} stroke="#34d399" strokeDasharray="5 5" />
            <Line type="monotone" dataKey="avgWeeklyAerobic" name={t.aerobicMinWeek} stroke="#34d399" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="avgWeeklyZ5" name={t.z5MinWeek} stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============
export default function GarminZoneAnalyzer() {
  const [lang, setLang] = useState('en');
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [viewMode, setViewMode] = useState('year');
  const [zoneMode, setZoneMode] = useState('z2');

  const t = translations[lang];
  const aerobicZones = { z2: [2], z1: [1], z1z2: [1, 2] }[zoneMode];
  const zoneLabel = t.zoneModes[zoneMode].label;

  const processFiles = useCallback(async (files) => {
    setLoading(true);
    setError(null);
    try {
      let allActivities = [];
      for (const file of files) {
        if (file.name.endsWith('.json')) {
          const text = await file.text();
          const json = JSON.parse(text);
          const activities = parseGarminData(json);
          allActivities = [...allActivities, ...activities];
        }
      }
      if (allActivities.length === 0) {
        throw new Error(t.noActivitiesError);
      }
      const analysis = analyzeActivities(allActivities, t.months);
      setRawData(analysis);
      const years = Object.keys(analysis.yearlyData).sort();
      if (years.length > 0) setSelectedYear(years[years.length - 1]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [t]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(Array.from(e.dataTransfer.files));
  }, [processFiles]);

  const handleFileSelect = useCallback((e) => {
    processFiles(Array.from(e.target.files));
  }, [processFiles]);

  const years = useMemo(() => rawData ? Object.keys(rawData.yearlyData).sort() : [], [rawData]);

  const selectedYearStats = useMemo(() => {
    if (!rawData || !selectedYear || !rawData.yearlyData[selectedYear]) return null;
    return calculateYearStats(rawData.yearlyData[selectedYear], aerobicZones, selectedYear, t.months);
  }, [rawData, selectedYear, aerobicZones, t.months]);

  if (!rawData) {
    return (
      <LangContext.Provider value={lang}>
        <div className="min-h-screen bg-gray-900 text-white p-6">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-start mb-6">
              <div className="text-center flex-1">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-emerald-400 to-orange-400 bg-clip-text text-transparent mb-2">
                  {t.title}
                </h1>
                <p className="text-gray-400 text-sm">{t.subtitle}</p>
              </div>
              <LanguageToggle lang={lang} setLang={setLang} />
            </div>

            <div className="bg-amber-900/30 rounded-xl p-4 border border-amber-700/50 mb-5">
              <h3 className="font-bold text-amber-400 mb-2">{t.warningTitle}</h3>
              <p className="text-xs text-gray-300" dangerouslySetInnerHTML={{ __html: t.warningText }} />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              <div className="bg-emerald-900/30 rounded-xl p-4 border border-emerald-700/50">
                <h3 className="font-bold text-emerald-400 mb-2">{t.aerobicBaseTitle}</h3>
                <p className="text-xs text-gray-300 mb-2">{t.aerobicBaseDesc}</p>
                <p className="text-sm"><strong className="text-emerald-300">{t.aerobicBaseGoal}</strong></p>
              </div>
              <div className="bg-red-900/30 rounded-xl p-4 border border-red-700/50">
                <h3 className="font-bold text-red-400 mb-2">{t.z5Title}</h3>
                <p className="text-xs text-gray-300 mb-2">{t.z5Desc}</p>
                <p className="text-sm"><strong className="text-red-300">{t.z5Goal}</strong></p>
              </div>
            </div>

            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragOver ? 'border-emerald-400 bg-emerald-900/20' : 'border-gray-600'}`}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
            >
              <div className="text-4xl mb-2">📊</div>
              <h2 className="text-lg font-semibold mb-2">{t.dropFiles}</h2>
              <label className="inline-block bg-emerald-600 hover:bg-emerald-700 px-5 py-2 rounded-lg cursor-pointer transition-colors text-sm">
                {t.selectFiles}
                <input type="file" multiple accept=".json" onChange={handleFileSelect} className="hidden" />
              </label>
            </div>

            {loading && <div className="mt-4 text-center"><div className="animate-spin w-6 h-6 border-4 border-emerald-400 border-t-transparent rounded-full mx-auto"></div></div>}
            {error && <div className="mt-4 bg-red-900/50 border border-red-700 rounded-lg p-3 text-red-300 text-sm">{error}</div>}

            <div className="mt-5 bg-gray-800 rounded-xl p-4 border border-gray-700 text-xs">
              <h3 className="font-semibold mb-2 text-emerald-400">{t.exportInstructions}</h3>
              <p className="text-gray-300">{t.exportPath} <code className="bg-gray-700 px-1 rounded">DI_CONNECT/DI-Connect-Fitness/*_summarizedActivities.json</code></p>
            </div>
          </div>
        </div>
      </LangContext.Provider>
    );
  }

  return (
    <LangContext.Provider value={lang}>
      <div className="min-h-screen bg-gray-900 text-white p-3">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-red-400 bg-clip-text text-transparent">
                {t.mainTitle}
              </h1>
              <p className="text-gray-400 text-xs">{rawData.totalActivities} {t.activities_count} | {t.tracking}: <strong className="text-emerald-400">{zoneLabel}</strong></p>
            </div>
            <div className="flex items-center gap-2">
              <LanguageToggle lang={lang} setLang={setLang} />
              <select value={selectedYear || ''} onChange={(e) => setSelectedYear(e.target.value)} className="bg-gray-700 rounded px-3 py-1.5 text-sm border border-gray-600">
                {years.map(y => (<option key={y} value={y}>{y}</option>))}
              </select>
              <div className="flex bg-gray-700 rounded overflow-hidden">
                <button onClick={() => setViewMode('year')} className={`px-3 py-1.5 text-xs ${viewMode === 'year' ? 'bg-emerald-600' : ''}`}>{t.year}</button>
                <button onClick={() => setViewMode('month')} className={`px-3 py-1.5 text-xs ${viewMode === 'month' ? 'bg-emerald-600' : ''}`}>{t.months_view}</button>
                <button onClick={() => setViewMode('weeks')} className={`px-3 py-1.5 text-xs ${viewMode === 'weeks' ? 'bg-emerald-600' : ''}`}>{t.weeks}</button>
              </div>
              <button onClick={() => { setRawData(null); setError(null); }} className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-xs">Reset</button>
            </div>
          </div>

          <ZoneModeSelector value={zoneMode} onChange={setZoneMode} />
          <ZoneBar stats={selectedYearStats} />

          <div className="grid grid-cols-2 gap-4">
            <ProtocolCard
              title={`${t.aerobicProtocolTitle} (${zoneLabel})`}
              icon="🧬"
              color="#34d399"
              current={selectedYearStats?.avgWeeklyAerobic || 0}
              target={ATTIA_AEROBIC_MIN}
              unit={t.minPerWeek}
              compliance={selectedYearStats?.aerobicCompliance || 0}
              weeksGoal={selectedYearStats?.weeksAerobicGoal || 0}
              totalWeeks={selectedYearStats?.totalWeeks || 0}
              description={t.aerobicProtocolDesc}
            />
            <ProtocolCard
              title={t.z5ProtocolTitle}
              icon="🔥"
              color="#ef4444"
              current={selectedYearStats?.avgWeeklyZ5 || 0}
              target={ATTIA_Z5_MIN}
              unit={t.minPerWeek}
              compliance={selectedYearStats?.z5Compliance || 0}
              weeksGoal={selectedYearStats?.weeksZ5Goal || 0}
              totalWeeks={selectedYearStats?.totalWeeks || 0}
              description={t.z5ProtocolDesc}
            />
          </div>

          {viewMode === 'year' && (
            <div className="grid grid-cols-2 gap-4">
              <YearlyTrendChart yearlyData={rawData.yearlyData} aerobicZones={aerobicZones} monthNames={t.months} />
              <ActivityTypeCard activityTypeData={rawData.activityTypeData} selectedYear={selectedYear} aerobicZones={aerobicZones} />
            </div>
          )}

          {viewMode === 'month' && (
            <MonthlyChart stats={selectedYearStats} year={selectedYear} zoneLabel={zoneLabel} />
          )}

          {viewMode === 'weeks' && (
            <WeeklyDistributionChart stats={selectedYearStats} zoneLabel={zoneLabel} />
          )}

          <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
            <h3 className="font-semibold mb-3">{t.allZonesAcrossYears}</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={years.map(year => {
                  const data = rawData.yearlyData[year];
                  const total = Object.values(data.zones).reduce((a, b) => a + b, 0);
                  return {
                    year,
                    z0: total > 0 ? (data.zones[0] / total * 100) : 0,
                    z1: total > 0 ? (data.zones[1] / total * 100) : 0,
                    z2: total > 0 ? (data.zones[2] / total * 100) : 0,
                    z3: total > 0 ? (data.zones[3] / total * 100) : 0,
                    z4: total > 0 ? (data.zones[4] / total * 100) : 0,
                    z5: total > 0 ? (data.zones[5] / total * 100) : 0,
                  };
                })}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="year" stroke="#9ca3af" fontSize={10} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickFormatter={(v) => `${v}%`} />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '11px' }} formatter={(v) => `${v.toFixed(1)}%`} />
                  <Legend wrapperStyle={{ fontSize: '9px' }} />
                  <Area type="monotone" dataKey="z5" name="Z5" stackId="1" stroke="#ef4444" fill="#ef4444" />
                  <Area type="monotone" dataKey="z4" name="Z4" stackId="1" stroke="#f97316" fill="#f97316" />
                  <Area type="monotone" dataKey="z3" name="Z3" stackId="1" stroke="#fbbf24" fill="#fbbf24" />
                  <Area type="monotone" dataKey="z2" name="Z2" stackId="1" stroke="#34d399" fill="#34d399" />
                  <Area type="monotone" dataKey="z1" name="Z1" stackId="1" stroke="#60a5fa" fill="#60a5fa" />
                  <Area type="monotone" dataKey="z0" name="Z0" stackId="1" stroke="#94a3b8" fill="#94a3b8" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="text-center text-xs text-gray-500">{t.footer}</div>
        </div>
      </div>
    </LangContext.Provider>
  );
}
