# src/stability/fos.py
import math


def compute_fos_infinite_slope(c, phi_deg, gamma, z, alpha_deg, u=0.0):
    """
    Simplified infinite-slope FoS:
    FS = (c + ( (gamma*z - u) * tan(phi) * cos(alpha) )) / (gamma * z * sin(alpha))
    Units: c (kPa), gamma (kN/m3), z (m), u (kN/m2)
    """
    phi = math.radians(phi_deg)
    alpha = math.radians(alpha_deg)
    numerator = c + ((gamma * z - u) * math.tan(phi) * math.cos(alpha))
    denominator = gamma * z * math.sin(alpha)
    if abs(denominator) < 1e-12:
        return float('inf')
    return numerator / denominator


if __name__ == "__main__":
    # quick test values — replace with real slope parameters
    c = 5.0
    phi = 30.0
    gamma = 25.0
    z = 3.0
    alpha = 25.0
    u = 0.0
    fos = compute_fos_infinite_slope(c, phi, gamma, z, alpha, u)
    print(f"FoS (infinite-slope) = {fos:.3f}")
    if fos < 1.0:
        print("ALARM: FoS < 1.0 — likely unstable!")
    elif fos < 1.3:
        print("Warning: FoS low. Investigate.")
    else:
        print("FoS acceptable (monitor trends).")