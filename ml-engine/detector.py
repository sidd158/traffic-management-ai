import cv2
from ultralytics import YOLO
import json
import requests
import time
import random
import numpy as np

class SmartTrafficAI:
    def __init__(self, model_path='yolov8n.pt'):
        try:
            self.model = YOLO(model_path)
        except:
            print("YOLOv8 model not found, running in simulation mode.")
            self.model = None
        
        self.backend_url = "http://localhost:5000/api/traffic-update"
        self.points_map = {
            'bike': 2,
            'car': 3,
            'auto-rickshaw': 3,
            'bus': 4,
            'truck': 5,
            'ambulance': 100
        }

    def process_frame(self, frame, lane_id):
        # Real ML Logic using YOLOv8
        if self.model is None: return None
        results = self.model(frame, verbose=False)[0]
        detections = []
        total_points = 0
        counts = {}
        for box in results.boxes:
            label = self.model.names[int(box.cls[0])]
            pts = self.points_map.get(label, 3)
            counts[label] = counts.get(label, 0) + 1
            total_points += pts
        return {'lane_id': lane_id, 'total_points': total_points, 'counts': counts, 'has_ambulance': 'ambulance' in counts}

    def send_to_backend(self, data):
        try:
            requests.post(self.backend_url, json=data, timeout=1)
        except Exception:
            pass

def simulate_realistic_traffic():
    ai = SmartTrafficAI()
    lanes = ['North', 'South', 'East', 'West']
    
    # Traffic Wave Simulation: We use a sine wave to simulate rush hour patterns
    t = 0
    print("🚀 AI Engine Started. Simulating Realistic Traffic Waves...")
    
    while True:
        for i, lane in enumerate(lanes):
            # Base density + Sine wave shift to create "waves" of traffic
            base_density = 10 + (15 * np.sin(t + i)) 
            num_vehicles = int(max(0, min(25, base_density + random.randint(-5, 5))))
            
            lane_counts = {}
            lane_points = 0
            
            # Probability-based vehicle type selection
            for _ in range(num_vehicles):
                v = random.choices(
                    ['bike', 'car', 'auto-rickshaw', 'bus', 'truck', 'ambulance'],
                    weights=[0.3, 0.4, 0.15, 0.08, 0.05, 0.02]
                )[0]
                lane_counts[v] = lane_counts.get(v, 0) + 1
                lane_points += ai.points_map.get(v, 3)

            payload = {
                'lane_id': lane,
                'total_points': lane_points,
                'counts': lane_counts,
                'has_ambulance': 'ambulance' in lane_counts,
                'timestamp': time.time()
            }
            ai.send_to_backend(payload)
            print(f"AI Detection -> {lane}: {lane_points} pts ({num_vehicles} vehicles)")
            
        t += 0.2 # Advance the traffic wave
        time.sleep(3)

if __name__ == "__main__":
    simulate_realistic_traffic()
