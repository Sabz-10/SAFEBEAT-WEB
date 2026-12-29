
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  YAxis,
  XAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from "recharts";
import "./style.css";

function Logo() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <path
        d="M40 4 72 16V38C72 57 59 69 40 77 21 69 8 57 8 38V16Z"
        fill="currentColor"
      />
      <path
        d="M40 12 64 22V38C64 52 55 63 40 69 25 63 16 52 16 38V22Z"
        fill="none"
        stroke="#1644ee"
        strokeWidth="2.5"
      />
      <path
        d="M20 40H30L36 27 44 52 50 40H60"
        fill="none"
        stroke="#1644ee"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function App() {
  const [data, setData] = useState({
    latest: {},
    history: [],
    events: [],
    online: false,
    error: ""
  });

  const [reachable, setReachable] = useState(false);

  useEffect(() => {
    let active = true;
    let timer;

    async function poll() {
      try {
        const response = await fetch(
  `${import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"}/api/status`,
  {
    signal: AbortSignal.timeout(1800),
    headers: {
      "ngrok-skip-browser-warning": "true"
    }
  }
);

        if (!response.ok) throw new Error("Backend unavailable");

        const result = await response.json();

        if (active) {
          setData(result);
          setReachable(true);
        }
      } catch {
        if (active) setReachable(false);
      } finally {
        if (active) timer = setTimeout(poll, 500);
      }
    }

    poll();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const v = data.latest || {};
  const online = reachable && data.online;

  const calibrated =
    online &&
    v.state !== "CALIBRATING" &&
    v.baseline > 0 &&
    v.threshold > 0;

  const deviation = calibrated
    ? ((v.hr - v.baseline) / v.baseline) * 100
    : null;

  const elevated = calibrated && v.hr > v.threshold;

  const countdown =
    online && v.state === "COUNTDOWN";

  const remaining = v.remaining ?? null;

  const fmt = (n) =>
    online && n != null ? Number(n).toFixed(1) : "—";

  const ts = (n) =>
    new Date(n * 1000).toLocaleTimeString();

  const position = (n) =>
    Math.max(0, Math.min(100, ((n - 60) / 100) * 100));

  const steps = [
    {
      title: "Input acquisition",
      icon: "⌁",
      text: "The ESP32 reads the potentiometer through its analog input and converts the reading into a simulated heart rate."
    },
    {
      title: "Personalized calibration",
      icon: "◎",
      text: "The system collects readings for 60 seconds and calculates an individual baseline."
    },
    {
      title: "Anomaly detection",
      icon: "↗",
      text: "The algorithm identifies readings exceeding 130% of the baseline continuously for 5 seconds."
    },
    {
      title: "Confirmation window",
      icon: "◷",
      text: "A 10-second countdown begins. The user can cancel the automatic test alert using the physical cancel button."
    },
    {
      title: "Emergency communication",
      icon: "✉",
      text: "The ESP32 attempts to send a Telegram test alert containing the simulated reading and predefined location."
    },
    {
      title: "Manual SOS",
      icon: "!",
      text: "The physical SOS button can independently trigger a test alert without waiting for an anomaly."
    }
  ];

  return (
    <>
      <header>
        <nav>
          <a className="brand" href="#home">
            <Logo />
            SafeBeat
          </a>

          <div className="links">
            <a href="#home">Overview</a>
            <a href="#monitor">Live Monitor</a>
            <a href="#analysis">Analysis</a>
            <a href="#working">How It Works</a>
            <a href="#alerts">Alerts</a>
          </div>

          <a className="pill" href="#monitor">
            Live Dashboard ↗
          </a>
        </nav>

        <section className="hero" id="home">
          <div>
            <p className="eyebrow">
  INTELLIGENT CONNECTED SAFETY
  <span className="project-tag">DESIGN THINKING PROJECT</span>
</p>

            <h1>
              Protection.<br />
              With every <i>beat.</i>
            </h1>

            <p className="intro">
              A personalized IoT safety prototype designed
              to explore early anomaly detection and
              emergency communication for women and children.
            </p>

            <a className="cta" href="#monitor">
              Explore SafeBeat ↗
            </a>

            <p className="demo">
              PROOF OF CONCEPT · SIMULATED HEART RATE
            </p>
          </div>

          <div className="heroArt">
            <div className="orbit a" />
            <div className="orbit b" />
            <div className="orbit c" />
            <Logo />

            <svg className="wave" viewBox="0 0 420 100">
              <path
                d="M0 50H110L140 22 168 76 205 4 245 95 274 50H420"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </div>
        </section>
      </header>

      <main id="monitor">

        {/* ENHANCED LIVE MONITORING */}

        <div className="sectionhead">
          <div>
            <p className="eyebrow">01 / LIVE TELEMETRY</p>
            <h2>Every reading matters.</h2>
          </div>

          <span className={"status " + (online ? "on" : "")}>
            {online ? "● Device online" : "○ Device offline"}
          </span>
        </div>

        {!online && (
          <p className="notice">
            {reachable
              ? data.error || "Waiting for fresh ESP32 data."
              : "Local backend disconnected."}
            {" "}Live readings are unavailable.
          </p>
        )}

        <div className="metrics">

          <article className="blue">
            <small>SIMULATED HEART RATE</small>

            <svg
              className={online ? "pulse-icon beating" : "pulse-icon"}
              viewBox="0 0 24 24"
            >
              <path
                d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"
                fill="currentColor"
              />
            </svg>

            <strong>{fmt(v.hr)} <em>BPM</em></strong>
            <p>Live potentiometer input</p>
          </article>

          <article>
            <small>PERSONAL BASELINE</small>
            <strong>
              {calibrated ? fmt(v.baseline) : "—"} <em>BPM</em>
            </strong>
            <p>60-second calibration</p>
          </article>

          <article>
            <small>ANOMALY THRESHOLD</small>
            <strong>
              {calibrated ? fmt(v.threshold) : "—"} <em>BPM</em>
            </strong>
            <p>30% above personal baseline</p>
          </article>

          <article className="navy">
            <small>BASELINE DEVIATION</small>

            <strong className={elevated ? "danger-text" : "safe-text"}>
              {deviation === null
                ? "—"
                : `${deviation >= 0 ? "+" : ""}${deviation.toFixed(1)}%`}
            </strong>

            <p>Relative change from baseline</p>
          </article>

        </div>

        <div className="device-strip">
          <div>
            <small>SYSTEM STATE</small>
            <b>{online ? v.state : "OFFLINE"}</b>
          </div>

          <div>
            <small>ESP32 WI-FI</small>
            <b>{online ? v.wifi : "Unknown"}</b>
          </div>

          <div>
            <small>CONNECTION</small>
            <b>{online ? "USB Serial Active" : "Disconnected"}</b>
          </div>

          <div>
            <small>MONITORING</small>
            <b>{calibrated ? "Calibrated" : "Waiting"}</b>
          </div>
        </div>

        {/* LIVE GRAPH */}

        <section className="chart">
          <div className="sectionhead">
            <div>
              <small>LIVE SIGNAL</small>
              <h3>Heart rate activity</h3>
            </div>

            <span>{online ? "Live telemetry" : "Offline"}</span>
          </div>

          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={online
                  ? data.history.map(x => ({
                      ...x,
                      label: ts(x.time)
                    }))
                  : []}
              >
                <CartesianGrid
                  stroke="#ffffff12"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  minTickGap={45}
                  stroke="#8da3c8"
                />

                <YAxis
                  domain={[50, 170]}
                  stroke="#8da3c8"
                />

                <Tooltip
                  contentStyle={{
                    background: "#111b32",
                    border: "1px solid #ffffff25",
                    borderRadius: "12px"
                  }}
                  labelStyle={{ color: "#ffffff" }}
                />

                {calibrated && (
                  <ReferenceLine
                    y={v.threshold}
                    stroke="#ff9d55"
                    strokeDasharray="5 5"
                  />
                )}

                {calibrated && (
                  <ReferenceLine
                    y={v.baseline}
                    stroke="#52efb0"
                    strokeDasharray="4 4"
                  />
                )}

                <Line
                  type="linear"
                  dataKey="hr"
                  name="Simulated BPM"
                  stroke="#70a5ff"
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="graph-legend">
            <span>● Live BPM</span>
            <span className="safe-text">● Baseline</span>
            <span className="danger-text">● Threshold</span>
          </p>
        </section>

        {/* ANOMALY DETECTION VISUALIZATION */}

        <section id="analysis" className="feature-section">
          <p className="eyebrow">02 / INTELLIGENT ANALYSIS</p>
          <h2>Understanding the anomaly.</h2>

          <article className="analysis-card">
            <div className="sectionhead">
              <div>
                <small>REAL-TIME THRESHOLD ANALYSIS</small>
                <h3>Personalized anomaly detection</h3>
              </div>

              <span className={
                calibrated
                  ? elevated ? "danger-text" : "safe-text"
                  : ""
              }>
                {!calibrated
                  ? "Awaiting calibration"
                  : elevated
                    ? "Above threshold"
                    : "Below or at threshold"}
              </span>
            </div>

            <div className="analysis-values">
              <div>
                <small>LIVE READING</small>
                <h2>{fmt(v.hr)} BPM</h2>
              </div>

              <div>
                <small>DEVIATION</small>
                <h2 className={elevated ? "danger-text" : ""}>
                  {deviation === null
                    ? "—"
                    : `${deviation.toFixed(1)}%`}
                </h2>
              </div>
            </div>

            <div className="anomaly-track">
              {calibrated && (
                <>
                  <div
                    className="anomaly-zone"
                    style={{ left: `${position(v.threshold)}%` }}
                  />

                  <div
                    className="threshold-marker"
                    style={{ left: `${position(v.threshold)}%` }}
                  />
                </>
              )}

              {online && (
                <div
                  className="reading-marker"
                  style={{ left: `${position(v.hr)}%` }}
                />
              )}
            </div>

            <div className="range-labels">
              <span>60 BPM</span>
              <span>110 BPM</span>
              <span>160 BPM</span>
            </div>

            <div className="formula-box">
              <small>DETECTION FORMULA</small>
              <h3>Threshold = Baseline × 1.30</h3>

              {calibrated && (
                <p>
                  {v.baseline.toFixed(1)} × 1.30 =
                  {" "}{v.threshold.toFixed(1)} BPM
                </p>
              )}

              <p>
                A reading above the threshold for 5 continuous
                seconds initiates the confirmation countdown.
              </p>

              {calibrated && v.threshold > 160 && (
                <p>
                  The current threshold exceeds the simulated
                  input range.
                </p>
              )}
            </div>
          </article>
        </section>

        {/* HOW SAFEBEAT WORKS */}

        <section id="working" className="feature-section">
          <p className="eyebrow">03 / PROJECT PRESENTATION</p>
          <h2>How SafeBeat works.</h2>

          <p className="section-description">
            A low-cost, personalized safety proof of concept
            combining embedded systems, statistical anomaly
            detection and IoT communication.
          </p>

          <div className="presentation-grid">
            <article>
              <small>THE PROBLEM</small>
              <h3>Emergency response delays</h3>
              <p>
                During distress, a person may not always be
                able to manually request assistance.
                SafeBeat explores an additional automated
                alert mechanism.
              </p>
            </article>

            <article>
              <small>OUR PROPOSED SOLUTION</small>
              <h3>Personalized monitoring</h3>
              <p>
                Instead of relying on one fixed threshold for
                every individual, SafeBeat establishes a
                personal baseline and monitors relative changes.
              </p>
            </article>
          </div>

          <h3 className="subheading">System workflow</h3>

          <div className="workflow-grid">
            {steps.map((step, i) => (
              <article key={i} className="workflow-card">
                <div className="step-top">
                  <span className="step-icon">{step.icon}</span>
                  <small>STEP {String(i + 1).padStart(2, "0")}</small>
                </div>

                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>

          <h3 className="subheading">System architecture</h3>

          <article className="architecture">
            <div className="architecture-stage">
              <span className="architecture-kicker">INPUTS</span>
              <div className="architecture-node architecture-input">
                <strong>Potentiometer · SOS button · Cancel button</strong>
                <span>GPIO 35 · GPIO 32 · GPIO 33</span>
              </div>
            </div>

            <div className="architecture-arrow" aria-hidden="true">↓</div>

            <div className="architecture-stage">
              <span className="architecture-kicker">DEVICE-SIDE PROCESSING</span>
              <div className="architecture-node architecture-core">
                <strong>ESP32 · Arduino C++ firmware</strong>
                <span>Simulated BPM → 60-second baseline → threshold and duration checks → 10-second confirmation</span>
              </div>
            </div>

            <div className="architecture-arrow" aria-hidden="true">↓</div>

            <div className="architecture-branches">
              <section className="architecture-lane">
                <span className="architecture-kicker">LIVE WEB DASHBOARD</span>
                <div className="architecture-node">
                  <strong>USB serial</strong>
                  <span>115200 baud</span>
                </div>
                <div className="architecture-arrow" aria-hidden="true">↓</div>
                <div className="architecture-node">
                  <strong>Local FastAPI backend</strong>
                  <span>PySerial reads COM5 · GET /api/status</span>
                </div>
                <div className="architecture-arrow" aria-hidden="true">↓</div>
                <div className="architecture-node">
                  <strong>ngrok HTTPS tunnel</strong>
                  <span>Publishes the laptop's local API endpoint</span>
                </div>
                <div className="architecture-arrow" aria-hidden="true">↓</div>
                <div className="architecture-node architecture-destination">
                  <strong>Vercel-hosted React dashboard</strong>
                  <span>Polls telemetry and displays live readings, chart and events</span>
                </div>
              </section>

              <section className="architecture-lane">
                <span className="architecture-kicker">ALERT COMMUNICATION</span>
                <div className="architecture-node">
                  <strong>ESP32 Wi-Fi</strong>
                  <span>Separate device-side network path</span>
                </div>
                <div className="architecture-arrow" aria-hidden="true">↓</div>
                <div className="architecture-node">
                  <strong>Telegram Bot API</strong>
                  <span>Automatic anomaly test alert or manual SOS test alert</span>
                </div>
                <div className="architecture-arrow" aria-hidden="true">↓</div>
                <div className="architecture-node architecture-destination">
                  <strong>Telegram test notification</strong>
                  <span>Delivery depends on Wi-Fi and bot configuration</span>
                </div>
              </section>
            </div>

            <p className="architecture-note">
              The dashboard route and Telegram route are separate. The Vercel frontend is public, while FastAPI runs on the demo laptop and is reached through ngrok. Keep the laptop, FastAPI, ngrok and USB-connected ESP32 running during a live hardware demonstration.
            </p>
          </article>

          <h3 className="subheading">Technology stack</h3>

          <div className="tech-grid">
            {[
              ["ESP32", "Embedded controller and device-side logic"],
              ["Arduino C++", "Firmware and threshold-based detection"],
              ["FastAPI", "Local Python status API"],
              ["PySerial", "USB serial telemetry at 115200 baud"],
              ["ngrok", "HTTPS tunnel to the laptop backend"],
              ["React + Vite", "Dashboard interface and frontend build"],
              ["Vercel", "Public frontend hosting"],
              ["Recharts", "Live telemetry visualization"],
              ["Telegram Bot API", "ESP32 Wi-Fi test notifications"]
            ].map(([name, role]) => (
              <article key={name}>
                <h3>{name}</h3>
                <p>{role}</p>
              </article>
            ))}
          </div>

          <h3 className="subheading">
            Current prototype and future scope
          </h3>

          <div className="presentation-grid">
            <article>
              <small>IMPLEMENTED</small>
              <h3>Current prototype</h3>
              <p>✓ Simulated heart rate input</p>
              <p>✓ Personalized baseline calibration</p>
              <p>✓ Threshold-based anomaly detection</p>
              <p>✓ Manual SOS and cancellation</p>
              <p>✓ Telegram test notifications</p>
              <p>✓ React dashboard deployed on Vercel</p>
              <p>✓ ngrok HTTPS access to the local FastAPI API</p>
              <p>✓ Live telemetry, chart and event history</p>
            </article>

            <article>
              <small>FUTURE SCOPE</small>
              <h3>Wearable safety system</h3>
              <p>• Real physiological sensors</p>
              <p>• Motion and activity analysis</p>
              <p>• Live GPS location</p>
              <p>• Miniaturized wearable enclosure</p>
              <p>• Guardian registration</p>
              <p>• Validation and reliability testing</p>
            </article>
          </div>

          <p className="notice">
            This prototype demonstrates statistical threshold
            detection using simulated readings. It does not
            diagnose distress or guarantee emergency assistance.
            No trained machine learning model is currently used.
          </p>
        </section>

        {/* ALERT HISTORY */}

        <section id="alerts" className="feature-section">
          <p className="eyebrow">04 / EMERGENCY COMMUNICATION</p>
          <h2>Alert history.</h2>

          <div className="bottom">
            <article>
              <h3>Recent activity</h3>

              {data.events.length
                ? data.events.map((e, i) => (
                    <div className="event" key={i}>
                      <span>{e.message}</span>
                      <small>{ts(e.time)}</small>
                    </div>
                  ))
                : <p>No events recorded in this session.</p>}
            </article>

            <article className="navy">
              <h3>SafeBeat device</h3>
              <p>ESP32 · USB serial · 115200 baud</p>
              <p>Demo location: Chennai Institute of Technology</p>

              <a
                className="map-link"
                href="https://www.google.com/maps/search/?api=1&query=Chennai+Institute+of+Technology+Kundrathur"
                target="_blank"
                rel="noreferrer"
              >
                View predefined location ↗
              </a>

              <p>
                Location is preset, not live GPS.
                Telegram delivery requires internet connectivity.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* EMERGENCY COUNTDOWN OVERLAY */}

      {countdown && (
        <div className="emergency-overlay" role="alert">
          <div className="emergency-modal">
            <div className="emergency-icon">!</div>

            <small>AUTOMATIC TEST ALERT</small>
            <h2>Anomaly detected</h2>

            <p>
              Simulated heart rate exceeded the
              personalized threshold.
            </p>

            <div className="countdown-ring">
              <svg viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="#ffffff15"
                  strokeWidth="8"
                />

                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="#ff805c"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 70}
                  strokeDashoffset={
                    2 * Math.PI * 70 *
                    (1 - Math.max(0, Math.min(10, remaining ?? 0)) / 10)
                  }
                  transform="rotate(-90 80 80)"
                />
              </svg>

              <div className="countdown-number">
                {remaining ?? "—"}
                <small>SECONDS</small>
              </div>
            </div>

            <p>
              Press the <b>physical CANCEL button</b> on
              the ESP32 prototype to stop the automatic alert.
            </p>

            <div className="emergency-disclaimer">
              DEMONSTRATION ONLY · NOT A REAL EMERGENCY
            </div>
          </div>
        </div>
      )}

      <footer>
  <strong>SafeBeat v1.0.0</strong>

  <p>Protection with every beat.</p>

  <p className="team-names">
    SABARI R · SHAM PS · SURYA E · ROOHAN REDDY K R
  </p>

  <p>Design Thinking Project | Chennai Institute of Technology</p>

  <p>Proof of concept · Not a validated emergency device.</p>
</footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
