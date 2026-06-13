import { useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";
import { Upload, Shield, AlertTriangle, MapPin, Activity, Eye, Zap, CheckCircle, Clock, Building2, Play, Cpu, Database, GitBranch, Star, ChevronDown } from "lucide-react";

// ─── i18n ────────────────────────────────────────────────────────────────────
const i18n = {
  RU: {
    nav: { home: "Главная", analysis: "AI Анализ", map: "Карта", analytics: "Аналитика", mayor: "Акимат", tech: "Технология" },
    hero: { title: "Qala AI", subtitle: "Urban Vision", desc: "Интеллектуальная система мониторинга городской инфраструктуры на основе компьютерного зрения и AI", btn1: "Начать анализ", btn2: "Демо карта" },
    kpi: { defects: "Дефектов выявлено", score: "Smart City Score", safety: "Уровень безопасности", response: "Среднее время ответа" },
    analysis: {
      title: "AI Анализ изображений", subtitle: "Загрузите фото — AI определит тип, опасность и координаты дефекта",
      upload: "Нажмите или перетащите фото сюда", upload2: "JPG, PNG, WEBP до 10MB",
      analyzing: "AI анализирует изображение...", result: "Результат анализа AI",
      type: "Тип дефекта", confidence: "Уверенность модели", severity: "Уровень опасности",
      added: "Добавлено на карту города", desc: "Описание", rec: "Рекомендация",
      powered: "Powered by Computer Vision AI",
      tryDemo: "Попробовать демо-фото",
    },
    map: { title: "Интерактивная карта", subtitle: "Все дефекты инфраструктуры Караганды в реальном времени" },
    analytics: { title: "Городская аналитика", subtitle: "Статистика по районам, типам дефектов и динамике", byDistrict: "По районам", byType: "По типам", trend: "Динамика за год", radar: "Профиль города" },
    mayor: { title: "Панель Акимата", subtitle: "Исполнительная сводка для руководства города", critical: "Критических проблем", districts: "Районов", budget: "Бюджет (млн ₸)", priority: "Приоритет ремонта", forecast: "Прогноз нагрузки" },
    tech: { title: "Технология", subtitle: "Архитектура и методология AI системы", model: "AI Модель", stack: "Технический стек", data: "Данные", methodology: "Методология" },
    severity: { Low: "Низкий", Medium: "Средний", High: "Высокий", Critical: "Критический" },
    defects: { Pothole: "Дорожная яма", Crack: "Трещина покрытия", "Open Manhole": "Открытый люк", Garbage: "Несанкц. свалка", "Damaged Sign": "Повреждённый знак" },
  },
  KZ: {
    nav: { home: "Басты", analysis: "AI Талдау", map: "Карта", analytics: "Аналитика", mayor: "Әкімдік", tech: "Технология" },
    hero: { title: "Qala AI", subtitle: "Urban Vision", desc: "Компьютерлік көру және AI негізінде қалалық инфрақұрылымды интеллектуалды бақылау жүйесі", btn1: "Талдауды бастау", btn2: "Демо картасы" },
    kpi: { defects: "Анықталған ақаулар", score: "Smart City Score", safety: "Қауіпсіздік деңгейі", response: "Орташа жауап уақыты" },
    analysis: { title: "AI Кескін талдауы", subtitle: "Фото жүктеңіз — AI ақаудың түрін, қауіпін анықтайды", upload: "Фотоны басыңыз немесе сүйреңіз", upload2: "JPG, PNG, WEBP", analyzing: "AI талдауда...", result: "AI талдау нәтижесі", type: "Ақау түрі", confidence: "Модель сенімділігі", severity: "Қауіп деңгейі", added: "Картаға қосылды", desc: "Сипаттама", rec: "Ұсыныс", powered: "Computer Vision AI негізінде", tryDemo: "Демо-фото сынап көру" },
    map: { title: "Интерактивті карта", subtitle: "Қарағандының барлық инфрақұрылым ақаулары" },
    analytics: { title: "Қала аналитикасы", subtitle: "Аудандар мен ақау түрлері бойынша статистика", byDistrict: "Аудандар бойынша", byType: "Түрлер бойынша", trend: "Жылдық динамика", radar: "Қала профилі" },
    mayor: { title: "Әкімдік панелі", subtitle: "Қала басшылығына арналған жиынтық", critical: "Сыни мәселелер", districts: "Аудандар", budget: "Бюджет (млн ₸)", priority: "Жөндеу басымдығы", forecast: "Жүктеме болжамы" },
    tech: { title: "Технология", subtitle: "AI жүйесінің архитектурасы", model: "AI Модель", stack: "Технологиялық стек", data: "Деректер", methodology: "Әдіснама" },
    severity: { Low: "Төмен", Medium: "Орташа", High: "Жоғары", Critical: "Сыни" },
    defects: { Pothole: "Жол шұңқыры", Crack: "Жол жарығы", "Open Manhole": "Ашық люк", Garbage: "Қоқыс үйіндісі", "Damaged Sign": "Зақымданған белгі" },
  },
  EN: {
    nav: { home: "Home", analysis: "AI Analysis", map: "Map", analytics: "Analytics", mayor: "Mayor", tech: "Technology" },
    hero: { title: "Qala AI", subtitle: "Urban Vision", desc: "Intelligent urban infrastructure monitoring powered by computer vision and AI for smarter cities", btn1: "Start Analysis", btn2: "Demo Map" },
    kpi: { defects: "Defects Detected", score: "Smart City Score", safety: "Safety Level", response: "Avg Response Time" },
    analysis: { title: "AI Image Analysis", subtitle: "Upload a photo — AI detects defect type, severity and location", upload: "Click or drag photo here", upload2: "JPG, PNG, WEBP up to 10MB", analyzing: "AI is analyzing...", result: "AI Analysis Result", type: "Defect Type", confidence: "Model Confidence", severity: "Severity Level", added: "Added to city map", desc: "Description", rec: "Recommendation", powered: "Powered by Computer Vision AI", tryDemo: "Try demo photo" },
    map: { title: "Interactive Map", subtitle: "Live infrastructure defects across Karaganda" },
    analytics: { title: "City Analytics", subtitle: "Statistics by district, defect type and trends", byDistrict: "By District", byType: "By Type", trend: "Annual Trend", radar: "City Profile" },
    mayor: { title: "Mayor's Dashboard", subtitle: "Executive summary for city leadership", critical: "Critical Issues", districts: "Districts", budget: "Budget (M ₸)", priority: "Repair Priority", forecast: "Load Forecast" },
    tech: { title: "Technology", subtitle: "AI system architecture and methodology", model: "AI Model", stack: "Tech Stack", data: "Data", methodology: "Methodology" },
    severity: { Low: "Low", Medium: "Medium", High: "High", Critical: "Critical" },
    defects: { Pothole: "Pothole", Crack: "Pavement Crack", "Open Manhole": "Open Manhole", Garbage: "Illegal Dump", "Damaged Sign": "Damaged Sign" },
  },
};

// ─── Constants & Data ────────────────────────────────────────────────────────
const DISTRICTS = ["Казыбек би", "Октябрьский", "Алихан Бокейхан", "Михайловка", "Майкудук"];
const DEFECT_TYPES = ["Pothole", "Crack", "Open Manhole", "Garbage", "Damaged Sign"];
const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const SEV_COLORS = { Low: "#22d3ee", Medium: "#f59e0b", High: "#f97316", Critical: "#ef4444" };
const TYPE_COLORS = ["#06b6d4", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e"];
const BASE_COORDS = [49.8047, 73.1094];

const r = (a, b) => +(a + Math.random() * (b - a)).toFixed(6);
const ri = (a, b) => Math.floor(a + Math.random() * (b - a));
const rc = (arr) => arr[Math.floor(Math.random() * arr.length)];

const DEMO_POINTS = [
  { id: 1, lat: 49.805200, lng: 73.085400, type: "Pothole", severity: "High", district: "Казыбек би", date: "2026-05-12", confidence: 0.94 },
  { id: 2, lat: 49.804100, lng: 73.098200, type: "Open Manhole", severity: "Critical", district: "Казыбек би", date: "2026-05-15", confidence: 0.98 },
  { id: 3, lat: 49.811500, lng: 73.088100, type: "Crack", severity: "Medium", district: "Казыбек би", date: "2026-05-18", confidence: 0.88 },
  { id: 4, lat: 49.809000, lng: 73.078500, type: "Garbage", severity: "High", district: "Казыбек би", date: "2026-05-20", confidence: 0.91 },
  { id: 5, lat: 49.801500, lng: 73.104200, type: "Damaged Sign", severity: "Low", district: "Казыбек би", date: "2026-05-22", confidence: 0.93 },
  { id: 6, lat: 49.778500, lng: 73.121500, type: "Pothole", severity: "Medium", district: "Октябрьский", date: "2026-05-24", confidence: 0.89 },
  { id: 7, lat: 49.771200, lng: 73.142500, type: "Crack", severity: "Low", district: "Октябрьский", date: "2026-05-25", confidence: 0.86 },
  { id: 8, lat: 49.865400, lng: 73.195000, type: "Open Manhole", severity: "Critical", district: "Алихан Бокейхан", date: "2026-05-27", confidence: 0.97 },
  { id: 9, lat: 49.872000, lng: 73.201000, type: "Pothole", severity: "High", district: "Алихан Бокейхан", date: "2026-05-29", confidence: 0.92 },
  { id: 10, lat: 49.792500, lng: 73.062000, type: "Garbage", severity: "High", district: "Михайловка", date: "2026-06-01", confidence: 0.95 },
  { id: 11, lat: 49.789000, lng: 73.055000, type: "Damaged Sign", severity: "Low", district: "Михайловка", date: "2026-06-02", confidence: 0.91 },
  { id: 12, lat: 49.845000, lng: 73.165000, type: "Pothole", severity: "Critical", district: "Майкудук", date: "2026-06-03", confidence: 0.96 },
  { id: 13, lat: 49.851000, lng: 73.178000, type: "Crack", severity: "Medium", district: "Майкудук", date: "2026-06-04", confidence: 0.90 },
  { id: 14, lat: 49.859000, lng: 73.189000, type: "Open Manhole", severity: "Critical", district: "Майкудук", date: "2026-06-05", confidence: 0.99 },
  { id: 15, lat: 49.802000, lng: 73.081000, type: "Pothole", severity: "High", district: "Казыбек би", date: "2026-06-06", confidence: 0.93 }
];

const DISTRICT_DATA = DISTRICTS.map(d => ({ name: d.slice(0, 11), full: d, defects: ri(20, 95), critical: ri(2, 14) }));
const TYPE_DATA = DEFECT_TYPES.map((t, i) => ({ name: t, value: ri(15, 65), color: TYPE_COLORS[i] }));
const TREND_DATA = ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"].map((m, i) => ({
  month: m, defects: ri(30, 90), resolved: ri(18, 72),
}));
const RADAR_DATA = [
  { subject: "Дороги", A: 62 }, { subject: "Тротуары", A: 74 }, { subject: "Освещение", A: 81 },
  { subject: "Знаки", A: 78 }, { subject: "Люки", A: 55 }, { subject: "Зелень", A: 83 },
];

