import csv
from datetime import datetime
import os

# CSV log file
LOG_FILE = os.path.join(os.getcwd(), "alerts_log.csv")
print("CSV will be written to:", LOG_FILE)

# Rock type factors
ROCK_FACTORS = {
    "granite": 1.0,
    "basalt": 0.95,
    "shale": 0.85,
    "limestone": 0.9
}

# Adjust FoS for blast & rock type
def adjusted_fos(base_fos, blast_factor=1.0, rock_factor=1.0):
    return base_fos / (blast_factor * rock_factor)

# Adjust displacement for multiple factors
def adjusted_displacement(base_disp, blast_factor=1.0, rock_factor=1.0,
                          rainfall=0.0, soil_moisture=0.0, temperature=25.0):
    disp = base_disp * blast_factor * (2 - rock_factor)
    disp *= 1 + (rainfall / 50)       # rainfall effect
    disp *= 1 + (soil_moisture / 200) # soil moisture effect
    disp *= 1 + abs(temperature - 25)/500  # temperature effect
    return disp

# Get manual inputs
def get_user_inputs():
    try:
        fos = float(input("Enter FoS value: "))
        seismic_count = int(input("Enter number of seismic events (STA/LTA): "))
        displacement = float(input("Enter latest displacement (mm/day): "))
        blast_intensity = float(input("Enter blast intensity factor (1.0 = normal): "))
        print("Available rock types:", list(ROCK_FACTORS.keys()))
        rock_type = input("Enter rock type: ").lower()
        if rock_type not in ROCK_FACTORS:
            print("Unknown rock type, defaulting to granite")
            rock_type = "granite"
        rainfall = float(input("Enter rainfall today (mm/day): "))
        soil_moisture = float(input("Enter soil moisture (%) 0-100: "))
        temperature = float(input("Enter temperature (°C): "))
    except ValueError:
        print("Invalid input! Please enter numeric values.")
        return get_user_inputs()
    return fos, seismic_count, displacement, blast_intensity, rock_type, rainfall, soil_moisture, temperature

# Main fusion calculation
def fuse_alerts(fos, seismic_count, displacement, blast_factor, rock_type,
                rainfall, soil_moisture, temperature):
    rock_factor = ROCK_FACTORS[rock_type]

    # Adjust FoS and displacement
    fos_adj = adjusted_fos(fos, blast_factor, rock_factor)
    disp_adj = adjusted_displacement(displacement, blast_factor, rock_factor,
                                     rainfall, soil_moisture, temperature)

    # FoS status
    if fos_adj > 1.3:
        fos_status = "GREEN"
    elif fos_adj > 1.1:
        fos_status = "YELLOW"
    else:
        fos_status = "RED"

    # Seismic status
    seismic_status = "GREEN" if seismic_count == 0 else "YELLOW"

    # Displacement status
    if disp_adj < 0:
        disp_status = "GREEN"
    elif disp_adj <= 25:
        disp_status = "YELLOW"
    else:
        disp_status = "RED"

    # Fusion (worst-case)
    statuses = [fos_status, seismic_status, disp_status]
    if "RED" in statuses:
        final_alert = "RED"
    elif "YELLOW" in statuses:
        final_alert = "YELLOW"
    else:
        final_alert = "GREEN"

    # Print report
    print("\n---- FUSION REPORT ----")
    print(f"Timestamp: {datetime.now()}")
    print(f"Base FoS = {fos:.3f}, Adjusted FoS = {fos_adj:.3f} → {fos_status}")
    print(f"Seismic events (STA/LTA) = {seismic_count} → {seismic_status}")
    print(f"Base displacement = {displacement:.2f} mm/day, Adjusted = {disp_adj:.2f} → {disp_status}")
    print(f"Blast intensity factor = {blast_factor}")
    print(f"Rock type = {rock_type}")
    print(f"Rainfall = {rainfall} mm/day")
    print(f"Soil moisture = {soil_moisture}%")
    print(f"Temperature = {temperature} °C")
    print(f"=> FINAL ALERT LEVEL: {final_alert}")

    # Log to CSV
    file_exists = os.path.isfile(LOG_FILE)
    with open(LOG_FILE, 'a', newline='') as csvfile:
        writer = csv.writer(csvfile)
        if not file_exists:
            writer.writerow([
                "Timestamp", "Base_FoS", "Adjusted_FoS", "FoS_Status",
                "Seismic_Events", "Seismic_Status",
                "Base_Displacement_mm_day", "Adjusted_Displacement_mm_day", "Displacement_Status",
                "Blast_Intensity", "Rock_Type", "Rainfall_mm", "Soil_Moisture_%", "Temperature_C", "Final_Alert"
            ])
        writer.writerow([
            datetime.now(), fos, fos_adj, fos_status,
            seismic_count, seismic_status,
            displacement, disp_adj, disp_status,
            blast_factor, rock_type, rainfall, soil_moisture, temperature, final_alert
        ])

    # Return key computed values including displacement factor
    return {
        "adjusted_fos": fos_adj,
        "fos_status": fos_status,
        "seismic_status": seismic_status,
        "adjusted_displacement": disp_adj,   # ← displacement factor
        "displacement_status": disp_status,
        "final_alert": final_alert
    }

if __name__ == "__main__":
    inputs = get_user_inputs()
    results = fuse_alerts(*inputs)
    print("\nAdjusted displacement factor returned:", results["adjusted_displacement"])
