import { useState, useEffect, useRef } from "react";
import {
  Plus, Search, X, Image as ImageIcon, Lightbulb, Sparkles,
  Tag, ChevronDown, ChevronLeft, ChevronRight, Trash2, Edit3,
  Calendar, Layers, Palette, Code, Music, Camera, PenTool,
  Coffee, Briefcase, GraduationCap, Rocket, Clock, CheckCircle2,
  Upload, XCircle, FolderPlus, Hash, Images, Mic, MicOff,
  Square, Play, Pause, Volume2
} from "lucide-react";

/* ═══════════════════════════════════════════
   CATEGORIES SYSTEM
   ═══════════════════════════════════════════ */
const BASE_CATEGORIES = [
  { id: "all", label: "Todas", icon: "Layers", color: "#8B8FA3" },
  { id: "tech", label: "Tecnología", icon: "Code", color: "#6366F1" },
  { id: "design", label: "Diseño", icon: "Palette", color: "#EC4899" },
  { id: "business", label: "Negocios", icon: "Briefcase", color: "#F59E0B" },
  { id: "education", label: "Educación", icon: "GraduationCap", color: "#10B981" },
  { id: "creative", label: "Creatividad", icon: "PenTool", color: "#8B5CF6" },
  { id: "science", label: "Ciencia", icon: "Rocket", color: "#06B6D4" },
  { id: "lifestyle", label: "Estilo de Vida", icon: "Coffee", color: "#F97316" },
  { id: "music", label: "Música", icon: "Music", color: "#EF4444" },
  { id: "photo", label: "Fotografía", icon: "Camera", color: "#14B8A6" },
];

const ICON_MAP = { Layers, Code, Palette, Briefcase, GraduationCap, PenTool, Rocket, Coffee, Music, Camera, Tag, Hash };
function getIcon(name) { return ICON_MAP[name] || Tag; }

const STORAGE_KEY = "idea-library-data";
const SUBCATS_KEY = "idea-library-subcategories";

function loadData(key, fb) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fb; } catch { return fb; } }
function saveData(key, d) { try { localStorage.setItem(key, JSON.stringify(d)); } catch {} }
function formatDate(ts) { return new Date(ts).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }); }
function formatTime(s) { const m = Math.floor(s / 60); const sec = Math.floor(s % 60); return `${m}:${sec.toString().padStart(2, "0")}`; }

/* ═══════════════════════════════════════════
   MODAL
   ═══════════════════════════════════════════ */
function Modal({ open, onClose, children, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }} onClick={onClose}>
      <div className={`relative w-full ${wide ? "max-w-3xl" : "max-w-2xl"} max-h-[90vh] overflow-y-auto rounded-2xl`}
        style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 25px 60px rgba(0,0,0,0.3)", animation: "modalIn 0.3s cubic-bezier(0.16,1,0.3,1)" }}
        onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   IMAGE GALLERY
   ═══════════════════════════════════════════ */