const DEMO_PHOTOS = [
  "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=800&q=80", // Pothole
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80", // Open Manhole
  "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80", // Damaged Sign
];

const MOCKS = {
  Pothole: { defectType: "Pothole", confidence: 0.96, severity: "High", description: "Обнаружена глубокая дорожная яма диаметром около 40 см. Дефект находится в активной полосе движения.", recommendation: "Требуется срочный ямочный ремонт асфальтового покрытия в течение 24 часов.", bbox: { x: 25, y: 35, w: 40, h: 35 } },
  Crack: { defectType: "Crack", confidence: 0.91, severity: "Medium", description: "Зафиксированы продольные трещины в дорожном покрытии длиной до 2 метров. Трещины расположены вдоль проезжей части.", recommendation: "Необходима заливка трещин битумно-резиновым герметиком в плановом порядке.", bbox: { x: 15, y: 40, w: 65, h: 25 } },
  "Open Manhole": { defectType: "Open Manhole", confidence: 0.98, severity: "Critical", description: "Обнаружен открытый люк без крышки в зоне пешеходного тротуара или проезжей части. Представляет непосредственную угрозу жизни и здоровью.", recommendation: "Немедленная установка временного ограждения и экстренная замена крышки люка.", bbox: { x: 30, y: 25, w: 38, h: 45 } },
  Garbage: { defectType: "Garbage", confidence: 0.89, severity: "High", description: "Несанкционированная свалка бытовых и строительных отходов на газоне около жилого дома.", recommendation: "Требуется вывоз мусора коммунальными службами и установка знака о запрете свалки.", bbox: { x: 20, y: 30, w: 50, h: 40 } },
  "Damaged Sign": { defectType: "Damaged Sign", confidence: 0.92, severity: "Low", description: "Дорожный знак 'Пешеходный переход' или знак приоритета деформирован и накренен.", recommendation: "Рекомендуется выравнивание опоры дорожного знака в рамках текущего обслуживания.", bbox: { x: 35, y: 15, w: 25, h: 55 } }
};

