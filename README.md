# SafeBeat — IoT Safety Wearable Proof of Concept

<p align="center">
  <a href="https://safebeat-web.vercel.app/"><strong>🚀 LIVE DEMO — OPEN SAFEBEAT DASHBOARD</strong></a>
</p>


> **Protection with every beat.**  
> A design-thinking and IoT proof of concept exploring automatic distress detection, personalized physiological baselines, and faster emergency communication.

<p align="center">
  <strong>ESP32 · Arduino C++ · FastAPI · React · Vite · Recharts · Telegram · ngrok · Vercel</strong>
</p>

---

## Table of contents

- [Overview](#overview)
- [The problem](#the-problem)
- [Project vision](#project-vision)
- [What we have implemented](#what-we-have-implemented)
- [System architecture](#system-architecture)
- [How the prototype works](#how-the-prototype-works)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Set up the FastAPI backend](#1-set-up-the-fastapi-backend)
  - [2. Connect and run the ESP32](#2-connect-and-run-the-esp32)
  - [3. Run the React dashboard locally](#3-run-the-react-dashboard-locally)
  - [4. Expose the backend with ngrok](#4-expose-the-backend-with-ngrok)
  - [5. Deploy the frontend to Vercel](#5-deploy-the-frontend-to-vercel)
- [Telemetry API](#telemetry-api)
- [Detection logic](#detection-logic)
- [Safety, privacy, and security notes](#safety-privacy-and-security-notes)
- [Current limitations](#current-limitations)
- [Future scope](#future-scope)
- [Team](#team)
- [Academic context and references](#academic-context-and-references)

---

## Overview

SafeBeat is a wearable-safety project developed to explore a critical question:

**How can someone receive help when they are unable to manually ask for it?**

Many personal-safety products depend on the wearer pressing an SOS button, opening a mobile application, or contacting a trusted person. Those actions may not be possible during a kidnapping, assault, or other emergency.

SafeBeat explores an additional layer of protection: monitoring changes in a person's signals, comparing them with an individually established baseline, and initiating an alert workflow when a sustained anomaly is detected.

The project has two connected parts:

1. **The proposed wearable system:** a longer-term concept combining physiological and motion signals, personalized detection, a wearer-controlled cancellation window, and emergency escalation.
2. **The working proof of concept:** an ESP32-based prototype with simulated heart-rate input, baseline calibration, threshold-based anomaly detection, physical SOS/cancel controls, Telegram test notifications, and a live web dashboard.

The current implementation demonstrates the end-to-end embedded-to-web telemetry pipeline. It is a prototype, not a clinically or operationally validated emergency product.

## The problem

A person experiencing danger may be unable to reach a phone or press a panic button. Existing trackers can provide location without determining whether the wearer may be in distress, while simple sensor-threshold systems can trigger false alarms during ordinary activity.

SafeBeat investigates a more personalized approach:

- Establish what is normal for an individual instead of relying only on one universal threshold.
- Monitor sustained changes rather than reacting to every short-lived fluctuation.
- Give the wearer an opportunity to cancel a suspected false alarm.
- Connect device-side detection to an alert and monitoring workflow.

The intended users include women and children, with particular attention to situations where the wearer cannot manually request assistance.

## Project vision

The proposed SafeBeat system is designed around four stages:

| Stage | Intended behaviour |
|---|---|
| **1. Sense** | Collect heart rate, heart-rate variability (HRV), sweat response and motion signals. |
| **2. Detect** | Compare combined signals with the wearer's personalized baseline. |
| **3. Confirm** | Provide a short vibration/countdown window and allow the wearer to cancel a false alarm. |
| **4. Alert** | Escalate an un-cancelled alert to registered guardians and appropriate response channels, with location information. |

The longer-term concept is a modular sensor core that could be integrated into a bracelet, ring, pendant or ear clip.

**This is the proposed direction, not a claim that every sensor, recipient integration or wearable form factor is already implemented.** The current demonstrator is described separately below.

## What we have implemented

The current working prototype includes:

- **ESP32 firmware:** reads an analog potentiometer input and maps it to a simulated heart-rate value.
- **Personalized baseline:** performs a 60-second calibration and calculates a baseline from the readings.
- **Threshold calculation:** sets the demonstration anomaly threshold to 130% of the baseline.
- **Sustained-anomaly check:** requires the reading to remain above the threshold for 5 seconds before starting the confirmation sequence.
- **Confirmation countdown:** starts a 10-second countdown; a physical cancel button can stop the test alert.
- **Manual SOS:** a separate physical SOS button can initiate a test alert.
- **Telegram test notifications:** the ESP32 uses Wi-Fi to send demonstration notifications.
- **USB serial telemetry:** sends structured readings from the ESP32 to the laptop over serial at 115200 baud.
- **FastAPI backend:** reads the serial stream, tracks the latest reading, retains recent history and events, and exposes a JSON endpoint.
- **React dashboard:** displays connection state, simulated BPM, baseline, threshold, baseline deviation, system state, Wi-Fi state, event history and a live chart.
- **Public web deployment:** the React frontend is deployed on Vercel. During a live hardware demonstration, ngrok exposes the FastAPI service running on the laptop so the public frontend can retrieve telemetry.

### Important implementation distinction

The current heart-rate value is **simulated using a potentiometer**. It is not a measurement from a MAX30102 or another physiological sensor. The current detection mechanism is a deterministic threshold-and-duration rule; **there is no trained machine-learning model in the running prototype**.

### Planned hardware components not integrated into the real-time prototype

The following components were part of the planned wearable design but could not be integrated into the working real-time prototype:

| Component | Intended purpose |
|---|---|
| MAX30102 | Real-time heart-rate and SpO₂ measurement |
| MPU6050 | Detect sudden movement, falls and unusual motion |
| Vibration motor | Provide discreet physical feedback and countdown alerts |
| Compact wearable enclosure with a Velcro strap | Integrate and secure the electronics in a bracelet-style form factor |

## System architecture

### Live telemetry path

```text
Potentiometer
     |
     v
ESP32 firmware
     |
     | USB serial — 115200 baud
     v
Laptop running FastAPI
     |
     | GET /api/status
     v
ngrok HTTPS tunnel
     |
     v
Vercel-hosted React dashboard
```

### Alert path

```text
ESP32 sensor simulation
        |
        v
Baseline and threshold logic
        |
        v
Sustained anomaly detected
        |
        v
10-second confirmation countdown
        |
        +---- Physical cancel pressed ---> Cancel test alert
        |
        +---- Countdown expires ---------> Telegram test notification

Physical SOS button ---------------------> Telegram test notification
```

The dashboard telemetry route and the ESP32 Telegram notification route are separate paths. The browser dashboard does not itself read the ESP32's USB port; the laptop backend does.

## How the prototype works

1. The ESP32 reads the potentiometer's analog value.
2. Firmware maps that input into a simulated BPM value.
3. During the initial 60-second calibration, the firmware establishes a baseline.
4. The anomaly threshold is calculated as:

   `threshold = baseline × 1.30`

5. If the simulated BPM remains above the threshold for 5 continuous seconds, the firmware starts a 10-second confirmation countdown.
6. The wearer can press the physical cancel button to cancel the demonstration alert.
7. If the countdown completes without cancellation, the ESP32 attempts to send a Telegram test notification.
8. A physical SOS button can independently trigger a test notification.
9. The ESP32 continuously sends telemetry over USB serial.
10. FastAPI parses the serial messages and serves the latest state, recent readings and event history.
11. The React dashboard polls the API and renders the live monitoring interface.

## Technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Embedded hardware | ESP32 | Reads inputs and runs the device-side logic |
| Firmware | Arduino C++ | Simulated BPM, calibration, anomaly logic, buttons and Wi-Fi notifications |
| Input simulation | Potentiometer | Adjustable analog input mapped to simulated BPM |
| Device communication | USB serial | Transfers ESP32 telemetry to the laptop |
| Backend | Python, FastAPI, Uvicorn | Reads serial data and exposes the status API |
| Serial interface | PySerial | Reads the ESP32 serial stream |
| Frontend | React 19 | Dashboard interface and live state |
| Build tool | Vite 6 | Frontend development and production build |
| Visualization | Recharts | Live heart-rate history chart |
| Notifications | Telegram Bot API | Demonstration alert delivery |
| Public backend access | ngrok | HTTPS tunnel to the local FastAPI service |
| Frontend hosting | Vercel | Hosts the public React dashboard |
| Source control | Git and GitHub | Version control and project repository |

## Repository structure

The repository currently contains the web application and Python backend:

```text
SAFEBEAT-WEB/
├── .gitignore
├── README.md
├── backend/
│   ├── main.py
│   └── requirements.txt
└── frontend/
    ├── .gitignore
    ├── package.json
    └── src/
        ├── main.jsx
        └── style.css
```

The ESP32 firmware and its local credential header are maintained separately from the web application in the current project setup. Do not assume that firmware source or private credentials are included in this repository.

## Getting started

### Prerequisites

- Windows laptop (the example serial port below is `COM5`).
- Python 3.10 or later.
- Node.js and npm.
- Git.
- Arduino IDE and the ESP32 board support package.
- ESP32 connected by USB.
- ngrok account and ngrok agent for public demonstration access.
- Telegram bot credentials if you want to test notification delivery.

### 1. Set up the FastAPI backend

Open PowerShell in the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

If PowerShell blocks virtual-environment activation, run this in that terminal session:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.\.venv\Scripts\Activate.ps1
```

The backend reads the ESP32 from `COM5` by default at 115200 baud. If your device uses another port, set `SAFEBEAT_PORT` before starting the server:

```powershell
$env:SAFEBEAT_PORT = "COM5"
```

Start FastAPI:

```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Check the API locally:

- Status endpoint: `http://127.0.0.1:8000/api/status`
- Interactive API documentation: `http://127.0.0.1:8000/docs`

Keep this terminal running during the demonstration. The backend needs to retain access to the ESP32 serial port.

### 2. Connect and run the ESP32

1. Connect the ESP32 to the laptop over USB.
2. Confirm the correct board and COM port in Arduino IDE.
3. Upload the SafeBeat demonstration firmware.
4. Use the firmware's configured Wi-Fi credentials and Telegram settings locally; do not commit secrets.
5. Confirm the ESP32 connects to Wi-Fi and begins sending telemetry.
6. Turn the potentiometer and verify that the simulated BPM changes.

The demonstration wiring uses the following ESP32 pins:

| Component | ESP32 pin |
|---|---|
| Potentiometer analog output (middle pin) | GPIO 35 |
| Manual SOS button | GPIO 32 |
| Cancel button | GPIO 33 |

Connect the potentiometer's outer terminals to 3.3V and GND. Verify your actual board and wiring before powering the circuit.

**Serial-port note:** Arduino IDE Serial Monitor and the FastAPI backend cannot normally read the same COM port at the same time. Close Serial Monitor before starting FastAPI. Stop FastAPI before uploading firmware or using Serial Monitor.

### 3. Run the React dashboard locally

Open a second terminal from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Vite starts the local development dashboard. Open the local URL printed in the terminal (normally `http://127.0.0.1:5173`).

The frontend reads its backend base URL from the Vite environment variable `VITE_API_BASE_URL`. If it is not set, the current code falls back to `http://127.0.0.1:8000`.

### 4. Expose the backend with ngrok

The FastAPI service runs on the laptop. To let the Vercel-hosted frontend reach it during a live demonstration, start the ngrok agent in another terminal:

```powershell
ngrok http 8000 --url https://YOUR_ASSIGNED_NGROK_DOMAIN
```

Replace the example domain with the HTTPS domain assigned to your ngrok account. Keep the ngrok terminal running.

The frontend sends the `ngrok-skip-browser-warning: true` request header to bypass ngrok's browser interstitial when making API requests from the dashboard.

Test the public API before changing the frontend configuration:

```text
https://YOUR_ASSIGNED_NGROK_DOMAIN/api/status
```

The response should be JSON containing the latest reading and connection state.

### 5. Deploy the frontend to Vercel

The production frontend is hosted at:

**https://safebeat-web.vercel.app/**

The Vercel project should use `frontend` as its Root Directory.

In Vercel → Project Settings → Environment Variables, configure:

| Variable | Value |
|---|---|
| `VITE_API_BASE_URL` | Your ngrok HTTPS base URL, without `/api/status` |

Set the variable for the Production environment and redeploy the frontend after changing it. Because this is a Vite `VITE_` variable, its value is included in the browser bundle. It must contain only a public endpoint URL, never a secret or API token.

For cross-origin browser requests, the FastAPI CORS configuration must allow the deployed frontend origin:

```python
allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://safebeat-web.vercel.app",
]
```

The API must also allow the GET method and the request headers used by the frontend. Restart FastAPI after changing its configuration.

**Live-demo requirement:** the laptop must remain powered on and connected to the internet, with the ESP32 connected, FastAPI running, and ngrok running. The Vercel site is hosted publicly, but the hardware API is served by the laptop during this setup.

## Telemetry API

### `GET /api/status`

Returns the latest parsed telemetry, recent history, recent events and backend freshness state.

Example response shape:

```json
{
  "latest": {
    "hr": 60.0,
    "baseline": 60.0,
    "threshold": 78.0,
    "wifi": "Connected",
    "state": "MONITORING",
    "remaining": null
  },
  "history": [
    {
      "time": 1798557215.43,
      "hr": 60.0
    }
  ],
  "events": [
    {
      "time": 1798556183.59,
      "message": "CALIBRATION COMPLETE"
    }
  ],
  "online": true,
  "error": ""
}
```

| Field | Meaning |
|---|---|
| `latest.hr` | Latest simulated heart-rate value in BPM |
| `latest.baseline` | Calibrated baseline |
| `latest.threshold` | Anomaly threshold |
| `latest.wifi` | Wi-Fi state reported by the ESP32 |
| `latest.state` | Current firmware state |
| `latest.remaining` | Remaining countdown seconds, when applicable |
| `history` | Recent BPM readings with Unix timestamps |
| `events` | Recent device events |
| `online` | Whether the backend has received a recent valid telemetry line |
| `error` | Serial/backend error information, if present |

The backend retains up to 90 readings and 30 recent events in memory. Its `online` flag is based on whether a valid telemetry line has arrived within the last five seconds. This is a live in-memory status endpoint, not a persistent database.

## Detection logic

The current demonstrator uses a simple, explainable rule:

```text
Personal baseline = average/firmware-calculated calibration value
Anomaly threshold = personal baseline × 1.30

If BPM remains above threshold for 5 continuous seconds:
    Start 10-second confirmation countdown

If physical cancel is pressed:
    Cancel the test alert
Otherwise, when countdown completes:
    Attempt Telegram test notification
```

The exact baseline calculation and state transitions are implemented in the ESP32 firmware. The dashboard displays the values reported by the device; it does not train or run a machine-learning model.

## Safety, privacy, and security notes

- SafeBeat is an academic proof of concept, not a certified medical device or validated emergency-response system.
- Potentiometer-derived BPM is simulated data. It must not be interpreted as a real heart-rate measurement.
- The current fixed Chennai Institute of Technology demo location is predefined, not live GPS tracking.
- Telegram notifications are demonstration alerts; delivery depends on internet access and valid local bot configuration.
- The proposed police, guardian and nearby-helper escalation workflow is not fully implemented in this prototype.
- The current `/api/status` endpoint is unauthenticated. Anyone who obtains access to the active public tunnel URL may be able to read the telemetry it exposes. Do not publish sensitive data through it.
- Do not commit Wi-Fi passwords, Telegram bot tokens, chat IDs, ngrok authtokens, or other credentials. Keep them in local configuration that is excluded from version control.
- A `VITE_` environment variable is public in the built frontend. Never store secrets in it.
- Use appropriate authentication, access control, data minimization, consent and security review before any real-world deployment, especially for children.

## Current limitations

| Area | Current prototype | Not yet implemented / validated |
|---|---|---|
| Physiological input | Potentiometer-based simulated BPM | Real HR/HRV/GSR sensing |
| Detection | Personalized baseline and fixed threshold-duration rule | Validated multi-sensor ML classification |
| Motion | Not part of the current live input pipeline | Motion/activity sensor fusion |
| Location | Predefined demonstration location | Live GPS |
| Confirmation | Physical cancel button and countdown | Wearable vibration interface |
| Alerts | Telegram test notification | Validated guardian/police/helper escalation |
| Connectivity | ESP32 Wi-Fi and laptop-hosted backend | Independent cellular/off-grid emergency communication |
| Validation | Functional end-to-end demonstration | Clinical, field, false-positive and false-negative evaluation |
| Form factor | Bench-top ESP32 prototype | Miniaturized bracelet/ring/pendant/ear-clip product |

## Future scope

1. Integrate real physiological sensors and assess signal quality during motion.
2. Add motion sensing and robust multi-sensor feature extraction.
3. Collect consent-based, representative data and evaluate suitable personalized models.
4. Measure false-positive and false-negative rates in controlled, ethical testing.
5. Add live GPS and resilient communication options.
6. Develop a compact, comfortable wearable enclosure and vibration feedback.
7. Build secure guardian registration and alert escalation with verified recipients.
8. Add authentication, encrypted transport, access controls, auditability and privacy-by-design.
9. Conduct usability, battery-life, reliability and real-world validation before making safety claims.

## Team

**Team 12 — Department of Information Technology**  
**Chennai Institute of Technology, Chennai**

| Member | Register number |
|---|---|
| Sabari R | 26ITA40 |
| Surya E | 26ITA54 |
| Sham | 26ITA46 |
| Roohan Reddy K R | 26ITA38 |

## Academic context and references

Developed as a mini project and design-thinking project:

- **CS8611 — Mini Project**
- **HS6103 — Design Thinking**
- Department of Information Technology, Chennai Institute of Technology

The initial literature survey and project motivation draw on the following works listed in the team's Zeroth Review:

1. Priyanka, M.N. et al. (2019). “Smart IoT Device for Child Safety and Tracking.” *International Journal of Innovative Technology and Exploring Engineering*, 8(8), 1791–1795.
2. Raghavendrachar, S. et al. (2022). “Wearable Safety Device for Children.” *International Journal for Research in Applied Science and Engineering Technology*. https://doi.org/10.22214/ijraset.2022.41432
3. Miranda, J.A. et al. (2021). “Fear Recognition for Women Using a Reduced Set of Physiological Signals.” *Sensors*, 21(5), 1587. https://doi.org/10.3390/s21051587
4. Petrescu, L. et al. (2021). “Machine Learning Methods for Fear Classification Based on Physiological Features.” *Sensors*, 21(13), 4519. https://doi.org/10.3390/s21134519
5. Saganowski, S. et al. (2019). “Emotion Recognition Using Wearables: A Systematic Literature Review — Work-in-progress.” arXiv:1912.10528.
6. Outlook India (2023). “4% Increase In Crimes Against Women, 8.7% Increase Against Children In 2022, Says NCRB Data.” Reporting on NCRB, *Crime in India 2022*.
7. Legal Service India (2023). “Analyzing Crimes Affecting Children Concerning NCRB Data 2022.” Reporting on NCRB, *Crime in India 2022*.

---

<p align="center">
  <strong>SafeBeat — Protection with every beat.</strong><br/>
  <sub>Built as a learning and engineering proof of concept at Chennai Institute of Technology.</sub>
</p>