function ImageGallery({ images }) {
  const [active, setActive] = useState(0);
  if (!images || images.length === 0) return null;
  return (
    <div>
      <div style={{ position: "relative", background: "#0a0b10" }}>
        <img src={images[active]} alt={`Imagen ${active + 1}`} className="w-full" style={{ maxHeight: 400, objectFit: "contain", display: "block", margin: "0 auto" }} />
        {images.length > 1 && (
          <>
            <button onClick={() => setActive((active - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 p-2 rounded-full" style={{ transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)", color: "#fff", border: "none", cursor: "pointer" }}>
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => setActive((active + 1) % images.length)}
              className="absolute right-3 top-1/2 p-2 rounded-full" style={{ transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)", color: "#fff", border: "none", cursor: "pointer" }}>
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-3 left-1/2" style={{ transform: "translateX(-50%)", background: "rgba(0,0,0,0.55)", borderRadius: 12, padding: "4px 10px", fontSize: "0.72rem", color: "#fff", fontFamily: "var(--font-body)" }}>
              {active + 1} / {images.length}
            </div>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 p-3 overflow-x-auto" style={{ background: "var(--input-bg)", scrollbarWidth: "none" }}>
          {images.map((img, i) => (
            <button key={i} onClick={() => setActive(i)} className="flex-shrink-0 rounded-lg overflow-hidden"
              style={{ width: 56, height: 56, border: active === i ? "2px solid var(--accent)" : "2px solid transparent", cursor: "pointer", opacity: active === i ? 1 : 0.6, transition: "all 0.2s" }}>
              <img src={img} alt="" className="w-full h-full" style={{ objectFit: "cover" }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   MULTI-IMAGE UPLOAD
   ═══════════════════════════════════════════ */
function MultiImageUpload({ images, onChange }) {
  const fileRef = useRef();
  const max = 10;
  const handleUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const rem = max - images.length;
    if (rem <= 0) { alert("Máximo 10 imágenes por idea"); return; }
    files.slice(0, rem).forEach(file => {
      if (!file.type.startsWith("image/")) return;
      if (file.size > 5 * 1024 * 1024) { alert(`"${file.name}" supera 5MB`); return; }
      const reader = new FileReader();
      reader.onload = (ev) => onChange(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
    if (fileRef.current) fileRef.current.value = "";
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "var(--font-body)" }}>Imágenes</label>
        <span style={{ fontSize: "0.73rem", color: images.length >= max ? "#EF4444" : "var(--text-muted)", fontFamily: "var(--font-body)" }}>{images.length}/{max}</span>
      </div>
      <input type="file" accept="image/*" multiple ref={fileRef} onChange={handleUpload} className="hidden" />
      {images.length > 0 && (
        <div className="grid gap-2 mb-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))" }}>
          {images.map((img, i) => (
            <div key={i} className="relative rounded-xl overflow-hidden group" style={{ aspectRatio: "1", border: i === 0 ? "2px solid var(--accent)" : "2px solid var(--border)" }}>
              <img src={img} alt="" className="w-full h-full" style={{ objectFit: "cover" }} />
              {i === 0 && <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full" style={{ background: "var(--accent)", color: "#fff", fontSize: "0.6rem", fontWeight: 700, fontFamily: "var(--font-body)" }}>Portada</span>}
              <button onClick={() => onChange(prev => prev.filter((_, j) => j !== i))}
                className="absolute top-1.5 right-1.5 p-1 rounded-full opacity-0 group-hover:opacity-100"
                style={{ background: "rgba(0,0,0,0.65)", color: "#fff", border: "none", cursor: "pointer", transition: "opacity 0.2s" }}>
                <XCircle size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      {images.length < max && (
        <button onClick={() => fileRef.current?.click()} className="w-full flex flex-col items-center justify-center gap-2 rounded-xl"
          style={{ padding: images.length > 0 ? "16px" : "32px", border: "2px dashed var(--border)", color: "var(--text-muted)", background: "var(--input-bg)", cursor: "pointer", transition: "border-color 0.2s, color 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}>
          <Upload size={images.length > 0 ? 20 : 28} />
          <span style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem" }}>{images.length > 0 ? "Agregar más imágenes" : "Arrastra o haz clic para subir"}</span>
          {images.length === 0 && <span style={{ fontFamily: "var(--font-body)", fontSize: "0.72rem", opacity: 0.5 }}>PNG, JPG, GIF — máx 5MB c/u — hasta 10</span>}
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   VOICE RECORDER + TRANSCRIPTION
   ═══════════════════════════════════════════ */
function VoiceRecorder({ voiceNote, onVoiceNoteChange, description, onDescriptionChange }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [waveform, setWaveform] = useState(Array(20).fill(3));
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (recognitionRef.current) try { recognitionRef.current.stop(); } catch {}
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Audio analyser for waveform visualization
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      // MediaRecorder for saving audio
      const mediaRecorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4' });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType });
        const reader = new FileReader();
        reader.onload = () => {
          onVoiceNoteChange({
            data: reader.result,
            duration: recordingTime,
            mimeType: mediaRecorder.mimeType,
            recordedAt: Date.now()
          });
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);

      // Start speech recognition for transcription
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "es-ES";
        recognitionRef.current = recognition;

        let finalTranscript = description || "";
        setIsTranscribing(true);

        recognition.onresult = (event) => {
          let interim = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += (finalTranscript ? " " : "") + transcript;
              onDescriptionChange(finalTranscript);
            } else {
              interim += transcript;
            }
          }
        };
        recognition.onerror = () => setIsTranscribing(false);
        recognition.onend = () => setIsTranscribing(false);
        recognition.start();
      }

      // Waveform animation
      const updateWaveform = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const bars = [];
        const step = Math.floor(dataArray.length / 20);
        for (let i = 0; i < 20; i++) {
          const val = dataArray[i * step] || 0;
          bars.push(Math.max(3, (val / 255) * 32));
        }
        setWaveform(bars);
        animFrameRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();

    } catch (err) {
      alert("No se pudo acceder al micrófono. Verifica los permisos de tu navegador.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) try { recognitionRef.current.stop(); } catch {}
      setWaveform(Array(20).fill(3));
    }
  };

  const removeVoiceNote = () => {
    onVoiceNoteChange(null);
    setRecordingTime(0);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "var(--font-body)" }}>
          Nota de Voz
        </label>
        {isTranscribing && (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ fontSize: "0.68rem", fontWeight: 600, color: "#10B981", background: "#10B98118", fontFamily: "var(--font-body)" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10B981", animation: "pulse 1.5s infinite" }} />
            Transcribiendo...
          </span>
        )}
      </div>

      {/* Recording state */}
      {isRecording ? (
        <div className="rounded-xl p-4" style={{ background: "var(--input-bg)", border: "2px solid #EF4444" }}>
          <div className="flex items-center gap-3 mb-3">
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#EF4444", animation: "pulse 1s infinite" }} />
            <span style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", color: "#EF4444", fontWeight: 600 }}>Grabando — {formatTime(recordingTime)}</span>
          </div>
          {/* Waveform */}
          <div className="flex items-center justify-center gap-1 mb-3" style={{ height: 36 }}>
            {waveform.map((h, i) => (
              <div key={i} style={{ width: 3, height: h, borderRadius: 2, background: "#EF4444", transition: "height 0.1s", opacity: 0.5 + (h / 64) }} />
            ))}
          </div>
          <button onClick={stopRecording} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl"
            style={{ background: "#EF4444", color: "#fff", fontFamily: "var(--font-body)", fontSize: "0.85rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
            <Square size={14} /> Detener grabación
          </button>
        </div>
      ) : voiceNote ? (
        /* Saved voice note preview */
        <div className="rounded-xl p-4" style={{ background: "var(--input-bg)", border: "2px solid var(--border)" }}>
          <AudioPlayer src={voiceNote.data} duration={voiceNote.duration} />
          <div className="flex gap-2 mt-3">
            <button onClick={startRecording} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg"
              style={{ background: "var(--bg-hover)", color: "var(--text-muted)", fontFamily: "var(--font-body)", fontSize: "0.8rem", fontWeight: 500, border: "none", cursor: "pointer" }}>
              <Mic size={14} /> Regrabar
            </button>
            <button onClick={removeVoiceNote} className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg"
              style={{ background: "rgba(239,68,68,0.1)", color: "#EF4444", fontFamily: "var(--font-body)", fontSize: "0.8rem", fontWeight: 500, border: "none", cursor: "pointer" }}>
              <Trash2 size={14} /> Eliminar
            </button>
          </div>
        </div>
      ) : (
        /* Start recording button */
        <button onClick={startRecording} className="w-full flex items-center justify-center gap-3 py-4 rounded-xl"
          style={{ background: "var(--input-bg)", border: "2px dashed var(--border)", color: "var(--text-muted)", cursor: "pointer", transition: "border-color 0.2s, color 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#EF4444"; e.currentTarget.style.color = "#EF4444"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}>
          <Mic size={22} />
          <div style={{ textAlign: "left" }}>
            <span style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", display: "block" }}>Grabar nota de voz</span>
            <span style={{ fontFamily: "var(--font-body)", fontSize: "0.7rem", opacity: 0.6 }}>Dicta tu idea y se transcribirá automáticamente</span>
          </div>
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   AUDIO PLAYER
   ═══════════════════════════════════════════ */
function AudioPlayer({ src, duration: initDuration }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initDuration || 0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => { if (audio.duration && isFinite(audio.duration)) setDuration(audio.duration); };
    const onEnd = () => { setPlaying(false); setCurrentTime(0); };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);
    return () => { audio.removeEventListener("timeupdate", onTime); audio.removeEventListener("loadedmetadata", onMeta); audio.removeEventListener("ended", onEnd); };
  }, []);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); } else { audioRef.current.play(); }
    setPlaying(!playing);
  };

  const seek = (e) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audioRef.current.currentTime = pct * duration;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-3">
      <audio ref={audioRef} src={src} preload="metadata" />
      <button onClick={toggle} className="flex-shrink-0 flex items-center justify-center rounded-full"
        style={{ width: 36, height: 36, background: "var(--accent)", color: "#fff", border: "none", cursor: "pointer" }}>
        {playing ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
      </button>
      <div className="flex-1">
        <div onClick={seek} className="w-full rounded-full cursor-pointer" style={{ height: 6, background: "var(--border)", position: "relative" }}>
          <div className="rounded-full" style={{ height: "100%", width: `${progress}%`, background: "var(--accent)", transition: "width 0.1s", position: "relative" }}>
            <div style={{ position: "absolute", right: -5, top: -3, width: 12, height: 12, borderRadius: "50%", background: "var(--accent)", border: "2px solid var(--surface)", opacity: playing ? 1 : 0, transition: "opacity 0.2s" }} />
          </div>
        </div>
        <div className="flex justify-between mt-1">
          <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontFamily: "var(--font-body)" }}>{formatTime(currentTime)}</span>
          <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontFamily: "var(--font-body)" }}>{formatTime(duration)}</span>
        </div>
      </div>
      <Volume2 size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
    </div>
  );
}

/* ═══════════════════════════════════════════
   SUBCATEGORY PICKER
   ═══════════════════════════════════════════ */
function SubcategoryPicker({ category, subcategory, setSubcategory, subcategories, onAddSubcategory }) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const inputRef = useRef();
  const catSubs = (subcategories[category] || []);
  const parentCat = BASE_CATEGORIES.find(c => c.id === category);

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    const id = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    if (catSubs.some(s => s.id === id)) { setNewName(""); setAdding(false); return; }
    onAddSubcategory(category, { id, label: name });
    setSubcategory(id);
    setNewName(""); setAdding(false);
  };
  useEffect(() => { if (adding && inputRef.current) inputRef.current.focus(); }, [adding]);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "var(--font-body)" }}>Subcategoría</label>
        {!adding && (
          <button onClick={() => setAdding(true)} className="flex items-center gap-1 px-2 py-1 rounded-lg"
            style={{ fontSize: "0.72rem", fontWeight: 600, color: parentCat?.color || "var(--accent)", background: (parentCat?.color || "var(--accent)") + "15", border: "none", cursor: "pointer", fontFamily: "var(--font-body)" }}>
            <FolderPlus size={12} /> Nueva
          </button>
        )}
      </div>
      {adding && (
        <div className="flex gap-2 mb-3">
          <input ref={inputRef} value={newName} onChange={e => setNewName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") handleAdd(); if (e.key === "Escape") { setAdding(false); setNewName(""); } }}
            placeholder="Nombre de la subcategoría..." className="flex-1 px-3 py-2 rounded-lg outline-none"
            style={{ background: "var(--input-bg)", border: "2px solid var(--accent)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: "0.85rem" }} />
          <button onClick={handleAdd} className="px-3 py-2 rounded-lg" style={{ background: "var(--accent)", color: "#fff", border: "none", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, fontFamily: "var(--font-body)" }}>Agregar</button>
          <button onClick={() => { setAdding(false); setNewName(""); }} className="px-2 py-2 rounded-lg" style={{ background: "var(--bg-hover)", color: "var(--text-muted)", border: "none", cursor: "pointer" }}><X size={16} /></button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setSubcategory(null)} className="px-3 py-1.5 rounded-full"
          style={{ fontFamily: "var(--font-body)", fontSize: "0.78rem", fontWeight: 600, background: !subcategory ? (parentCat?.color || "var(--accent)") + "20" : "var(--input-bg)", color: !subcategory ? (parentCat?.color || "var(--accent)") : "var(--text-muted)", border: `1.5px solid ${!subcategory ? (parentCat?.color || "var(--accent)") + "50" : "var(--border)"}`, cursor: "pointer" }}>
          General
        </button>
        {catSubs.map(sub => {
          const act = subcategory === sub.id;
          return (
            <button key={sub.id} onClick={() => setSubcategory(sub.id)} className="px-3 py-1.5 rounded-full"
              style={{ fontFamily: "var(--font-body)", fontSize: "0.78rem", fontWeight: 600, background: act ? (parentCat?.color || "var(--accent)") + "20" : "var(--input-bg)", color: act ? (parentCat?.color || "var(--accent)") : "var(--text-muted)", border: `1.5px solid ${act ? (parentCat?.color || "var(--accent)") + "50" : "var(--border)"}`, cursor: "pointer" }}>
              <span className="flex items-center gap-1"><Hash size={11} />{sub.label}</span>
            </button>
          );
        })}
        {catSubs.length === 0 && !adding && <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontFamily: "var(--font-body)", fontStyle: "italic", padding: "4px 0" }}>Sin subcategorías — crea la primera</span>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   IDEA FORM
   ═══════════════════════════════════════════ */
function IdeaForm({ onSave, onClose, editIdea, subcategories, onAddSubcategory }) {
  const [title, setTitle] = useState(editIdea?.title || "");
  const [description, setDescription] = useState(editIdea?.description || "");
  const [category, setCategory] = useState(editIdea?.category || "tech");
  const [subcategory, setSubcategory] = useState(editIdea?.subcategory || null);
  const [images, setImages] = useState(editIdea?.images || []);
  const [voiceNote, setVoiceNote] = useState(editIdea?.voiceNote || null);
  const [catOpen, setCatOpen] = useState(false);

  const handleCategoryChange = (catId) => { setCategory(catId); setSubcategory(null); setCatOpen(false); };

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSave({
      id: editIdea?.id || Date.now().toString(36) + Math.random().toString(36).slice(2),
      title: title.trim(), description: description.trim(),
      category, subcategory, images, voiceNote,
      createdAt: editIdea?.createdAt || Date.now(), updatedAt: Date.now(),
    });
  };

  const selectedCat = BASE_CATEGORIES.find(c => c.id === category);
  const SelIcon = selectedCat ? getIcon(selectedCat.icon) : Tag;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, color: "var(--text)" }}>{editIdea ? "Editar Idea" : "Nueva Idea"}</h2>
        <button onClick={onClose} className="p-2 rounded-xl" style={{ color: "var(--text-muted)", background: "var(--bg-hover)", border: "none", cursor: "pointer" }}><X size={20} /></button>
      </div>

      {/* Title */}
      <div className="mb-4">
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "var(--font-body)" }} className="block mb-2">Título</label>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="¿Cuál es tu idea?" className="w-full px-4 py-3 rounded-xl outline-none"
          style={{ background: "var(--input-bg)", border: "2px solid var(--border)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: "1rem", transition: "border-color 0.2s" }}
          onFocus={e => e.target.style.borderColor = "var(--accent)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
      </div>

      {/* Description */}
      <div className="mb-4">
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "var(--font-body)" }} className="block mb-2">Descripción</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe tu idea en detalle o usa la nota de voz para dictarla..." rows={4}
          className="w-full px-4 py-3 rounded-xl outline-none resize-none"
          style={{ background: "var(--input-bg)", border: "2px solid var(--border)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: "0.95rem", lineHeight: 1.7, transition: "border-color 0.2s" }}
          onFocus={e => e.target.style.borderColor = "var(--accent)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
      </div>

      {/* Voice Recorder */}
      <div className="mb-4">
        <VoiceRecorder voiceNote={voiceNote} onVoiceNoteChange={setVoiceNote} description={description} onDescriptionChange={setDescription} />
      </div>

      {/* Category */}
      <div className="mb-4">
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "var(--font-body)" }} className="block mb-2">Categoría</label>
        <div className="relative">
          <button onClick={() => setCatOpen(!catOpen)} className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
            style={{ background: "var(--input-bg)", border: "2px solid var(--border)", color: "var(--text)", cursor: "pointer" }}>
            <span className="flex items-center gap-2" style={{ fontFamily: "var(--font-body)" }}><SelIcon size={18} style={{ color: selectedCat?.color }} />{selectedCat?.label}</span>
            <ChevronDown size={18} style={{ color: "var(--text-muted)", transform: catOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
          </button>
          {catOpen && (
            <div className="absolute left-0 right-0 mt-2 rounded-xl overflow-hidden z-10 max-h-60 overflow-y-auto"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 12px 40px rgba(0,0,0,0.15)" }}>
              {BASE_CATEGORIES.filter(c => c.id !== "all").map(cat => {
                const CI = getIcon(cat.icon);
                return (
                  <button key={cat.id} onClick={() => handleCategoryChange(cat.id)} className="w-full flex items-center gap-3 px-4 py-3 text-left"
                    style={{ fontFamily: "var(--font-body)", color: "var(--text)", fontSize: "0.9rem", background: category === cat.id ? "var(--bg-hover)" : "transparent", border: "none", cursor: "pointer", transition: "background 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                    onMouseLeave={e => e.currentTarget.style.background = category === cat.id ? "var(--bg-hover)" : "transparent"}>
                    <CI size={18} style={{ color: cat.color }} />{cat.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Subcategory */}
      <div className="mb-4">
        <SubcategoryPicker category={category} subcategory={subcategory} setSubcategory={setSubcategory} subcategories={subcategories} onAddSubcategory={onAddSubcategory} />
      </div>

      {/* Images */}
      <div className="mb-6">
        <MultiImageUpload images={images} onChange={setImages} />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button onClick={onClose} className="flex-1 py-3 rounded-xl font-medium"
          style={{ background: "var(--bg-hover)", color: "var(--text-muted)", fontFamily: "var(--font-body)", fontSize: "0.95rem", border: "none", cursor: "pointer" }}>Cancelar</button>
        <button onClick={handleSubmit} disabled={!title.trim()} className="flex-1 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
          style={{ background: title.trim() ? "var(--accent)" : "var(--border)", color: title.trim() ? "#fff" : "var(--text-muted)", fontFamily: "var(--font-body)", fontSize: "0.95rem", border: "none", cursor: title.trim() ? "pointer" : "not-allowed" }}>
          <CheckCircle2 size={18} />{editIdea ? "Guardar Cambios" : "Crear Idea"}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   IDEA DETAIL VIEW
   ═══════════════════════════════════════════ */
function IdeaDetail({ idea, onClose, onEdit, onDelete, subcategories }) {
  const cat = BASE_CATEGORIES.find(c => c.id === idea.category);
  const CatIcon = cat ? getIcon(cat.icon) : Tag;
  const subLabel = idea.subcategory && subcategories[idea.category]?.find(s => s.id === idea.subcategory)?.label;

  return (
    <div>
      {idea.images && idea.images.length > 0 ? <ImageGallery images={idea.images} /> : (
        <div className="flex items-center justify-center" style={{ height: 160, background: "var(--bg-hover)" }}><Lightbulb size={48} style={{ color: "var(--border)" }} /></div>
      )}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {cat && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full" style={{ background: cat.color + "18", color: cat.color, fontSize: "0.78rem", fontWeight: 600, fontFamily: "var(--font-body)" }}><CatIcon size={13} /> {cat.label}</span>}
              {subLabel && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full" style={{ background: "var(--bg-hover)", color: "var(--text-secondary)", fontSize: "0.73rem", fontWeight: 600, fontFamily: "var(--font-body)", border: "1px solid var(--border)" }}><Hash size={11} /> {subLabel}</span>}
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, color: "var(--text)", lineHeight: 1.3 }}>{idea.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl ml-4 flex-shrink-0" style={{ color: "var(--text-muted)", background: "var(--bg-hover)", border: "none", cursor: "pointer" }}><X size={20} /></button>
        </div>

        <div className="flex items-center flex-wrap gap-3 mb-5" style={{ color: "var(--text-muted)", fontSize: "0.78rem", fontFamily: "var(--font-body)" }}>
          <span className="flex items-center gap-1"><Calendar size={13} /> {formatDate(idea.createdAt)}</span>
          {idea.updatedAt !== idea.createdAt && <span className="flex items-center gap-1"><Clock size={13} /> Editado {formatDate(idea.updatedAt)}</span>}
          {idea.images && idea.images.length > 0 && <span className="flex items-center gap-1"><Images size={13} /> {idea.images.length} {idea.images.length === 1 ? "imagen" : "imágenes"}</span>}
          {idea.voiceNote && <span className="flex items-center gap-1"><Mic size={13} /> Nota de voz</span>}
        </div>

        {/* Voice note player in detail */}
        {idea.voiceNote && (
          <div className="mb-5 rounded-xl p-4" style={{ background: "var(--input-bg)", border: "1px solid var(--border)" }}>
            <div className="flex items-center gap-2 mb-3">
              <Mic size={15} style={{ color: "var(--accent)" }} />
              <span style={{ fontFamily: "var(--font-body)", fontSize: "0.8rem", fontWeight: 600, color: "var(--text)" }}>Nota de voz adjunta</span>
            </div>
            <AudioPlayer src={idea.voiceNote.data} duration={idea.voiceNote.duration} />
          </div>
        )}

        {idea.description && (
          <div style={{ color: "var(--text-secondary)", fontFamily: "var(--font-body)", fontSize: "0.95rem", lineHeight: 1.8, whiteSpace: "pre-wrap" }} className="mb-6">
            {idea.description}
          </div>
        )}

        <div className="flex gap-3 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <button onClick={() => onEdit(idea)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl"
            style={{ background: "var(--bg-hover)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: "0.85rem", fontWeight: 500, border: "none", cursor: "pointer" }}>
            <Edit3 size={16} /> Editar
          </button>
          <button onClick={() => { onDelete(idea.id); onClose(); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl"
            style={{ background: "rgba(239,68,68,0.1)", color: "#EF4444", fontFamily: "var(--font-body)", fontSize: "0.85rem", fontWeight: 500, border: "none", cursor: "pointer" }}>
            <Trash2 size={16} /> Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   IDEA CARD
   ═══════════════════════════════════════════ */
function IdeaCard({ idea, onClick, index, subcategories }) {
  const cat = BASE_CATEGORIES.find(c => c.id === idea.category);
  const CatIcon = cat ? getIcon(cat.icon) : Tag;
  const cover = idea.images && idea.images.length > 0 ? idea.images[0] : null;
  const subLabel = idea.subcategory && subcategories[idea.category]?.find(s => s.id === idea.subcategory)?.label;

  return (
    <div onClick={() => onClick(idea)} className="rounded-2xl overflow-hidden cursor-pointer group"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", transition: "transform 0.25s cubic-bezier(0.16,1,0.3,1), box-shadow 0.25s", animation: `fadeSlideUp 0.4s cubic-bezier(0.16,1,0.3,1) ${index * 0.04}s both` }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.12)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
      <div style={{ height: 160, position: "relative", overflow: "hidden" }}>
        {cover ? (
          <>
            <img src={cover} alt={idea.title} className="w-full h-full" style={{ objectFit: "cover", transition: "transform 0.4s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = ""} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 60%)" }} />
            {idea.images.length > 1 && <span className="absolute bottom-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)", color: "#fff", fontSize: "0.68rem", fontWeight: 600, fontFamily: "var(--font-body)" }}><Images size={11} /> {idea.images.length}</span>}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${cat?.color || '#6366F1'}12, ${cat?.color || '#6366F1'}06)` }}>
            <div className="flex flex-col items-center gap-2" style={{ opacity: 0.35 }}>
              <ImageIcon size={36} style={{ color: cat?.color || "var(--text-muted)" }} />
              <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontFamily: "var(--font-body)" }}>Sin imagen</span>
            </div>
          </div>
        )}
        {cat && <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", color: "#fff", fontSize: "0.68rem", fontWeight: 600, fontFamily: "var(--font-body)" }}><CatIcon size={11} /> {cat.label}</span>}
        {/* Voice note indicator on card */}
        {idea.voiceNote && <span className="absolute top-3 right-3 flex items-center justify-center rounded-full" style={{ width: 28, height: 28, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", color: "#fff" }}><Mic size={13} /></span>}
      </div>
      <div className="p-4">
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.02rem", fontWeight: 700, color: "var(--text)", lineHeight: 1.35, marginBottom: 4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{idea.title}</h3>
        {subLabel && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full mb-2" style={{ background: "var(--bg-hover)", color: cat?.color || "var(--text-muted)", fontSize: "0.66rem", fontWeight: 600, fontFamily: "var(--font-body)", border: "1px solid var(--border)" }}><Hash size={9} /> {subLabel}</span>}
        {idea.description && <p style={{ fontFamily: "var(--font-body)", fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", marginTop: 4 }}>{idea.description}</p>}
        <div className="mt-3 flex items-center gap-1.5" style={{ color: "var(--text-muted)", fontSize: "0.7rem", fontFamily: "var(--font-body)" }}><Calendar size={11} /> {formatDate(idea.createdAt)}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   SUBCATEGORY MANAGER MODAL
   ═══════════════════════════════════════════ */
function SubcategoryManager({ subcategories, onUpdate, onClose }) {
  const [activeCat, setActiveCat] = useState("tech");
  const [newName, setNewName] = useState("");
  const catSubs = subcategories[activeCat] || [];
  const parentCat = BASE_CATEGORIES.find(c => c.id === activeCat);

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    const id = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    if (catSubs.some(s => s.id === id)) { setNewName(""); return; }
    onUpdate({ ...subcategories, [activeCat]: [...catSubs, { id, label: name }] });
    setNewName("");
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 700, color: "var(--text)" }}>Gestionar Subcategorías</h2>
        <button onClick={onClose} className="p-2 rounded-xl" style={{ color: "var(--text-muted)", background: "var(--bg-hover)", border: "none", cursor: "pointer" }}><X size={20} /></button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-3 mb-5" style={{ scrollbarWidth: "none" }}>
        {BASE_CATEGORIES.filter(c => c.id !== "all").map(cat => {
          const act = activeCat === cat.id; const CI = getIcon(cat.icon); const cnt = (subcategories[cat.id] || []).length;
          return (
            <button key={cat.id} onClick={() => setActiveCat(cat.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-full whitespace-nowrap"
              style={{ fontFamily: "var(--font-body)", fontSize: "0.78rem", fontWeight: 600, background: act ? cat.color + "20" : "var(--input-bg)", color: act ? cat.color : "var(--text-muted)", border: `1.5px solid ${act ? cat.color + "50" : "var(--border)"}`, cursor: "pointer" }}>
              <CI size={13} /> {cat.label}{cnt > 0 && <span style={{ opacity: 0.7 }}>({cnt})</span>}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2 mb-4">
        <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => { if (e.key === "Enter") handleAdd(); }}
          placeholder={`Nueva subcategoría en ${parentCat?.label}...`} className="flex-1 px-4 py-2.5 rounded-xl outline-none"
          style={{ background: "var(--input-bg)", border: "2px solid var(--border)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: "0.88rem", transition: "border-color 0.2s" }}
          onFocus={e => e.target.style.borderColor = parentCat?.color || "var(--accent)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
        <button onClick={handleAdd} disabled={!newName.trim()} className="px-4 py-2.5 rounded-xl flex items-center gap-2"
          style={{ background: newName.trim() ? (parentCat?.color || "var(--accent)") : "var(--border)", color: newName.trim() ? "#fff" : "var(--text-muted)", fontFamily: "var(--font-body)", fontSize: "0.85rem", fontWeight: 600, border: "none", cursor: newName.trim() ? "pointer" : "not-allowed" }}>
          <Plus size={16} /> Agregar
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {catSubs.length === 0 ? (
          <div className="text-center py-8" style={{ color: "var(--text-muted)", fontFamily: "var(--font-body)", fontSize: "0.88rem" }}>No hay subcategorías en <strong style={{ color: parentCat?.color }}>{parentCat?.label}</strong></div>
        ) : catSubs.map(sub => (
          <div key={sub.id} className="flex items-center justify-between px-4 py-3 rounded-xl" style={{ background: "var(--input-bg)", border: "1px solid var(--border)" }}>
            <span className="flex items-center gap-2" style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", color: "var(--text)" }}><Hash size={14} style={{ color: parentCat?.color }} /> {sub.label}</span>
            <button onClick={() => onUpdate({ ...subcategories, [activeCat]: catSubs.filter(s => s.id !== sub.id) })} className="p-1.5 rounded-lg"
              style={{ color: "var(--text-muted)", background: "transparent", border: "none", cursor: "pointer", transition: "color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color = "#EF4444"} onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}>
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════ */
export default function IdeaLibrary() {
  const [ideas, setIdeas] = useState(() => loadData(STORAGE_KEY, []));
  const [subcategories, setSubcategories] = useState(() => loadData(SUBCATS_KEY, {}));
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeSubcategory, setActiveSubcategory] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editIdea, setEditIdea] = useState(null);
  const [viewIdea, setViewIdea] = useState(null);
  const [subcatManagerOpen, setSubcatManagerOpen] = useState(false);

  useEffect(() => { saveData(STORAGE_KEY, ideas); }, [ideas]);
  useEffect(() => { saveData(SUBCATS_KEY, subcategories); }, [subcategories]);

  const handleSave = (idea) => {
    setIdeas(prev => { const ex = prev.find(i => i.id === idea.id); return ex ? prev.map(i => i.id === idea.id ? idea : i) : [idea, ...prev]; });
    setFormOpen(false); setEditIdea(null);
  };
  const handleDelete = (id) => setIdeas(prev => prev.filter(i => i.id !== id));
  const handleEdit = (idea) => { setViewIdea(null); setEditIdea(idea); setFormOpen(true); };
  const handleAddSubcategory = (catId, sub) => setSubcategories(prev => ({ ...prev, [catId]: [...(prev[catId] || []), sub] }));
  const handleCategoryFilter = (catId) => { setActiveCategory(catId); setActiveSubcategory(null); };

  const filtered = ideas.filter(idea => {
    const mc = activeCategory === "all" || idea.category === activeCategory;
    const ms = !activeSubcategory || idea.subcategory === activeSubcategory;
    const q = search.toLowerCase();
    const mq = !q || idea.title.toLowerCase().includes(q) || idea.description?.toLowerCase().includes(q);
    return mc && ms && mq;
  });

  const counts = ideas.reduce((a, i) => { a[i.category] = (a[i.category] || 0) + 1; return a; }, {});
  const activeSubs = activeCategory !== "all" ? (subcategories[activeCategory] || []) : [];

  return (
    <div style={{
      "--font-display": "'Playfair Display', Georgia, serif",
      "--font-body": "'DM Sans', 'Segoe UI', sans-serif",
      "--bg": "#0F1117", "--surface": "#181A24", "--border": "#262938",
      "--input-bg": "#13151E", "--text": "#E8E9ED", "--text-secondary": "#B4B7C5",
      "--text-muted": "#6B6F82", "--accent": "#6366F1", "--bg-hover": "#1E2030",
      minHeight: "100vh", background: "var(--bg)", color: "var(--text)"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #262938; border-radius: 3px; }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>

      <header className="px-6 pt-8 pb-6" style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", boxShadow: "0 4px 20px rgba(99,102,241,0.3)" }}>
              <Lightbulb size={22} color="#fff" />
            </div>
            <div>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800, letterSpacing: "-0.02em" }}>Biblioteca de Ideas</h1>
              <p style={{ fontFamily: "var(--font-body)", fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>{ideas.length} {ideas.length === 1 ? "idea capturada" : "ideas capturadas"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSubcatManagerOpen(true)} className="flex items-center gap-2 px-4 py-3 rounded-xl"
              style={{ background: "var(--surface)", color: "var(--text-muted)", fontFamily: "var(--font-body)", fontSize: "0.85rem", fontWeight: 500, border: "1px solid var(--border)", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--text)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}>
              <FolderPlus size={16} /> Subcategorías
            </button>
            <button onClick={() => { setEditIdea(null); setFormOpen(true); }} className="flex items-center gap-2 px-5 py-3 rounded-xl"
              style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", fontFamily: "var(--font-body)", fontSize: "0.9rem", fontWeight: 600, border: "none", cursor: "pointer", boxShadow: "0 4px 20px rgba(99,102,241,0.25)", transition: "transform 0.2s, box-shadow 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(99,102,241,0.35)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 4px 20px rgba(99,102,241,0.25)"; }}>
              <Plus size={18} /> Nueva Idea
            </button>
          </div>
        </div>

        <div className="relative mb-5">
          <Search size={18} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar ideas por título o descripción..."
            className="w-full py-3 rounded-xl outline-none"
            style={{ paddingLeft: 44, paddingRight: search ? 40 : 16, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: "0.9rem", transition: "border-color 0.2s" }}
            onFocus={e => e.target.style.borderColor = "var(--accent)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2" style={{ transform: "translateY(-50%)", color: "var(--text-muted)", background: "none", border: "none", cursor: "pointer" }}><X size={16} /></button>}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
          {BASE_CATEGORIES.map(cat => {
            const act = activeCategory === cat.id; const cnt = cat.id === "all" ? ideas.length : (counts[cat.id] || 0); const CI = getIcon(cat.icon);
            return (
              <button key={cat.id} onClick={() => handleCategoryFilter(cat.id)} className="flex items-center gap-1.5 px-4 py-2 rounded-full whitespace-nowrap"
                style={{ fontFamily: "var(--font-body)", fontSize: "0.8rem", fontWeight: 600, background: act ? cat.color + "20" : "var(--surface)", color: act ? cat.color : "var(--text-muted)", border: `1.5px solid ${act ? cat.color + "50" : "var(--border)"}`, cursor: "pointer", transition: "all 0.2s" }}>
                <CI size={14} />{cat.label}
                {cnt > 0 && <span style={{ background: act ? cat.color + "30" : "var(--bg-hover)", padding: "1px 7px", borderRadius: 99, fontSize: "0.7rem" }}>{cnt}</span>}
              </button>
            );
          })}
        </div>

        {activeSubs.length > 0 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            <button onClick={() => setActiveSubcategory(null)} className="flex items-center gap-1 px-3 py-1.5 rounded-full whitespace-nowrap"
              style={{ fontFamily: "var(--font-body)", fontSize: "0.74rem", fontWeight: 600, background: !activeSubcategory ? "var(--bg-hover)" : "transparent", color: !activeSubcategory ? "var(--text)" : "var(--text-muted)", border: `1px solid ${!activeSubcategory ? "var(--border)" : "transparent"}`, cursor: "pointer" }}>Todas</button>
            {activeSubs.map(sub => {
              const act = activeSubcategory === sub.id; const pc = BASE_CATEGORIES.find(c => c.id === activeCategory)?.color || "var(--accent)";
              return (
                <button key={sub.id} onClick={() => setActiveSubcategory(act ? null : sub.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-full whitespace-nowrap"
                  style={{ fontFamily: "var(--font-body)", fontSize: "0.74rem", fontWeight: 600, background: act ? pc + "18" : "transparent", color: act ? pc : "var(--text-muted)", border: `1px solid ${act ? pc + "40" : "var(--border)"}`, cursor: "pointer" }}>
                  <Hash size={10} /> {sub.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main className="px-6 pb-12" style={{ maxWidth: 1200, margin: "0 auto" }}>
        {filtered.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {filtered.map((idea, i) => <IdeaCard key={idea.id} idea={idea} onClick={setViewIdea} index={i} subcategories={subcategories} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20" style={{ animation: "fadeSlideUp 0.5s cubic-bezier(0.16,1,0.3,1)" }}>
            <div style={{ animation: "float 3s ease-in-out infinite", marginBottom: 24 }}>
              <div className="flex items-center justify-center" style={{ width: 80, height: 80, borderRadius: 24, background: "var(--surface)", border: "1px solid var(--border)" }}>
                {search ? <Search size={32} style={{ color: "var(--text-muted)" }} /> : <Sparkles size={32} style={{ color: "var(--accent)" }} />}
              </div>
            </div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>{search ? "Sin resultados" : "Tu biblioteca está vacía"}</h3>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "0.9rem", color: "var(--text-muted)", textAlign: "center", maxWidth: 360, lineHeight: 1.6 }}>
              {search ? `No encontramos ideas que coincidan con "${search}".` : "Captura tu primera idea y comienza a construir tu colección creativa."}
            </p>
            {!search && (
              <button onClick={() => { setEditIdea(null); setFormOpen(true); }} className="mt-6 flex items-center gap-2 px-5 py-3 rounded-xl"
                style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", fontFamily: "var(--font-body)", fontSize: "0.9rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                <Plus size={18} /> Crear Primera Idea
              </button>
            )}
          </div>
        )}
      </main>

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditIdea(null); }}>
        <IdeaForm onSave={handleSave} onClose={() => { setFormOpen(false); setEditIdea(null); }} editIdea={editIdea} subcategories={subcategories} onAddSubcategory={handleAddSubcategory} />
      </Modal>
      <Modal open={!!viewIdea} onClose={() => setViewIdea(null)} wide>
        {viewIdea && <IdeaDetail idea={viewIdea} onClose={() => setViewIdea(null)} onEdit={handleEdit} onDelete={handleDelete} subcategories={subcategories} />}
      </Modal>
      <Modal open={subcatManagerOpen} onClose={() => setSubcatManagerOpen(false)}>
        <SubcategoryManager subcategories={subcategories} onUpdate={(s) => { setSubcategories(s); saveData(SUBCATS_KEY, s); }} onClose={() => setSubcatManagerOpen(false)} />
      </Modal>
    </div>
  );
}
