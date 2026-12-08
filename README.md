 https://chromewebstore.google.com/detail/ehllkhjndgnlokhomdlhgbineffifcbj?utm_source=item-share-cb

 https://chromewebstore.google.com/detail/efaagigdgamehbpimpiagfpoihlkgamh?utm_source=item-share-cb

 https://chromewebstore.google.com/detail/mlloloooolpffjkjaclpfpeednngpjon?utm_source=item-share-cb

 https://chromewebstore.google.com/detail/ofgdcdohlhjfdhbnfkikfeakhpojhpgm?utm_source=item-share-cb












# AgriTwin — Smart Crop Health & Digital Twin Web Platform

AgriTwin is a modern, responsive, pre-symptom crop health intelligence and digital twin web platform built for Indian farmers. It features multi-language support (English, Hindi, Gujarati, Punjabi, Marathi, Tamil, Telugu, Kannada, Bengali), 3D isometric field visualization, Open-Meteo weather telemetry, Leaflet OpenStreetMap agricultural resource tracking, real-time Gemini Live voice interaction, and trained CNN + LSTM AI crop disease diagnostics.

---

## 🚀 Quickstart & Local Execution

### 1. Prerequisites
- **Node.js**: v18 or newer
- **Python**: v3.10 or newer

### 2. Environment Setup
Copy `.env.example` to create your local `.env` configuration:
```bash
# Copy example environment configuration
copy .env.example .env
```
Edit `.env` to configure your Supabase, Gemini, and Scanner API credentials. (The application runs safely in offline/local-storage mode if cloud credentials are not supplied).

### 3. Install Dependencies
```bash
# Install Node.js gateway dependencies
npm install

# Install Python AI microservice dependencies
pip install -r requirements.txt
```

### 4. Running the Platform
```bash
# Option A: Windows Launcher (starts both servers automatically)
start_servers.bat

# Option B: Manual Startup (two terminals)
# Terminal 1 - Start the AI Crop Scanner Microservice (Port 8001):
python ai_service.py

# Terminal 2 - Start the Web Gateway & Voice Assistant Server (Port 8080):
npm start
```
Open `http://localhost:8080` in any modern web browser or mobile browser.

---

## 🌐 Supported Languages (100% Key Parity)
AgriTwin includes native agricultural translations across 9 Indian languages:
1. **English** (Default)
2. **Hindi** (हिन्दी)
3. **Gujarati** (ગુજરાતી)
4. **Punjabi** (ਪੰਜਾਬੀ)
5. **Marathi** (मराठी)
6. **Tamil** (தமிழ்)
7. **Telugu** (తెలుగు)
8. **Kannada** (ಕನ್ನಡ)
9. **Bengali** (বাংলা)

Language preferences persist across sessions and page reloads via `localStorage`.

---

## 🤖 AI Crop Scanner Architecture

The Crop Scanner uses a trained hybrid **CNN + LSTM** deep learning model (`models/crop_scanner/crop_scanner_cnn_lstm.h5`) for 10-class rice and foliar disease diagnosis:

- **Frontend (`scanner.js`)**: Captures camera frames or leaf images, automatically downscales them via HTML5 Canvas (max 800px), and sends requests to `/api/predict-crop`.
- **Gateway (`server.js`)**: Securely proxies `/api/predict-crop` requests to the internal FastAPI inference service on port 8001.
- **Inference Engine (`ai_service.py`)**: Loads `crop_scanner_cnn_lstm.h5`, evaluates image tensors, predicts disease classes with confidence scores, and attaches ICAR/IRRI agronomic treatment advisories.
- **Offline / Honest Fallback**: If the model service is unavailable, the UI seamlessly provides an honest unverified report logging fallback without crashing.

---

## 📁 Project Structure

