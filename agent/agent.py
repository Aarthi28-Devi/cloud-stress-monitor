import psutil
import requests
import time
import socket
from datetime import datetime

system_id = socket.gethostname()

while True:
    cpu = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory().percent

    data = {
        "system_id": system_id,
        "cpu": cpu,
        "memory": memory,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    try:
        requests.post("http://localhost:3000/api/metrics", json=data)
        print("Sent:", data)
    except Exception as e:
        print("Error:", e)

    time.sleep(5)