import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles.css";

import { onAuthStateChanged } from "firebase/auth";
import { ref, onValue, push, set } from "firebase/database";

import { auth, db } from "./firebase";
import AuthPanel from "./components/AuthPanel";
import HeaderBar from "./components/HeaderBar";
import LiveCards from "./components/LiveCards";
import HealthStatus from "./components/HealthStatus";
import ThresholdPanel from "./components/ThresholdPanel";
import AlertsModal from "./components/AlertsModal";
import SensorCharts from "./components/SensorCharts";
import AnalyticsPanel from "./components/AnalyticsPanel";

import { DEFAULT_THRESHOLDS, computeDiseaseRisks, severityColor } from "./utils/prediction";
import { getSuggestions } from "./utils/suggestions";

const LIVE_PATH = "E_Nose_Detect";

export default function App() {
  const [user, setUser] = useState(null);

  const [live, setLive] = useState({
    gas: 0,
    sound: 0,
    gas_raw: 0,
    sound_raw: 0,
    temperature: -1,
    humidity: -1,
    timestamp_ms: 0,
  });

  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);

  // chart series
  const [series, setSeries] = useState([]);
  const maxPoints = 120;

  // duration counters (seconds)
  const [counters, setCounters] = useState({ asthmaSec: 0, wheezeSec: 0, tbSec: 0 });
  const lastTickRef = useRef(Date.now());

  // alert modal
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertOnceLock, setAlertOnceLock] = useState(false);

  // analytics
  const [savedCount, setSavedCount] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const [rtdbError, setRtdbError] = useState(null);

  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u)), []);

  // RTDB live read
  useEffect(() => {
    const r = ref(db, LIVE_PATH);

    const unsub = onValue(
      r,
      (snap) => {
        setRtdbError(null);
        if (!snap.exists()) return;

        const d = snap.val();

        // NOTE: your DB has Gas/Sound in PascalCase and raw in snake_case
        const mapped = {
          gas: Number(d.Gas ?? 0),
          sound: Number(d.Sound ?? 0),
          gas_raw: Number(d.gas_raw ?? 0),
          sound_raw: Number(d.sound_raw ?? 0),
          temperature: Number(d.temperature ?? -1),
          humidity: Number(d.humidity ?? -1),
          timestamp_ms: Number(d.timestamp_ms ?? 0),
        };

        setLive(mapped);

        // add to chart series (use raw too)
        const tlabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        setSeries((prev) => {
          const next = [...prev, { t: tlabel, ...mapped }];
          if (next.length > maxPoints) next.shift();
          return next;
        });
      },
      (error) => {
        console.error("RTDB onValue ERROR:", error?.code, error?.message, error);
        setRtdbError({ code: error?.code || "UNKNOWN", message: error?.message || String(error) });
      }
    );

    return () => unsub();
  }, []);

  // update duration counters every 1 second based on RAW thresholds
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const dtSec = Math.max(1, Math.round((now - lastTickRef.current) / 1000));
      lastTickRef.current = now;

      const gasRaw = Number(live.gas_raw ?? 0);
      const soundRaw = Number(live.sound_raw ?? 0);

      const asthmaCond = gasRaw >= thresholds.asthma.gasRawHigh && soundRaw >= thresholds.asthma.soundRawHigh;
      const wheezeCond = soundRaw >= thresholds.wheeze.soundRawHigh;
      const tbCond = gasRaw >= thresholds.tb.gasRawHigh && soundRaw >= thresholds.tb.soundRawHigh;

      setCounters((p) => ({
        asthmaSec: asthmaCond ? p.asthmaSec + dtSec : 0,
        wheezeSec: wheezeCond ? p.wheezeSec + dtSec : 0,
        tbSec: tbCond ? p.tbSec + dtSec : 0,
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [live.gas_raw, live.sound_raw, thresholds]);

  // compute risks + overall prediction
  const prediction = useMemo(() => {
    return computeDiseaseRisks(live, counters, thresholds);
  }, [live, counters, thresholds]);

  const suggestions = useMemo(() => getSuggestions(prediction.label, prediction.severity), [prediction.label, prediction.severity]);

  // popup: if ANY disease risk >= alertSeverity (not only label)
  useEffect(() => {
    const alertThr = thresholds?.alertSeverity ?? 70;
    const maxRisk = Math.max(prediction.risks.asthma, prediction.risks.wheeze, prediction.risks.tb);

    const shouldAlert = maxRisk >= alertThr && prediction.label !== "Normal";

    if (shouldAlert && !alertOnceLock) {
      setAlertOpen(true);
      setAlertOnceLock(true);
    }

    if (!shouldAlert) setAlertOnceLock(false);
  }, [prediction, thresholds, alertOnceLock]);

  // save history
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(async () => {
      try {
        const payload = {
          ts: Date.now(),
          live,
          prediction,
          suggestions,
        };

        const p = push(ref(db, `patients/${user.uid}/history`));
        await set(p, payload);

        setSavedCount((c) => c + 1);
        setLastSavedAt(payload.ts);
      } catch (e) {
        console.error("History save ERROR:", e?.code, e?.message, e);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user, live, prediction, suggestions]);

  // helper pills
  const asthmaPill = severityColor(prediction.risks.asthma);
  const wheezePill = severityColor(prediction.risks.wheeze);
  const tbPill = severityColor(prediction.risks.tb);

  return (
    <div className="page">
      <div className="container">
        <HeaderBar
          title="e-Nose Smart Mask Dashboard"
          subtitle="Realtime Gas + Sound (RAW ADC) • Screening Severity • Alerts • Analytics"
        />

        {rtdbError ? (
          <div className="panel" style={{ border: "1px solid rgba(255,80,80,0.35)" }}>
            <div className="panelHead">
              <div className="panelTitle">Firebase RTDB Error</div>
            </div>
            <div className="smallText" style={{ color: "#ffb3b3" }}>
              <b>Code:</b> {rtdbError.code} <br />
              <b>Message:</b> {rtdbError.message}
            </div>
          </div>
        ) : null}

        <div className="topRow">
          <AuthPanel user={user} />
          <HealthStatus prediction={prediction} />
        </div>

        <LiveCards live={live} />

        {/* NEW: show 3 disease risks */}
        <div className="gridCards" style={{ marginTop: 10 }}>
          <div className="card">
            <div className="cardLabel">Asthma Risk</div>
            <div className="cardValue">{Math.round(prediction.risks.asthma)} <span className="unit">/100</span></div>
            <div className={`statusPill ${asthmaPill}`} style={{ marginTop: 8 }}>{asthmaPill.toUpperCase()}</div>
            <div className="smallText" style={{ marginTop: 6 }}>Duration: {counters.asthmaSec}s</div>
          </div>

          <div className="card">
            <div className="cardLabel">Wheezing Risk</div>
            <div className="cardValue">{Math.round(prediction.risks.wheeze)} <span className="unit">/100</span></div>
            <div className={`statusPill ${wheezePill}`} style={{ marginTop: 8 }}>{wheezePill.toUpperCase()}</div>
            <div className="smallText" style={{ marginTop: 6 }}>Duration: {counters.wheezeSec}s</div>
          </div>

          <div className="card">
            <div className="cardLabel">TB Risk</div>
            <div className="cardValue">{Math.round(prediction.risks.tb)} <span className="unit">/100</span></div>
            <div className={`statusPill ${tbPill}`} style={{ marginTop: 8 }}>{tbPill.toUpperCase()}</div>
            <div className="smallText" style={{ marginTop: 6 }}>Duration: {counters.tbSec}s</div>
          </div>
        </div>

        <SensorCharts series={series} />

        <div className="split">
          <ThresholdPanel user={user} thresholds={thresholds} setThresholds={setThresholds} />
          <AnalyticsPanel lastSavedAt={lastSavedAt} savedCount={savedCount} />
        </div>

        <div className="panel">
          <div className="panelHead">
            <div className="panelTitle">Suggestion Engine</div>
          </div>
          <div className="suggestGrid">
            {suggestions.map((s, i) => (
              <div key={i} className="suggestItem">{s}</div>
            ))}
          </div>
        </div>

        <AlertsModal
          open={alertOpen}
          onClose={() => setAlertOpen(false)}
          prediction={prediction}
          suggestions={suggestions}
        />
      </div>
    </div>
  );
}
