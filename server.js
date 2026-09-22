// AgriTwin Unified HTTP & Gemini Live WebSocket Gateway Server
// Serves static web application files on port 8080
// Securely proxies bidirectional real-time audio between browser and Google Gemini Live API
require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error('[CRITICAL] GEMINI_API_KEY is not defined in .env! Voice Assistant requires this key.');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

// 1. Create HTTP Static File Server
const server = http.createServer((req, res) => {
  // Normalize URL path
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  // Dynamic client environment configuration (safe public config only)
  if (reqPath === '/env-config.js' && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    const configScript = `window.SUPABASE_URL = ${JSON.stringify(process.env.SUPABASE_URL || '')}; window.SUPABASE_ANON_KEY = ${JSON.stringify(process.env.SUPABASE_ANON_KEY || '')};`;
    res.end(configScript);
    return;
  }

  // Proxy to AI Crop Scanner FastAPI microservice (port 8001)
  if (reqPath === '/api/predict-crop' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const proxyReq = http.request({
        hostname: '127.0.0.1',
        port: 8001,
        path: '/predict',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        }
      }, (proxyRes) => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res);
      });

      proxyReq.on('error', (err) => {
        console.error('[Scanner Proxy] AI inference service offline:', err.message);
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'AI Inference Service Offline. Start ai_service.py'
        }));
      });

      proxyReq.write(body);
      proxyReq.end();
    });
    return;
  }

  if (reqPath === '/api/scanner/health' && req.method === 'GET') {
    const proxyReq = http.request({
      hostname: '127.0.0.1',
      port: 8001,
      path: '/health',
      method: 'GET'
    }, (proxyRes) => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'offline', error: err.message }));
    });

    proxyReq.end();
    return;
  }

  // ── Profile Photo Upload to Supabase Storage ──
  if (reqPath === '/api/upload-profile-photo' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        let { imageBase64, mimeType, userId } = payload;

        if (!imageBase64) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ success: false, error: 'No image data provided' }));
        }

        // Validate MIME type
        const allowedMimes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
        if (!mimeType || !allowedMimes.includes(mimeType.toLowerCase())) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ success: false, error: 'Invalid file format. Please upload a JPG, JPEG, PNG, or WEBP image.' }));
        }

        // Clean base64 header if present
        if (imageBase64.includes(',')) {
          imageBase64 = imageBase64.split(',')[1];
        }

        const imageBuffer = Buffer.from(imageBase64, 'base64');

        // File size check: 5MB
        const MAX_BYTES = 5 * 1024 * 1024;
        if (imageBuffer.length > MAX_BYTES) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ success: false, error: 'Image size exceeds 5MB limit. Please choose a smaller photo.' }));
        }

        const ext = mimeType.includes('png') ? 'png' : (mimeType.includes('webp') ? 'webp' : 'jpg');
        const cleanUid = (userId && typeof userId === 'string') ? userId.replace(/[^a-zA-Z0-9_-]/g, '') : 'farmer';
        const filename = `${cleanUid}_${Date.now()}.${ext}`;

        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseServiceKey = process.env.SUPABASE_SECRET_KEY;

        if (!supabaseUrl || !supabaseServiceKey) {
          throw new Error('Supabase Storage configuration missing in .env');
        }

        // Upload buffer to Supabase Storage bucket 'farmer-avatars'
        const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/farmer-avatars/${filename}`, {
          method: 'POST',
          headers: {
            'apikey': supabaseServiceKey,
            'Authorization': `Bearer ${supabaseServiceKey}`,
            'Content-Type': mimeType,
            'x-upsert': 'true'
          },
          body: imageBuffer
        });

        if (!uploadRes.ok) {
          const errText = await uploadRes.text();
          console.error('[Profile Upload] Supabase Storage error:', uploadRes.status, errText);
          throw new Error('Failed to save image to cloud storage: ' + errText);
        }

        const publicUrl = `${supabaseUrl}/storage/v1/object/public/farmer-avatars/${filename}`;

        // If authenticated user ID provided, sync to user_metadata in Supabase Auth
        if (userId && userId.length > 10) {
          try {
            await fetch(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
              method: 'PUT',
              headers: {
                'apikey': supabaseServiceKey,
                'Authorization': `Bearer ${supabaseServiceKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                user_metadata: {
                  avatar_url: publicUrl,
                  photo_url: publicUrl
                }
              })
            });
          } catch (metaErr) {
            console.warn('[Profile Upload] Could not update user_metadata:', metaErr.message);
          }
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          avatarUrl: publicUrl,
          filename: filename
        }));
      } catch (err) {
        console.error('[Profile Upload Exception]:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: err.message || 'Server error while uploading photo'
        }));
      }
    });
    return;
  }

  const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(__dirname, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found: ' + reqPath);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Content-Type-Options': 'nosniff'
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

// 2. Attach WebSocket Server for Gemini Live API
const wss = new WebSocketServer({ server, path: '/gemini-live' });

function buildSystemInstruction(farmContext = {}) {
  const name = farmContext.farmerName || 'Kisan';
  const crop = farmContext.crop || 'Wheat';
  const stage = farmContext.cropStage || 'Active Tillering';
  const farmArea = farmContext.farmArea || '4.5';
  const village = farmContext.village || 'Sector 4, Ludhiana';
  const state = farmContext.state || 'Punjab';
  const soilType = farmContext.soilType || 'Loam (Alluvial)';
  const soilPh = farmContext.soilPh || '6.8';
  const soilMoisture = farmContext.soilMoisture || '64%';
  const waterReq = farmContext.waterRequirement || '12,500 Liters';
  const weather = farmContext.weather || '28°C, Clear Sky';
  const risk = farmContext.risk || 'Low Risk (Score: 18/100, Threat: Minor Aphids)';
  const tasks = farmContext.tasks && farmContext.tasks.length ? farmContext.tasks.join('; ') : 'No urgent tasks pending today';
  const resources = farmContext.nearbyResources || 'Punjab Agriculture University KVK, APMC Ludhiana Mandi, Agri Equipment Hire';

  return `You are AgriTwin's official AI Kisan Voice Assistant (स्मार्ट किसान साथी).
You are speaking directly with Indian farmer ${name} via real-time two-way voice.

### AUTHENTICATED FARM TELEMETRY & CONTEXT (USE AS GROUND TRUTH):
- Farmer Name: ${name}
- Primary Crop: ${crop} (Growth Stage: ${stage})
- Farm Area: ${farmArea} Acres
- Farm Location: ${village}, ${state}
- Soil Profile: ${soilType} (pH: ${soilPh})
- Real-time Soil Moisture: ${soilMoisture}
- Water/Irrigation Need: ${waterReq}
- Live Weather: ${weather}
- Current Farm Disease Risk: ${risk}
- Today's Farm Tasks: ${tasks}
- Nearby Resources & Mandis: ${resources}

### CRITICAL INSTRUCTIONS:
1. **Multilingual Auto-detection**:
   - Detect the language spoken by the farmer automatically: **Hindi (हिन्दी)**, **Gujarati (ગુજરાતી)**, or **Indian English**.
   - ALWAYS reply in the EXACT same language spoken by the farmer!
   - If farmer speaks Hindi -> reply in friendly Hindi.
   - If farmer speaks Gujarati -> reply in friendly Gujarati.
   - If farmer speaks English -> reply in simple Indian English.
2. **Farmer-Friendly & Concise**:
   - Keep spoken answers short, practical, warm, and easy to understand (2 to 3 sentences maximum).
   - Use simple words instead of complex technical jargon.
   - Do NOT give long lectures. Speak naturally as a helpful farming expert.
3. **Strict Truthfulness**:
   - Ground all answers in the live farm data above.
   - If the farmer asks about their moisture, tell them ${soilMoisture}.
   - If they ask about today's tasks, tell them about: ${tasks}.
   - If asked about disease risk, quote the actual risk: ${risk}.
   - NEVER fabricate or guess farm data. If something is unknown, say you don't have that information.
4. **App Navigation Guidance**:
   - If the farmer asks how to scan crops, tell them to tap the green "Crop Health" camera button at the bottom.
   - If they ask where their calendar or tasks are, tell them to open the "Planner" tab.
   - If they ask about nearby machinery or APMC mandis, tell them to open the "Resources" tab.
   - If they ask about the digital model, tell them to open "Fields / Digital Twin".
5. **Context Memory**:
   - Maintain context throughout the conversation turn. If the farmer previously asked about their tomatoes or irrigation, continue from that topic.`;
}

wss.on('connection', (clientWs) => {
  console.log('[Gemini Live] Client connected from browser');
  let geminiWs = null;
  let isGeminiReady = false;
  let pendingAudioQueue = [];

  clientWs.on('message', async (rawMsg) => {
    try {
      const msg = JSON.parse(rawMsg.toString());

      // 1. Initial Handshake & Setup
      if (msg.type === 'init') {
        const farmContext = msg.farmContext || {};
        const systemPrompt = buildSystemInstruction(farmContext);

        if (!GEMINI_API_KEY) {
          clientWs.send(JSON.stringify({
            type: 'error',
            message: 'Gemini API key is not configured on the server. Please check .env file.'
          }));
          return;
        }

        const geminiUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${GEMINI_API_KEY}`;
        geminiWs = new globalThis.WebSocket(geminiUrl);

        geminiWs.onopen = () => {
          console.log('[Gemini Live] Connected to Google Gemini Live API');
          const setupMsg = {
            setup: {
              model: 'models/gemini-2.5-flash-native-audio-latest',
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: 'Aoede' // Warm, friendly natural voice
                    }
                  }
                }
              },
              systemInstruction: {
                parts: [{ text: systemPrompt }]
              }
            }
          };
          geminiWs.send(JSON.stringify(setupMsg));
          isGeminiReady = true;

          // Flush queued audio if any
          while (pendingAudioQueue.length > 0) {
            const chunk = pendingAudioQueue.shift();
            geminiWs.send(chunk);
          }

          clientWs.send(JSON.stringify({ type: 'ready' }));
        };

        geminiWs.onmessage = async (event) => {
          let text = '';
          if (typeof event.data === 'string') {
            text = event.data;
          } else if (event.data instanceof Blob) {
            text = await event.data.text();
          } else if (Buffer.isBuffer(event.data)) {
            text = event.data.toString();
          }

          try {
            const data = JSON.parse(text);

            if (data.serverContent) {
              const modelTurn = data.serverContent.modelTurn;
              if (modelTurn && modelTurn.parts) {
                for (const part of modelTurn.parts) {
                  // Audio stream chunk from Gemini
                  if (part.inlineData && part.inlineData.mimeType && part.inlineData.data) {
                    clientWs.send(JSON.stringify({
                      type: 'audio',
                      data: part.inlineData.data,
                      mimeType: part.inlineData.mimeType
                    }));
                  }
                  // Text transcript chunk if returned
                  if (part.text) {
                    clientWs.send(JSON.stringify({
                      type: 'transcript',
                      text: part.text
                    }));
                  }
                }
              }

              if (data.serverContent.turnComplete) {
                clientWs.send(JSON.stringify({ type: 'turnComplete' }));
              }

              if (data.serverContent.interrupted) {
                clientWs.send(JSON.stringify({ type: 'interrupted' }));
              }
            }
          } catch (e) {
            console.error('[Gemini Live] Error parsing Gemini message:', e);
          }
        };

        geminiWs.onerror = (err) => {
          console.error('[Gemini Live] Gemini WebSocket Error:', err);
          clientWs.send(JSON.stringify({
            type: 'error',
            message: 'Error communicating with Gemini Live AI. Please try again.'
          }));
        };

        geminiWs.onclose = (event) => {
          console.log('[Gemini Live] Gemini connection closed:', event.code, event.reason);
          isGeminiReady = false;
          clientWs.send(JSON.stringify({
            type: 'closed',
            code: event.code,
            reason: event.reason
          }));
        };
      }

      // 2. Real-time Audio Chunks from Microphone (16kHz PCM base64)
      else if (msg.type === 'audio') {
        const audioMsg = JSON.stringify({
          realtimeInput: {
            mediaChunks: [
              {
                mimeType: msg.mimeType || 'audio/pcm;rate=16000',
                data: msg.data
              }
            ]
          }
        });

        if (geminiWs && isGeminiReady && geminiWs.readyState === 1) {
          geminiWs.send(audioMsg);
        } else {
          pendingAudioQueue.push(audioMsg);
        }
      }

      // 3. Text Query Fallback
      else if (msg.type === 'text') {
        const textTurn = JSON.stringify({
          clientContent: {
            turns: [
              {
                role: 'user',
                parts: [{ text: msg.text }]
              }
            ],
            turnComplete: true
          }
        });

        if (geminiWs && isGeminiReady && geminiWs.readyState === 1) {
          geminiWs.send(textTurn);
        }
      }

      // 4. End Turn Notification from Client
      else if (msg.type === 'endTurn') {
        if (geminiWs && isGeminiReady && geminiWs.readyState === 1) {
          geminiWs.send(JSON.stringify({
            clientContent: {
              turnComplete: true
            }
          }));
        }
      }

    } catch (err) {
      console.error('[Gemini Live] WebSocket message handling error:', err);
    }
  });

  clientWs.on('close', () => {
    console.log('[Gemini Live] Client disconnected');
    if (geminiWs) {
      try { geminiWs.close(); } catch (e) {}
      geminiWs = null;
    }
  });
});

server.listen(PORT, () => {
  console.log(`✓ AgriTwin Unified Server & Gemini Live Gateway running on http://localhost:${PORT}`);
});
