import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import numpy as np
from stability.fos import compute_fos_infinite_slope
from sensors.sta_lta import sta_lta
from displacement.trend import simulate_displacement, check_displacement_trend

def fuse_alerts():
    # 1. Factor of Safety
    fos = compute_fos_infinite_slope(c=5.0, phi_deg=30.0, gamma=25.0, z=3.0, alpha_deg=25.0, u=0.0)
    if fos > 1.3:
        fos_status = "GREEN"
    elif fos > 1.1:
        fos_status = "YELLOW"
    else:
        fos_status = "RED"

    # 2. Seismic events
    np.random.seed(42)
    data = np.random.normal(0, 0.01, 5000)
    # inject synthetic seismic events
    data[559:664] += np.hanning(105) * 1.0
    data[2126:2230] += np.hanning(104) * 0.6
    data[4016:4095] += np.hanning(79) * 1.2
    events, _ = sta_lta(data, fs=100.0, sta_sec=0.5, lta_sec=5.0, threshold_on=3.0, threshold_off=1.5)
    seismic_status = "GREEN" if len(events) == 0 else "YELLOW"

    # 3. Displacement
    disp_data = simulate_displacement()
    latest_disp, disp_status = check_displacement_trend(disp_data)
    disp_color = disp_status.split()[0]  # GREEN/YELLOW/RED

    # 4. Fusion rule (worst-case wins)
    statuses = [fos_status, seismic_status, disp_color]
    if "RED" in statuses:
        final = "RED"
    elif "YELLOW" in statuses:
        final = "YELLOW"
    else:
        final = "GREEN"

    print("---- FUSION REPORT ----")
    print(f"FoS = {fos:.3f} → {fos_status}")
    print(f"Seismic events = {len(events)} → {seismic_status}")
    print(f"Latest displacement = {latest_disp:.2f} mm/day → {disp_color}")
    print(f"=> FINAL ALERT LEVEL: {final}")

if __name__ == "__main__":
    fuse_alerts()
