# Drive Drowsiness Detection

A real-time driver fatigue detection system that uses computer vision to monitor eye closure and yawning patterns. Built with JavaScript and MediaPipe Face Mesh.

## 🚀 Features

- **Real-Time Analysis**: Monitors facial landmarks using a webcam feed.
- **Drowsiness Detection**: Calculates Eye Aspect Ratio (EAR) to detect prolonged eye closure.
- **Yawn Detection**: Calculates Mouth Aspect Ratio (MAR) to detect frequent yawning.
- **Smart Alerts**: 
  - **Visual**: Status indicators (Normal, Drowsy, Sleeping) and flashing screen alerts.
  - **Audio**: Distinct sirens and alarms for critical drowsiness levels.
- **Metrics Dashboard**: Live tracking of EAR, MAR, blink rate, and yawn count.

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6 Modules)
- **Computer Vision**: [MediaPipe Face Mesh](https://developers.google.com/mediapipe/solutions/vision/face_mesh)
- **Audio**: Web Audio API for browser-based sound generation (no external files needed)

## 📂 Project Structure

- `index.html`: Main application interface.
- `main.js`: Core application logic, camera initialization, and event loop.
- `detection.js`: Mathematical functions for calculating EAR and MAR ratios.
- `audio.js`: Audio synthesis system for generating alerts.
- `ui.js`: DOM manipulation and UI updates.
- `style.css`: Styling for the dark-themed dashboard.

## 📦 Installation & Setup

Since this project uses ES6 Modules (`import`/`export`), you cannot run it by simply opening `index.html` in a browser (`file://` protocol is not supported for modules due to CORS policies). You must use a local server.

### Option 1: VS Code Live Server (Recommended)
1. Install the "Live Server" extension in VS Code.
2. Right-click `index.html` and select **"Open with Live Server"**.

### Option 2: Python HTTP Server
If you have Python installed:
```bash
# Run in the project directory
python -m http.server
# Open http://localhost:8000 in your browser
```

### Option 3: Node.js (http-server)
If you have Node.js installed:
```bash
npx http-server .
# Open the URL shown in the terminal
```

## 📖 Usage

1. **Allow Camera Access**: When prompted, allow the browser to access your webcam.
2. **Start Detection**: Click the "Start Detection" button.
3. **Calibration**: Sit naturally in front of the camera. The system will start tracking your face.
4. **Testing**:
   - Close your eyes for >3 seconds to trigger the "Sleeping" alarm.
   - Yawn repeatedly to trigger the "Drowsy" warning.
   - The dashboard will update metrics in real-time.

## ⚠️ Note
This is a prototype for educational and demonstration purposes. It depends on lighting conditions and camera quality for optimal performance.