```
AgriTwin/
├── index.html              # Core single-page application shell
├── styles.css              # Mobile-first design system & dark/light themes
├── server.js               # Unified Node.js gateway & WebSocket proxy
├── ai_service.py           # FastAPI AI crop disease inference service
├── start_servers.bat       # Dual-server launcher script
├── package.json            # Node.js dependencies and run scripts
├── requirements.txt        # Python backend dependencies
├── .env.example            # Safe environment variable template
├── .gitignore              # Git ignore rules (excludes secrets & raw data)
│
├── models/
│   └── crop_scanner/
│       ├── crop_scanner_cnn_lstm.h5 # Trained hybrid CNN+LSTM model (~10.3 MB)
│       ├── class_names.json         # Disease label mapping
│       ├── training_metrics.json    # Validation loss/accuracy metrics
│       └── classification_report.txt# Precision/recall breakdown
│
├── data/
│   └── diseases.json       # ICAR/agronomic disease rules & thresholds
│
├── assets/
│   ├── fontawesome/        # Self-hosted icon webfonts
│   ├── sample_crops/       # Sample test images
│   └── logo*.png           # AgriTwin brand assets
│
└── [Core Modules]
    ├── app.js              # Application controller & lifecycle
    ├── translations.js     # 9-language translation dictionary (497 keys)
    ├── digitalTwin.js      # 3D isometric field visualization & IoT nodes
    ├── scanner.js          # Camera capture, image prep & scan UI
    ├── diagnosis.js        # Differential diagnosis engine
    ├── planner.js          # Seasonal crop calendar & daily tasks
    ├── riskEngine.js       # Pre-symptom environmental risk score
    ├── voiceAssistant.js   # Gemini Live bidirectional voice companion
    ├── globalSearch.js     # Universal search across crops & mandi
    ├── supabaseClient.js   # Decoupled cloud database client
    ├── storage.js          # Resilient offline local storage manager
    └── toast.js            # In-app notifications
```

---

## 🗄️ Supabase Database Schema

To synchronize farmer profiles and scan records across devices, create the following tables in your Supabase SQL Editor:

```sql
-- 1. Profiles Table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  name TEXT NOT NULL DEFAULT 'Farmer',
  mobile TEXT DEFAULT '+91 98765 43210',
  email TEXT,
  state TEXT DEFAULT 'Punjab',
  district TEXT DEFAULT 'Ludhiana',
  village TEXT DEFAULT 'Sector 4',
  soil_type TEXT DEFAULT 'Loam (Alluvial)',
  soil_ph NUMERIC DEFAULT 6.8,
  primary_crop TEXT DEFAULT 'Wheat',
  farm_area NUMERIC DEFAULT 4.5,
  avatar_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Scan History Table
CREATE TABLE public.scan_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  crop TEXT NOT NULL,
  image_url TEXT,
  possible_issue TEXT NOT NULL,
  confidence NUMERIC,
  severity TEXT CHECK (severity IN ('Early', 'Moderate', 'Severe', 'Critical', 'Unverified')),
  spread_risk TEXT,
  location_lat NUMERIC,
  location_lng NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tasks Table
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Disease Control',
  priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  is_disease BOOLEAN DEFAULT FALSE,
  due_date DATE DEFAULT CURRENT_DATE,
  meta TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Outbreak Reports Table (Community Alerts)
CREATE TABLE public.outbreak_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop TEXT NOT NULL,
  disease TEXT NOT NULL,
  severity TEXT NOT NULL,
  lat NUMERIC NOT NULL,
  lng NUMERIC NOT NULL,
  reported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 🔒 Security Best Practices
- **No Secrets in Source Code**: Secrets (`SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, `SCANNER_API_KEY`) are kept exclusively in `.env` (ignored by Git).
- **Client Decoupling**: Browser-facing publishable configuration is dynamically served via `/env-config.js`.
- **Audio & API Proxying**: WebSockets and AI requests are proxied server-side through `server.js`, preventing API key exposure in network tabs.

---

## 📄 License
This project is licensed under the MIT License — see [package.json](package.json) for details.
