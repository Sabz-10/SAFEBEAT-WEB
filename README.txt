SafeBeat local dashboard — Windows
Keep existing potentiometer-only firmware. Close Arduino Serial Monitor before starting backend. USB stays connected.
Terminal 1 (from extracted SafeBeat-Web):
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
Terminal 2 (from extracted SafeBeat-Web):
cd frontend
npm install
npm run dev
Open http://127.0.0.1:5173
If COM port differs, set $env:SAFEBEAT_PORT='COM6' before starting uvicorn. Opening serial may reset ESP32; allow 60 seconds for calibration. No real health readings, no remote emergency service. Event log is in memory only. Dashboard is read-only and local. Telegram delivery is reported by firmware, not independently verified. Firmware should print [DEMO] HR: ... | Baseline: ... | Threshold: ... | WiFi: ... | State: ...