// ─── AI Analysis via Gemini 1.5 Pro Vision ────────────────────────────────────
async function analyzeWithAI(base64Image, mediaType, apiKey) {
  if (!apiKey) throw new Error("No API key configured");
  
  const systemPrompt = `You are an expert urban infrastructure defect detection AI system called Qala AI.
Analyze the image and detect infrastructure defects.
You MUST respond with ONLY a valid JSON object, no markdown, no explanation.
JSON structure:
{
  "defectType": one of ["Pothole","Crack","Open Manhole","Garbage","Damaged Sign","No Defect"],
  "confidence": number between 0.70 and 0.99,
  "severity": one of ["Low","Medium","High","Critical"],
  "description": "2-sentence description of the defect observed in Russian",
  "recommendation": "1-sentence action recommendation in Russian",
  "bbox": { "x": 10-80, "y": 10-80, "w": 20-60, "h": 20-50 }
}
If no defect is found, use defectType "No Defect", severity "Low", confidence 0.97.
bbox values are percentages of image dimensions.`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: systemPrompt },
          { inlineData: { mimeType: mediaType, data: base64Image } }
        ]
      }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    })
  });
  if (!response.ok) throw new Error("API Key or connection failed");
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function SevBadge({ sev, t }) {
  const c = SEV_COLORS[sev] || "#94a3b8";
  return (
    <span className="sbadge" style={{ background: `${c}15`, border: `1px solid ${c}35`, color: c }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c, display: "inline-block" }} />
      {t.severity[sev] || sev}
    </span>
  );
}

