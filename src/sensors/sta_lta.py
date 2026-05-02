# src/sensors/sta_lta.py
import numpy as np

def sta_lta(signal, fs, sta_sec=0.5, lta_sec=5.0, threshold_on=3.0, threshold_off=1.5):
    """Simple STA/LTA detector.
    Returns list of (on_idx, off_idx) sample pairs and ratio array.
    """
    sta_n = int(sta_sec * fs)
    lta_n = int(lta_sec * fs)
    if lta_n <= sta_n:
        raise ValueError("LTA window must be larger than STA window")
    n = len(signal)
    abs_sig = np.abs(signal)
    sta = np.convolve(abs_sig, np.ones(sta_n)/sta_n, mode='same')
    lta = np.convolve(abs_sig, np.ones(lta_n)/lta_n, mode='same') + 1e-12
    ratio = sta / lta
    events = []
    in_event = False
    on_idx = None
    for i, r in enumerate(ratio):
        if not in_event and r > threshold_on:
            in_event = True
            on_idx = i
        elif in_event and r < threshold_off:
            off_idx = i
            events.append((on_idx, off_idx))
            in_event = False
    if in_event:
        events.append((on_idx, n-1))
    return events, ratio

if __name__ == "__main__":
    # synthetic test
    fs = 100.0
    t = np.arange(0, 60, 1/fs)
    signal = 0.01*np.random.randn(len(t))
    signal[int(5*fs):int(5*fs)+200] += np.hanning(200)*1.0
    signal[int(20*fs):int(20*fs)+300] += np.hanning(300)*0.6
    signal[int(40*fs):int(40*fs)+100] += np.hanning(100)*1.2
    events, ratio = sta_lta(signal, fs)
    print("Detected events (samples):", events)
    print("Detected events (sec):", [(on/fs, off/fs) for (on,off) in events])