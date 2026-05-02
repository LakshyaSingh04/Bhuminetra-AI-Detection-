import numpy as np

def simulate_displacement(days=30, noise=1.0):
    """
    Generate synthetic daily displacement values (mm/day).
    Some periods are stable, some accelerating, some critical.
    """
    np.random.seed(42)
    
    # Stable first 10 days
    stable = np.random.normal(2, noise, 10)
    # Accelerating next 10 days
    accelerating = np.linspace(6, 15, 10) + np.random.normal(0, noise, 10)
    # Critical last 10 days
    critical = np.linspace(22, 35, 10) + np.random.normal(0, noise, 10)

    return np.concatenate([stable, accelerating, critical])


def check_displacement_trend(data):
    """
    Check displacement values and classify risk level.
    """
    latest = data[-1]
    if latest < 5:
        status = "GREEN (Stable)"
    elif 5 <= latest <= 20:
        status = "YELLOW (Accelerating)"
    else:
        status = "RED (Critical)"
    return latest, status


if __name__ == "__main__":
    disp_data = simulate_displacement()
    latest, status = check_displacement_trend(disp_data)
    print(f"Latest displacement = {latest:.2f} mm/day")
    print(f"Displacement status: {status}")