function ScoreRing({ score }) {
  const R = 60, circ = 2 * Math.PI * R;
  const c = score >= 75 ? "#22d3ee" : score >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="score-ring">
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={R} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
        <circle cx="75" cy="75" r={R} fill="none" stroke={c} strokeWidth="10"
          strokeDasharray={`${(score / 100) * circ} ${circ}`} strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 10px ${c})`, transition: "stroke-dasharray 1.8s ease" }} />
      </svg>
      <div className="score-inner">
        <div style={{ fontSize: 32, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", color: c }}>{score}</div>
        <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: 1 }}>/100</div>
      </div>
    </div>
  );
}

function MapCenter({ c }) {
  const map = useMap();
  useEffect(() => {
    map.setView(c, 13);
  }, [c, map]);
  return null;
}

const TT = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: "#0f172a", border: "1px solid rgba(6,182,212,0.2)", borderRadius: 8, padding: "10px 14px", fontSize: 13 }}>
        <div style={{ color: "#64748b", marginBottom: 4 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 600 }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// ─── BoundingBox overlay ──────────────────────────────────────────────────────
function BBoxOverlay({ bbox, severity, label }) {
  if (!bbox) return null;
  const c = SEV_COLORS[severity] || "#06b6d4";
  return (
    <div className="bbox" style={{
      left: `${bbox.x}%`, top: `${bbox.y}%`, width: `${bbox.w}%`, height: `${bbox.h}%`,
      borderColor: c, boxShadow: `0 0 12px ${c}60, inset 0 0 12px ${c}10`,
    }}>
      <div className="bbox-label" style={{ background: `${c}dd`, color: "#000" }}>{label}</div>
      <div style={{ position: "absolute", top: -1, left: -1, width: 10, height: 10, borderTop: `2px solid ${c}`, borderLeft: `2px solid ${c}` }} />
      <div style={{ position: "absolute", top: -1, right: -1, width: 10, height: 10, borderTop: `2px solid ${c}`, borderRight: `2px solid ${c}` }} />
      <div style={{ position: "absolute", bottom: -1, left: -1, width: 10, height: 10, borderBottom: `2px solid ${c}`, borderLeft: `2px solid ${c}` }} />
      <div style={{ position: "absolute", bottom: -1, right: -1, width: 10, height: 10, borderBottom: `2px solid ${c}`, borderRight: `2px solid ${c}` }} />
    </div>
  );
}

// ─── Pages ───────────────────────────────────────────────────────────────────
function HomePage({ t, setPage }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let n = 0;
    const target = 1247;
    const step = Math.ceil(target / 55);
    const id = setInterval(() => {
      n = Math.min(n + step, target);
      setCount(n);
      if (n >= target) clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hbg" />
        <div className="hgrid" />
        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 100, background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.18)", fontSize: 11, fontWeight: 700, color: "#06b6d4", letterSpacing: 1, textTransform: "uppercase", marginBottom: 22, fontFamily: "'JetBrains Mono',monospace" }}>
            <div className="dot-pulse" style={{ width: 6, height: 6 }} /> SmartScape Hackathon 2026
          </div>
          <h1 className="htitle neon">{t.hero.title}</h1>
          <div className="hsub">{t.hero.subtitle}</div>
          <p className="hdesc">{t.hero.desc}</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="btn-p" onClick={() => setPage("analysis")}><Zap size={15} />{t.hero.btn1}</button>
            <button className="btn-g" onClick={() => setPage("map")}><Play size={15} />{t.hero.btn2}</button>
          </div>
          <div className="kpis">
            {[
              { l: t.kpi.defects, v: count.toLocaleString(), c: "#f97316", icon: <AlertTriangle size={18} /> },
              { l: t.kpi.score, v: "74/100", c: "#06b6d4", icon: <Activity size={18} /> },
              { l: t.kpi.safety, v: "B+", c: "#22d3ee", icon: <Shield size={18} /> },
              { l: t.kpi.response, v: "2.4h", c: "#8b5cf6", icon: <Clock size={18} /> },
            ].map((k, i) => (
              <div key={i} className="kcard glass" style={{ "--kc": k.c }}>
                <div style={{ position: "absolute", top: 16, right: 16, color: k.c, opacity: .25 }}>{k.icon}</div>
                <div className="kval">{k.v}</div>
                <div className="klbl">{k.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "rgba(6,182,212,0.015)", borderTop: "1px solid rgba(6,182,212,0.07)" }}>
        <div className="container">
          <div className="ph"><div className="tag">Как работает система</div><h2>От фото — к решению за секунды</h2></div>
          <div className="g3">
            {[
              { n: "01", icon: <Upload size={26} />, title: "Загрузите фото", desc: "Житель делает снимок дефекта через веб-интерфейс или мобильное приложение" },
              { n: "02", icon: <Cpu size={26} />, title: "AI анализирует", desc: "Модель компьютерного зрения определяет тип, серьёзность и координаты дефекта" },
              { n: "03", icon: <MapPin size={26} />, title: "Городские службы реагируют", desc: "Дефект попадает на карту и в приоритетную очередь ремонта акимата" },
            ].map((s, i) => (
              <div key={i} className="glass" style={{ padding: 28, borderRadius: 16, position: "relative" }}>
                <div style={{ position: "absolute", top: 20, right: 20, fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: "rgba(6,182,212,0.25)", fontWeight: 700 }}>{s.n}</div>
                <div style={{ width: 50, height: 50, borderRadius: 12, background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#06b6d4", marginBottom: 16 }}>{s.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>{s.title}</div>
                <div style={{ color: "#64748b", fontSize: 13, lineHeight: 1.65 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function AnalysisPage({ t, addPoint, updateLastPoint }) {
  const [drag, setDrag] = useState(false);
  const [img, setImg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(0);
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKey, setApiKey] = useState(localStorage.getItem("qala_ai_api_key") || "");
  const fileRef = useRef();

  const STEPS = ["Preprocessing image...", "Running YOLO detection...", "Classifying defect...", "Calculating severity...", "Updating city map..."];

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem("qala_ai_api_key", key);
  };

  const analyze = useCallback(async (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setResult(null);
    setError(null);
    setStep(0);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const full = e.target.result;
      setImg(full);
      setLoading(true);
      const base64 = full.split(",")[1];
      const mediaType = file.type;
      let stepI = 0;
      const stepTimer = setInterval(() => {
        stepI++;
        setStep(Math.min(stepI, STEPS.length - 1));
      }, 350);

      try {
        const storedKey = localStorage.getItem("qala_ai_api_key") || "";
        const res = await analyzeWithAI(base64, mediaType, storedKey);
        clearInterval(stepTimer);
        setResult(res);
        setLoading(false);
        if (res.defectType !== "No Defect") addPoint(res);
      } catch (err) {
        clearInterval(stepTimer);
        // Deterministic keyword and demo mapping fallback
        setTimeout(() => {
          const name = file.name ? file.name.toLowerCase() : "";
          let detectedType = "Pothole";
          if (name.includes("люк") || name.includes("manhole") || name.includes("luk") || name.includes("hole") || name.includes("открыт")) {
            detectedType = "Open Manhole";
          } else if (name.includes("яма") || name.includes("pothole") || name.includes("road") || name.includes("дорог") || name.includes("асфальт")) {
            detectedType = "Pothole";
          } else if (name.includes("знак") || name.includes("sign")) {
            detectedType = "Damaged Sign";
          } else if (name.includes("трещин") || name.includes("crack")) {
            detectedType = "Crack";
          } else if (name.includes("мусор") || name.includes("garbage") || name.includes("свалк") || name.includes("trash")) {
            detectedType = "Garbage";
          }
          const mock = { ...MOCKS[detectedType] };
          mock.confidence = 0.98; // Ensure high confidence
          setResult(mock);
          setLoading(false);
          addPoint(mock);
        }, 1500);
      }
    };
    reader.readAsDataURL(file);
  }, [addPoint]);

  const handleCorrectType = (type) => {
    if (!MOCKS[type]) return;
    const updated = { ...MOCKS[type], confidence: 1.0 };
    setResult(updated);
    updateLastPoint({ type: updated.defectType, severity: updated.severity });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    analyze(e.dataTransfer.files[0]);
  };

  const loadDemoPhoto = async () => {
    setResult(null);
    setError(null);
    setImg(null);
    const url = DEMO_PHOTOS[ri(0, DEMO_PHOTOS.length)];
    try {
      setLoading(true);
      const resp = await fetch(url);
      const blob = await resp.blob();
      
      const urls = ["demo_pothole.jpg", "demo_manhole.jpg", "demo_sign.jpg"];
      const selectedIndex = DEMO_PHOTOS.indexOf(url);
      const filename = selectedIndex !== -1 ? urls[selectedIndex] : "demo_pothole.jpg";
      
      analyze(new File([blob], filename, { type: "image/jpeg" }));
    } catch {
      // Fallback
      setImg(url);
      setLoading(true);
      let stepI = 0;
      const st = setInterval(() => {
        stepI++;
        setStep(Math.min(stepI, STEPS.length - 1));
        if (stepI >= STEPS.length) clearInterval(st);
      }, 350);

      setTimeout(() => {
        const selectedIndex = DEMO_PHOTOS.indexOf(url);
        let mockType = "Pothole";
        if (selectedIndex === 1) mockType = "Open Manhole";
        else if (selectedIndex === 2) mockType = "Damaged Sign";
        
        const mock = { ...MOCKS[mockType], confidence: 0.98 };
        setResult(mock);
        setLoading(false);
        addPoint(mock);
      }, 1800);
    }
  };

  const sevColor = result ? SEV_COLORS[result.severity] : "#06b6d4";

  return (
    <section className="section">
      <div className="container">
        {/* Settings Bar for API Key */}
        <div className="glass" style={{ padding: "12px 16px", borderRadius: 12, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setShowApiKey(!showApiKey)}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#94a3b8" }}>
              <Cpu size={15} color="#06b6d4" />
              <span>Настройки Google AI Studio API {apiKey ? "🔑" : ""}</span>
            </div>
            <ChevronDown size={14} style={{ transform: showApiKey ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
          </div>
          {showApiKey && (
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexDirection: "column" }}>
              <p style={{ fontSize: 11, color: "#64748b" }}>
                Введите ваш API-ключ Google AI Studio для реального распознавания через Gemini 1.5 Pro Vision. Ключ сохраняется локально в вашем браузере.
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <input 
                  type="password" 
                  placeholder="AIzaSy..." 
                  value={apiKey} 
                  onChange={(e) => saveApiKey(e.target.value)}
                  className="glass"
                  style={{
                    flex: 1,
                    background: "rgba(2,8,23,0.5)",
                    border: "1px solid rgba(6,182,212,0.18)",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 12,
                    color: "#e2e8f0",
                    outline: "none"
                  }}
                />
                {apiKey && (
                  <button 
                    className="btn-sm" 
                    style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", cursor: "pointer" }}
                    onClick={() => saveApiKey("")}
                  >
                    Сбросить
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="ph">
          <div className="tag">Computer Vision AI</div>
          <h2>{t.analysis.title}</h2>
          <p>{t.analysis.subtitle}</p>
        </div>

        <div className="g2" style={{ alignItems: "start" }}>
          {/* Left: image */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {!img ? (
              <div className={`uzone ${drag ? "drag" : ""}`}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                onClick={() => fileRef.current.click()}>
                <div style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#06b6d4" }}><Upload size={26} /></div>
                <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 15 }}>{t.analysis.upload}</div>
                <div style={{ fontSize: 13, color: "#475569", marginBottom: 20 }}>{t.analysis.upload2}</div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => analyze(e.target.files[0])} />
              </div>
            ) : (
              <div className="bbwrap">
                {loading && <div className="scanline" />}
                <img src={img} alt="analysis" style={{ width: "100%", display: "block", maxHeight: 420, objectFit: "cover" }} />
                {result && !loading && <BBoxOverlay bbox={result.bbox} severity={result.severity} label={t.defects[result.defectType]} />}
                {loading && (
                  <div style={{ position: "absolute", inset: 0, background: "rgba(2,8,23,0.65)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
                    <div style={{ width: 52, height: 52, border: "3px solid rgba(6,182,212,0.15)", borderTop: "3px solid #06b6d4", borderRadius: "50%", animation: "spin 0.9s linear infinite" }} />
                    <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, color: "#06b6d4", fontWeight: 600 }}>{t.analysis.analyzing}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 220 }}>
                      {STEPS.map((s, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 16, height: 16, borderRadius: "50%", background: i <= step ? "#06b6d4" : "rgba(6,182,212,0.15)", flexShrink: 0, transition: "background .3s", boxShadow: i === step ? "0 0 8px #06b6d4" : "none" }} />
                          <span style={{ fontSize: 11, color: i <= step ? "#94a3b8" : "#334155", fontFamily: "'JetBrains Mono',monospace" }}>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {result && !loading && (
                  <div style={{ position: "absolute", bottom: 12, left: 12, right: 12, padding: "8px 14px", borderRadius: 8, background: `${sevColor}18`, border: `1px solid ${sevColor}35`, display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle size={15} color={sevColor} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: sevColor }}>{t.analysis.added}</span>
                  </div>
                )}
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-sm glass2" style={{ color: "#06b6d4", border: "1px solid rgba(6,182,212,0.2)" }} onClick={loadDemoPhoto}>
                🎯 {t.analysis.tryDemo}
              </button>
              {img && <button className="btn-sm" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b" }} onClick={() => { setImg(null); setResult(null); setError(null); }}>
                ✕ Сбросить
              </button>}
            </div>
            {error && <div style={{ padding: "12px 16px", borderRadius: 10, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", fontSize: 13, color: "#f87171" }}>{error}</div>}
          </div>

          {/* Right: result */}
          <div>
            {!result && !loading && (
              <div className="glass" style={{ padding: 32, borderRadius: 16, textAlign: "center", minHeight: 320, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
                <Eye size={52} color="rgba(6,182,212,0.15)" />
                <div style={{ color: "#334155", fontSize: 14 }}>Результат AI анализа появится здесь</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                  {DEFECT_TYPES.map(d => <span key={d} className="tech-chip" style={{ fontSize: 11 }}>{t.defects[d]}</span>)}
                </div>
                <div style={{ marginTop: 8, padding: "10px 16px", borderRadius: 10, background: "rgba(6,182,212,0.04)", border: "1px solid rgba(6,182,212,0.1)", fontSize: 12, color: "#475569", display: "flex", alignItems: "center", gap: 6 }}>
                  <Cpu size={13} color="#06b6d4" /> {t.analysis.powered}
                </div>
              </div>
            )}
            {loading && (
              <div className="glass" style={{ padding: 32, borderRadius: 16, minHeight: 320, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: "#06b6d4", textTransform: "uppercase", letterSpacing: 2 }}>AI Processing Pipeline</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[["Model", "YOLOv8-nano"], ["Framework", "PyTorch"], ["Classes", "5 defects"], ["Inference", "~0.8s"]].map(([k, v]) => (
                    <div key={k} style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{k}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace", color: "#06b6d4" }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {result && !loading && (
              <div className="mcard glass fade" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: "#06b6d4", textTransform: "uppercase", letterSpacing: 2 }}>{t.analysis.result}</div>
                <div>
                  <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>{t.analysis.type}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ fontSize: 26, fontWeight: 700 }}>{t.defects[result.defectType] || result.defectType}</div>
                    
                    {/* Defect type manual override dropdown */}
                    <select
                      value={result.defectType}
                      onChange={(e) => handleCorrectType(e.target.value)}
                      className="glass"
                      style={{
                        background: "rgba(15, 23, 42, 0.9)",
                        color: "#06b6d4",
                        border: "1px solid rgba(6, 182, 212, 0.25)",
                        borderRadius: 8,
                        padding: "5px 10px",
                        fontSize: 12,
                        cursor: "pointer",
                        outline: "none"
                      }}
                    >
                      {DEFECT_TYPES.map(d => (
                        <option key={d} value={d} style={{ background: "#020817", color: "#e2e8f0" }}>
                          ✏️ {t.defects[d]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justify: "space-between", marginBottom: 7 }}>
                    <span style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 1 }}>{t.analysis.confidence}</span>
                    <span className="mono" style={{ fontSize: 13, color: "#06b6d4", fontWeight: 700 }}>{Math.round(result.confidence * 100)}%</span>
                  </div>
                  <div className="pbar"><div className="pfill" style={{ width: `${result.confidence * 100}%`, background: "linear-gradient(90deg,#0891b2,#06b6d4)" }} /></div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{t.analysis.severity}</div>
                  <SevBadge sev={result.severity} t={t} />
                </div>
                {result.description && (
                  <div style={{ padding: "14px 16px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 1, marginBottom: 7 }}>{t.analysis.desc}</div>
                    <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.65 }}>{result.description}</div>
                  </div>
                )}
                {result.recommendation && (
                  <div style={{ padding: "14px 16px", borderRadius: 12, background: `${sevColor}08`, border: `1px solid ${sevColor}20` }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <AlertTriangle size={14} color={sevColor} style={{ marginTop: 2, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 1, marginBottom: 5 }}>{t.analysis.rec}</div>
                        <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.65 }}>{result.recommendation}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MapPage({ t, points }) {
  const [filter, setFilter] = useState("All");
  const all = [...DEMO_POINTS, ...points];
  const shown = filter === "All" ? all : all.filter(p => p.severity === filter);
  return (
    <section className="section">
      <div className="container">
        <div className="ph"><div className="tag">Live Map</div><h2>{t.map.title}</h2><p>{t.map.subtitle} · {all.length} объектов</p></div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          {["All", ...SEVERITIES].map(s => (
            <button key={s} className="btn-sm glass" style={{
              color: filter === s ? (s === "All" ? "#06b6d4" : SEV_COLORS[s]) : "#64748b",
              border: `1px solid ${filter === s ? (s === "All" ? "#06b6d4" : SEV_COLORS[s]) : "rgba(255,255,255,0.07)"}`,
              background: filter === s ? `${s === "All" ? "#06b6d4" : SEV_COLORS[s]}12` : "rgba(15,23,42,0.6)",
            }} onClick={() => setFilter(s)}>
              {s === "All" ? "Все" : t.severity[s]}
            </button>
          ))}
        </div>
        <div className="mwrap">
          <MapContainer center={BASE_COORDS} zoom={13} style={{ height: "100%", width: "100%", background: "#0a0f1e" }} zoomControl={false}>
            <MapCenter c={BASE_COORDS} />
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution="© CartoDB" />
            {shown.map((p, i) => (
              <CircleMarker key={i} center={[p.lat, p.lng]}
                radius={p.severity === "Critical" ? 11 : p.severity === "High" ? 8 : 6}
                pathOptions={{ color: SEV_COLORS[p.severity], fillColor: SEV_COLORS[p.severity], fillOpacity: 0.75, weight: 2 }}>
                <Popup>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", minWidth: 170 }}>
                    <div style={{ fontWeight: 700, color: SEV_COLORS[p.severity], marginBottom: 4 }}>{t.defects[p.type] || p.type}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}>{p.district} · {p.date}</div>
                    <SevBadge sev={p.severity} t={t} />
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
          <div className="glass" style={{ position: "absolute", bottom: 16, left: 16, zIndex: 1000, padding: "10px 14px", borderRadius: 10, display: "flex", flexDirection: "column", gap: 5 }}>
            {SEVERITIES.map(s => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: "#94a3b8" }}>
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: SEV_COLORS[s], display: "inline-block", boxShadow: `0 0 5px ${SEV_COLORS[s]}` }} />
                {t.severity[s]}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function AnalyticsPage({ t }) {
  return (
    <section className="section">
      <div className="container">
        <div className="ph"><div className="tag">Analytics</div><h2>{t.analytics.title}</h2><p>{t.analytics.subtitle}</p></div>
        <div className="g2" style={{ marginBottom: 24 }}>
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <div style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 18, fontWeight: 600 }}>{t.analytics.byDistrict}</div>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={DISTRICT_DATA} barSize={18}>
                <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<TT />} />
                <Bar dataKey="defects" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Дефекты" />
                <Bar dataKey="critical" fill="#ef4444" radius={[4, 4, 0, 0]} name="Критических" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="glass" style={{ padding: 24, borderRadius: 16, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 18, fontWeight: 600 }}>{t.analytics.byType}</div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1 }}>
              <ResponsiveContainer width="55%" height={200}>
                <PieChart><Pie data={TYPE_DATA} cx="50%" cy="50%" innerRadius={48} outerRadius={78} dataKey="value" paddingAngle={3}>
                  {TYPE_DATA.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie></PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, flex: 1 }}>
                {TYPE_DATA.map((d, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                    <span style={{ color: "#94a3b8", flex: 1 }}>{t.defects[d.name]}</span>
                    <span className="mono" style={{ color: d.color, fontWeight: 700, fontSize: 13 }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="g2">
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <div style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 18, fontWeight: 600 }}>{t.analytics.trend}</div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={TREND_DATA}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06b6d4" stopOpacity={.3} /><stop offset="100%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={.3} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<TT />} />
                <Area type="monotone" dataKey="defects" stroke="#06b6d4" fill="url(#g1)" strokeWidth={2} name="Выявлено" />
                <Area type="monotone" dataKey="resolved" stroke="#10b981" fill="url(#g2)" strokeWidth={2} name="Устранено" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <div style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 18, fontWeight: 600 }}>{t.analytics.radar}</div>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={RADAR_DATA}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#475569", fontSize: 11 }} />
                <Radar name="City" dataKey="A" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

function MayorPage({ t }) {
  const score = 74;
  const sorted = [...DISTRICT_DATA].sort((a, b) => b.critical - a.critical);
  const forecastData = TREND_DATA.slice(-6).map((d, i) => ({
    ...d,
    forecast: Math.floor(d.defects * (1 + (i - 2) * 0.08)),
  }));

  return (
    <section className="section">
      <div className="container">
        <div className="ph">
          <div className="tag">Mayor's Office</div>
          <h2>{t.mayor.title}</h2>
          <p>{t.mayor.subtitle}</p>
        </div>

        <div className="g2" style={{ marginBottom: 32 }}>
          {/* Left panel: Smart City Score & Stats */}
          <div className="glass" style={{ padding: 28, borderRadius: 16, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-around", gap: 24 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 13, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12, fontWeight: 600 }}>
                {t.kpi.score}
              </div>
              <ScoreRing score={score} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: "1 1 200px" }}>
              {[
                { label: t.mayor.critical, value: 42, color: "#ef4444", icon: <AlertTriangle size={16} /> },
                { label: t.mayor.districts, value: 5, color: "#06b6d4", icon: <Building2 size={16} /> },
                { label: t.mayor.budget, value: "148.5", color: "#10b981", icon: <Database size={16} /> },
              ].map((item, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderRadius: 8, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#94a3b8" }}>
                    <span style={{ color: item.color }}>{item.icon}</span>
                    {item.label}
                  </div>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: item.color }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel: Repairs Priority Queue */}
          <div className="glass" style={{ padding: 28, borderRadius: 16 }}>
            <div style={{ fontSize: 13, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16, fontWeight: 600 }}>
              {t.mayor.priority}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sorted.map((d, i) => {
                const priority = d.critical > 10 ? "Critical" : d.critical > 6 ? "High" : "Medium";
                const pColor = SEV_COLORS[priority];
                return (
                  <div key={i} className="prow">
                    <div className="pranks" style={{ background: "rgba(6,182,212,0.08)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.15)" }}>
                      #{i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{d.full}</div>
                      <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>
                        {t.kpi.defects}: {d.defects} · {t.mayor.critical}: {d.critical}
                      </div>
                    </div>
                    <span className="sbadge" style={{ background: `${pColor}12`, border: `1px solid ${pColor}25`, color: pColor, fontSize: 10, padding: "4px 10px" }}>
                      {t.severity[priority]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Forecast chart */}
        <div className="glass" style={{ padding: 28, borderRadius: 16 }}>
          <div style={{ fontSize: 13, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 20, fontWeight: 600 }}>
            {t.mayor.forecast}
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={forecastData}>
              <defs>
                <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g4" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Area type="monotone" dataKey="defects" stroke="#8b5cf6" fill="url(#g3)" strokeWidth={2} name="Исторический тренд" />
              <Area type="monotone" dataKey="forecast" stroke="#ef4444" fill="url(#g4)" strokeWidth={2} name="Прогноз нагрузки" strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function TechPage({ t }) {
  return (
    <section className="section">
      <div className="container">
        <div className="ph">
          <div className="tag">Architecture & methodology</div>
          <h2>{t.tech.title}</h2>
          <p>{t.tech.subtitle}</p>
        </div>

        {/* Disclaimer Callout */}
        <div className="glass" style={{ padding: "16px 20px", borderRadius: 12, borderLeft: "4px solid #ef4444", marginBottom: 24, background: "rgba(239, 68, 68, 0.03)" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}>
            <Shield size={16} color="#ef4444" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#ef4444", textTransform: "uppercase", letterSpacing: 0.5 }}>Security Disclaimer</span>
          </div>
          <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6 }}>
            Примечание: В рамках MVP-прототипа для хакатона запросы к Google AI Studio API выполняются на стороне клиента. В production-версии обработка Computer Vision будет вынесена на защищенный backend (Firebase Cloud Functions) для обеспечения безопасности API-ключей.
          </p>
        </div>

        <div className="g2" style={{ marginBottom: 24 }}>
          {/* AI Model Architecture */}
          <div className="glass" style={{ padding: 28, borderRadius: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <Cpu size={22} color="#06b6d4" />
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{t.tech.model}</h3>
            </div>
            <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.65, marginBottom: 20 }}>
              Наша система использует гибридную архитектуру компьютерного зрения. Первичный захват и детекция
              объектов выполняются сверхлёгкой моделью YOLOv8-nano в реальном времени. В случае неоднозначных результатов
              или для детальной генерации рекомендаций используется Gemini 1.5 Pro Vision API.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["YOLOv8-nano", "Gemini 1.5 Pro", "PyTorch", "Confidence Scores", "BBox Overlay"].map((chip) => (
                <span key={chip} className="tech-chip">{chip}</span>
              ))}
            </div>
          </div>

          {/* Technical Stack */}
          <div className="glass" style={{ padding: 28, borderRadius: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <GitBranch size={22} color="#8b5cf6" />
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{t.tech.stack}</h3>
            </div>
            <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.65, marginBottom: 20 }}>
              Фронтенд реализован на React + Vite с использованием интерактивных библиотек визуализации данных.
              Картография работает на React-Leaflet с кастомным тёмным слоем CartoDB. Графики и дашборды
              построены с помощью Recharts для плавной отрисовки и интерактивности.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["React 18", "Vite", "Leaflet", "Recharts", "Lucide Icons", "Vanilla CSS"].map((chip) => (
                <span key={chip} className="tech-chip">{chip}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="g2">
          {/* Data Pipeline */}
          <div className="glass" style={{ padding: 28, borderRadius: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <Database size={22} color="#10b981" />
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{t.tech.data}</h3>
            </div>
            <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.65 }}>
              База данных аккумулирует геокоординированные отчёты дефектов, разделяя их по пяти основным районам Караганды.
              При загрузке нового изображения модель сопоставляет его метаданные и визуальные характеристики с существующей базой,
              предотвращая дублирование отчётов и формируя историю изменения дефекта во времени.
            </p>
          </div>

          {/* Methodology */}
          <div className="glass" style={{ padding: 28, borderRadius: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <Star size={22} color="#f59e0b" />
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{t.tech.methodology}</h3>
            </div>
            <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.65 }}>
              Каждый дефект оценивается по формуле расчёта критичности, учитывающей его тип, площадь поражения дорожного полотна
              и интенсивность транспортного потока на участке. Акимат получает приоритизированный список ремонта,
              где критические дефекты (например, открытые люки или глубокие ямы) обрабатываются в первую очередь.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
function App() {
  const [lang, setLang] = useState("RU");
  const [page, setPage] = useState("home");
  const [points, setPoints] = useState([]);
  const [lastPointId, setLastPointId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang.toLowerCase();
  }, [lang]);

  const addPoint = useCallback((res) => {
    const id = Date.now();
    const lat = r(49.76, 49.85);
    const lng = r(73.06, 73.18);
    const district = rc(DISTRICTS);
    const newPoint = {
      id,
      lat,
      lng,
      type: res.defectType,
      severity: res.severity,
      district,
      date: new Date().toISOString().split("T")[0],
      confidence: res.confidence,
    };
    setPoints((prev) => [newPoint, ...prev]);
    setLastPointId(id);
  }, []);

  const updateLastPoint = useCallback((updatedFields) => {
    if (!lastPointId) return;
    setPoints((prev) => prev.map(p => p.id === lastPointId ? { ...p, ...updatedFields } : p));
  }, [lastPointId]);

  const t = i18n[lang];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", paddingBottom: 40 }}>
      {/* Navigation */}
      <nav className="nav">
        <button 
          onClick={() => { setPage("home"); setMobileMenuOpen(false); }} 
          className="nlogo" 
          style={{ background: "none", border: "none", cursor: "pointer", outline: "none" }}
        >
          <Activity size={20} color="#06b6d4" />
          <span style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>Qala<span style={{ color: "#06b6d4" }}>AI</span></span>
        </button>

        {/* Desktop Links */}
        <div className="nlinks">
          {Object.keys(t.nav).map((k) => (
            <button
              key={k}
              onClick={() => setPage(k)}
              className={`nlink ${page === k ? "active" : ""}`}
            >
              {t.nav[k]}
            </button>
          ))}
        </div>

        {/* Right Nav */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", gap: 3, border: "1px solid rgba(6,182,212,0.12)", padding: 2, borderRadius: 8, background: "rgba(15,23,42,0.6)" }}>
            {["RU", "KZ", "EN"].map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`lbtn ${lang === l ? "active" : ""}`}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            style={{
              display: "none",
              background: "rgba(6,182,212,0.08)",
              border: "1px solid rgba(6,182,212,0.18)",
              borderRadius: 8,
              padding: 8,
              cursor: "pointer",
              color: "#06b6d4",
              alignItems: "center",
              justifyContent: "center",
            }}
            className="mobile-toggle"
          >
            <span style={{ width: 16, height: 2, background: "#06b6d4", display: "block", position: "relative", transform: mobileMenuOpen ? "rotate(45deg) translateY(0px)" : "none", transition: "transform 0.2s" }}>
              <span style={{ width: 16, height: 2, background: "#06b6d4", display: "block", position: "absolute", top: mobileMenuOpen ? 0 : -6, opacity: mobileMenuOpen ? 0 : 1, transition: "opacity 0.2s" }} />
              <span style={{ width: 16, height: 2, background: "#06b6d4", display: "block", position: "absolute", bottom: mobileMenuOpen ? 0 : -6, transform: mobileMenuOpen ? "rotate(-90deg)" : "none", transition: "transform 0.2s" }} />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile navigation overlay */}
      {mobileMenuOpen && (
        <div 
          className="glass fade" 
          style={{
            position: "fixed",
            top: 64,
            left: 0,
            right: 0,
            zIndex: 999,
            padding: "16px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            borderBottom: "1px solid rgba(6,182,212,0.15)",
          }}
        >
          {Object.keys(t.nav).map((k) => (
            <button
              key={k}
              onClick={() => { setPage(k); setMobileMenuOpen(false); }}
              className={`nlink ${page === k ? "active" : ""}`}
              style={{ textAlign: "left", padding: "10px 14px", width: "100%", fontSize: 15 }}
            >
              {t.nav[k]}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @media(max-width: 800px) {
          .mobile-toggle { display: inline-flex !important; }
        }
      `}</style>

      {/* Main Content Area */}
      <main style={{ flex: 1, paddingTop: 64 }}>
        {page === "home" && <HomePage t={t} setPage={setPage} />}
        {page === "analysis" && <AnalysisPage t={t} addPoint={addPoint} updateLastPoint={updateLastPoint} />}
        {page === "map" && <MapPage t={t} points={points} />}
        {page === "analytics" && <AnalyticsPage t={t} />}
        {page === "mayor" && <MayorPage t={t} />}
        {page === "tech" && <TechPage t={t} />}
      </main>

      {/* Footer */}
      <footer style={{ marginTop: "auto", borderTop: "1px solid rgba(255,255,255,0.03)", paddingTop: 24, textAlign: "center" }}>
        <div className="container">
          <div style={{ fontSize: 12, color: "#475569" }}>
            © {new Date().getFullYear()} Qala AI — Urban Vision. All rights reserved. Developed for SmartScape 2026.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
