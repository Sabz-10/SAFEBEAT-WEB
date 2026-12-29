import os,re,time,threading
from collections import deque
from contextlib import asynccontextmanager
import serial
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
lock=threading.Lock(); stop=threading.Event()
latest={}; history=deque(maxlen=90); events=deque(maxlen=30); last=0; error='Waiting for ESP32'
pattern=re.compile(r'HR:\s*([\d.]+)\s*\| Baseline:\s*([\d.]+)\s*\| Threshold:\s*([\d.]+)\s*\| WiFi:\s*(\w+)\s*\| State:\s*(\w+)(?:\s*\| Remaining:\s*(\d+))?')
def reader():
 global latest,last,error
 while not stop.is_set():
  try:
   with serial.Serial(os.getenv('SAFEBEAT_PORT','COM5'),115200,timeout=1) as port:
    while not stop.is_set():
     line=port.readline().decode(errors='replace').strip(); m=pattern.search(line)
     with lock:
      if m:
       hr,base,threshold,wifi,state,remaining=m.groups(); last=time.time(); error=''; latest=dict(hr=float(hr),baseline=float(base),threshold=float(threshold),wifi=wifi,state=state,remaining=int(remaining) if remaining else None); history.append(dict(time=last,hr=float(hr)))
      elif any(k in line for k in ('Manual SOS pressed','Alert queued','Telegram notification sent','Telegram failed','ALERT CANCELLED','Countdown started','CALIBRATION COMPLETE')):
       events.appendleft(dict(time=time.time(),message=line))
  except (serial.SerialException,OSError) as exc:
   with lock: error=str(exc)
   stop.wait(2)
@asynccontextmanager
async def lifespan(app):
 stop.clear(); t=threading.Thread(target=reader,daemon=True); t.start(); yield; stop.set(); t.join(2)
app=FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware,allow_origins=['http://localhost:5173','http://127.0.0.1:5173','https://safebeat-web.vercel.app'],allow_methods=['GET'],allow_headers=['*'])
@app.get('/api/status')
def status():
 with lock: return dict(latest=latest,history=list(history),events=list(events),online=time.time()-last<5,error=error)
