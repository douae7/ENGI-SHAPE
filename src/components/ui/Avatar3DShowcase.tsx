import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Square,
  SunMedium,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ThemeMode } from '../../types/elevate';
import {
  isSpeechSupported,
  preloadVoices,
  speakText,
  stopSpeaking,
} from '../../services/speechService';

export type AvatarMode = 'welcome' | 'explain' | 'focus';
export type CameraPreset = 'portrait' | 'studio' | 'holo';
export type LightingMood = 'balanced' | 'dramatic' | 'night';
export type BriefingTopic = 'systems' | 'defense' | 'strategy';

interface Avatar3DShowcaseProps {
  theme: ThemeMode;
  activeSchoolLabel?: string;
  activeFiliereLabel?: string;
}

interface LightingRigPreset {
  exposure: number;
  envIntensity: number;
  hemiIntensity: number;
  keyIntensity: number;
  fillIntensity: number;
  rimIntensity: number;
  softboxLeftIntensity: number;
  softboxRightIntensity: number;
  bgHexLight: number;
  bgHexDark: number;
}

const LIGHTING_PRESETS: Record<LightingMood, LightingRigPreset> = {
  balanced: {
    exposure: 0.78,
    envIntensity: 0.34,
    hemiIntensity: 0.28,
    keyIntensity: 0.92,
    fillIntensity: 0.24,
    rimIntensity: 0.66,
    softboxLeftIntensity: 0.8,
    softboxRightIntensity: 0.52,
    bgHexLight: 0x8eaec9,
    bgHexDark: 0x0c1928,
  },
  dramatic: {
    exposure: 0.72,
    envIntensity: 0.22,
    hemiIntensity: 0.16,
    keyIntensity: 1.04,
    fillIntensity: 0.12,
    rimIntensity: 0.96,
    softboxLeftIntensity: 0.6,
    softboxRightIntensity: 0.85,
    bgHexLight: 0x5c7c99,
    bgHexDark: 0x08111c,
  },
  night: {
    exposure: 0.64,
    envIntensity: 0.18,
    hemiIntensity: 0.12,
    keyIntensity: 0.68,
    fillIntensity: 0.14,
    rimIntensity: 0.88,
    softboxLeftIntensity: 0.42,
    softboxRightIntensity: 0.7,
    bgHexLight: 0x263f59,
    bgHexDark: 0x060d17,
  },
};

const TOPIC_META: Record<
  BriefingTopic,
  {
    label: string;
    subtitle: string;
    mode: AvatarMode;
    bars: [number, number, number, number];
    metricLabels: [string, string, string, string];
  }
> = {
  systems: {
    label: 'Systems',
    subtitle: 'ARCHITECTURE & RIGOR',
    mode: 'explain',
    bars: [0.89, 0.78, 0.93, 0.84],
    metricLabels: ['ARCH', 'DATA', 'SEC', 'OPS'],
  },
  defense: {
    label: 'Defense',
    subtitle: 'PFE & ORAL PRECISION',
    mode: 'welcome',
    bars: [0.92, 0.85, 0.81, 0.9],
    metricLabels: ['CLARITY', 'PROOF', 'IMPACT', 'Q&A'],
  },
  strategy: {
    label: 'Strategy',
    subtitle: 'LEADERSHIP & GOVERNANCE',
    mode: 'focus',
    bars: [0.84, 0.91, 0.87, 0.94],
    metricLabels: ['RISK', 'TEAM', 'EXEC', 'SCALE'],
  },
};

// Module-scope scratch math helpers (zero GC inside render loop)
const _cameraTargetPos = new THREE.Vector3();
const _controlsTargetPos = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
    grad.addColorStop(0, 'rgba(5, 12, 22, 0.68)');
    grad.addColorStop(0.55, 'rgba(9, 20, 34, 0.3)');
    grad.addColorStop(1, 'rgba(9, 20, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDialGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;

    ctx.strokeStyle = 'rgba(91, 168, 224, 0.36)';
    ctx.lineWidth = 2;
    [228, 198, 158, 112].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      const major = i % 4 === 0;
      const inner = major ? 200 : 212;
      const outer = 226;
      ctx.strokeStyle = major ? 'rgba(126, 194, 240, 0.78)' : 'rgba(91, 168, 224, 0.3)';
      ctx.lineWidth = major ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWoolFabricBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const shade = ((x + y) % 8 < 4 ? 148 : 112) + (((x * 7 + y * 13) % 15) - 7);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createIrisTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 128;
    const cy = 128;
    const bgGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 126);
    bgGrad.addColorStop(0, '#07101a');
    bgGrad.addColorStop(0.28, '#0b1826');
    bgGrad.addColorStop(0.32, '#276396');
    bgGrad.addColorStop(0.68, '#163f64');
    bgGrad.addColorStop(0.92, '#0c233a');
    bgGrad.addColorStop(1, '#061320');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r1 = 44 + (i % 5) * 4;
      const r2 = 104 + (i % 3) * 5;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(122, 186, 234, 0.24)' : 'rgba(14, 40, 68, 0.36)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }

    ctx.fillStyle = '#050b12';
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function drawBlueprintHoloCanvas(
  canvas: HTMLCanvasElement,
  schoolLabel: string,
  filiereLabel: string,
  topic: BriefingTopic
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const meta = TOPIC_META[topic];
  ctx.clearRect(0, 0, 512, 384);

  const grad = ctx.createLinearGradient(0, 0, 512, 384);
  grad.addColorStop(0, 'rgba(12, 34, 58, 0.92)');
  grad.addColorStop(1, 'rgba(7, 21, 38, 0.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = 'rgba(91, 168, 224, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 492, 364);

  ctx.strokeStyle = 'rgba(91, 168, 224, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 492; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x, 368);
    ctx.stroke();
  }
  for (let y = 32; y < 368; y += 32) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(496, y);
    ctx.stroke();
  }

  const headerSchool = (schoolLabel || 'EngiShape').toUpperCase().slice(0, 26);
  ctx.fillStyle = '#A6D4F5';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${headerSchool} · ${meta.label.toUpperCase()}`, 28, 46);

  const trackLine = (filiereLabel || meta.subtitle).slice(0, 44);
  ctx.fillStyle = 'rgba(166, 212, 245, 0.72)';
  ctx.font = '13px monospace';
  ctx.fillText(trackLine, 28, 70);

  // Waveform curve keyed by topic
  const phaseShift = topic === 'systems' ? 0 : topic === 'defense' ? 1.1 : 2.2;
  ctx.strokeStyle = '#62B5F0';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  for (let x = 28; x <= 480; x += 10) {
    const t = (x - 28) / 452;
    const y = 188 - Math.sin(t * Math.PI * 3.1 + phaseShift) * 38 - t * 28;
    if (x === 28) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Secondary reference trace
  ctx.strokeStyle = 'rgba(130, 198, 245, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 28; x <= 480; x += 12) {
    const t = (x - 28) / 452;
    const y = 205 - Math.cos(t * Math.PI * 2.4 + phaseShift) * 24 - t * 18;
    if (x === 28) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Domain competency bar gauges
  meta.bars.forEach((v, idx) => {
    const bx = 30 + idx * 116;
    ctx.fillStyle = 'rgba(166, 212, 245, 0.75)';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(meta.metricLabels[idx], bx, 284);

    ctx.fillStyle = 'rgba(91, 168, 224, 0.18)';
    ctx.fillRect(bx, 294, 96, 12);
    ctx.fillStyle = '#4B9AD4';
    ctx.fillRect(bx, 294, 96 * v, 12);
  });
}

function createBackdropGradientTexture(isDark: boolean, mood: LightingMood): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    if (isDark) {
      if (mood === 'night') {
        grad.addColorStop(0, '#040911');
        grad.addColorStop(0.5, '#091524');
        grad.addColorStop(1, '#050B14');
      } else if (mood === 'dramatic') {
        grad.addColorStop(0, '#050C15');
        grad.addColorStop(0.5, '#102338');
        grad.addColorStop(1, '#07101B');
      } else {
        grad.addColorStop(0, '#081320');
        grad.addColorStop(0.48, '#13273E');
        grad.addColorStop(1, '#091524');
      }
    } else if (mood === 'night') {
      grad.addColorStop(0, '#1C3147');
      grad.addColorStop(0.5, '#304E6B');
      grad.addColorStop(1, '#1E3349');
    } else if (mood === 'dramatic') {
      grad.addColorStop(0, '#4D6D89');
      grad.addColorStop(0.5, '#6D8EAD');
      grad.addColorStop(1, '#4E6E8A');
    } else {
      // Calm, low-glare daylight steel-blue cyclorama matching Light Mode
      grad.addColorStop(0, '#7A9DBB');
      grad.addColorStop(0.5, '#A9C4DC');
      grad.addColorStop(1, '#7D9EBC');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildGuidanceNote(
  topic: BriefingTopic,
  schoolName: string,
  trackName: string
): string {
  if (topic === 'systems') {
    return `Architecture briefing for ${schoolName}: align ${trackName} theory with reproducible benchmarks and clean system diagrams.`;
  }
  if (topic === 'defense') {
    return `Defense preparation for ${schoolName}: lead your presentation with the constraint trade-off, latency metrics, and live validation.`;
  }
  return `Leadership outlook for ${schoolName}: pair technical execution in ${trackName} with documented risk decisions and team alignment.`;
}

export function Avatar3DShowcase({
  theme,
  activeSchoolLabel,
  activeFiliereLabel,
}: Avatar3DShowcaseProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<AvatarMode>('welcome');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('portrait');
  const [lightingMood, setLightingMood] = useState<LightingMood>('balanced');
  const [briefingTopic, setBriefingTopic] = useState<BriefingTopic>('systems');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voiceNotice, setVoiceNotice] = useState<string>('');
  const [controlsCollapsed, setControlsCollapsed] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const modeRef = useRef<AvatarMode>(mode);
  const presetRef = useRef<CameraPreset>(cameraPreset);
  const themeRef = useRef<ThemeMode>(theme);
  const moodRef = useRef<LightingMood>(lightingMood);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const cameraTransitionActiveRef = useRef<boolean>(false);
  const nodPulseRef = useRef<number>(0);
  const isSpeakingRef = useRef<boolean>(false);
  const speechPulseRef = useRef<number>(0);
  const guidanceNoteRef = useRef<string>('');
  const speakMentorLineRef = useRef<((line: string) => void) | null>(null);

  // Ref hook so prop/topic changes redraw the 3D Holo-Tablet canvas cleanly without recreating WebGL scene
  const holoRedrawRef = useRef<
    ((school: string, filiere: string, topic: BriefingTopic) => void) | null
  >(null);

  const schoolName = activeSchoolLabel || 'ENSIASD Taroudannt';
  const trackName = activeFiliereLabel || 'Engineering & Systems Track';

  const guidanceNote = useMemo(
    () => buildGuidanceNote(briefingTopic, schoolName, trackName),
    [briefingTopic, schoolName, trackName]
  );
  guidanceNoteRef.current = guidanceNote;

  const stopMentorSpeech = () => {
    stopSpeaking();
    isSpeakingRef.current = false;
    speechPulseRef.current = 0;
    setIsSpeaking(false);
  };

  const speakMentorLine = (line: string) => {
    if (!isSpeechSupported()) {
      setVoiceNotice('Speech synthesis is unavailable in this browser.');
      return;
    }
    setVoiceNotice('');
    isSpeakingRef.current = true;
    speechPulseRef.current = 0.85;
    setIsSpeaking(true);

    speakText(line, {
      lang: 'en-US',
      rate: 0.98,
      pitch: 0.96,
      onStart: () => {
        isSpeakingRef.current = true;
        setIsSpeaking(true);
      },
      onBoundary: () => {
        speechPulseRef.current = 1.0;
      },
      onEnd: () => {
        isSpeakingRef.current = false;
        speechPulseRef.current = 0;
        setIsSpeaking(false);
      },
      onError: (reason) => {
        isSpeakingRef.current = false;
        speechPulseRef.current = 0;
        setIsSpeaking(false);
        setVoiceNotice(reason);
      },
    });
  };
  speakMentorLineRef.current = speakMentorLine;

  const applyCameraPreset = (nextPreset: CameraPreset) => {
    presetRef.current = nextPreset;
    setCameraPreset(nextPreset);
    cameraTransitionActiveRef.current = true;
  };

  const handleModeChange = (nextMode: AvatarMode) => {
    modeRef.current = nextMode;
    setMode(nextMode);
    nodPulseRef.current = 1.0;
    if (soundEnabledRef.current) {
      speakMentorLine(guidanceNoteRef.current);
    }
  };

  const handleTopicChange = (nextTopic: BriefingTopic) => {
    setBriefingTopic(nextTopic);
    const syncedMode = TOPIC_META[nextTopic].mode;
    modeRef.current = syncedMode;
    setMode(syncedMode);
    nodPulseRef.current = 1.0;
    if (soundEnabledRef.current) {
      const nextLine = buildGuidanceNote(nextTopic, schoolName, trackName);
      speakMentorLine(nextLine);
    }
  };

  const handleMoodChange = (nextMood: LightingMood) => {
    moodRef.current = nextMood;
    setLightingMood(nextMood);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      if (!next) {
        stopMentorSpeech();
      } else {
        speakMentorLine(guidanceNoteRef.current);
      }
      return next;
    });
  };

  useEffect(() => {
    preloadVoices();
  }, []);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (holoRedrawRef.current) {
      holoRedrawRef.current(schoolName, trackName, briefingTopic);
    }
  }, [schoolName, trackName, briefingTopic]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_PRESETS[moodRef.current].exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const initialMoodCfg = LIGHTING_PRESETS[moodRef.current];
    const initialDark = themeRef.current === 'dark';
    const initialBg = initialDark ? initialMoodCfg.bgHexDark : initialMoodCfg.bgHexLight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = initialMoodCfg.envIntensity;
    pmremGenerator.dispose();

    // Portrait focal length (32° FOV)
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 45);
    camera.position.set(0.18, 1.52, 3.08);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.08, 1.15, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 2.05;
    controls.maxDistance = 4.35;
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minAzimuthAngle = -Math.PI * 0.42;
    controls.maxAzimuthAngle = Math.PI * 0.42;
    controls.update();

    const cancelCameraTransition = () => {
      cameraTransitionActiveRef.current = false;
    };
    controls.addEventListener('start', cancelCameraTransition);

    // Calibrated Low-Glare Studio 3-Point Lighting Rig (no harsh blowout)
    const hemiLight = new THREE.HemisphereLight(
      0x9fc4e6,
      0x0d1b2a,
      initialMoodCfg.hemiIntensity
    );
    hemiLight.position.set(0, 6, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6cc, initialMoodCfg.keyIntensity);
    keyLight.position.set(2.3, 3.4, 3.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x8bbce8, initialMoodCfg.fillIntensity);
    fillLight.position.set(-2.5, 1.9, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x5ba8e0, initialMoodCfg.rimIntensity);
    rimLight.position.set(-2.1, 2.6, -2.5);
    scene.add(rimLight);

    let softboxLeft: THREE.RectAreaLight | null = null;
    let softboxRight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLeft = new THREE.RectAreaLight(
        0xd6ebff,
        initialMoodCfg.softboxLeftIntensity,
        1.7,
        2.1
      );
      softboxLeft.position.set(-2.3, 1.9, 1.9);
      softboxLeft.lookAt(0, 1.25, 0);
      scene.add(softboxLeft);

      softboxRight = new THREE.RectAreaLight(
        0x5ea9e0,
        initialMoodCfg.softboxRightIntensity,
        1.4,
        2.0
      );
      softboxRight.position.set(2.4, 1.6, -1.6);
      softboxRight.lookAt(0, 1.2, 0);
      scene.add(softboxRight);
    }

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();
    const dialTex = createDialGridTexture(maxAniso);
    const woolBumpTex = createWoolFabricBumpTexture(maxAniso);
    const irisTex = createIrisTexture(maxAniso);

    const holoCanvas = document.createElement('canvas');
    holoCanvas.width = 512;
    holoCanvas.height = 384;
    drawBlueprintHoloCanvas(holoCanvas, schoolName, trackName, briefingTopic);
    const holoBlueprintTex = new THREE.CanvasTexture(holoCanvas);
    holoBlueprintTex.colorSpace = THREE.SRGBColorSpace;
    holoBlueprintTex.anisotropy = maxAniso;

    holoRedrawRef.current = (school, filiere, topic) => {
      drawBlueprintHoloCanvas(holoCanvas, school, filiere, topic);
      holoBlueprintTex.needsUpdate = true;
    };

    const backdropTexMap: Record<string, THREE.CanvasTexture> = {
      'light-balanced': createBackdropGradientTexture(false, 'balanced'),
      'light-dramatic': createBackdropGradientTexture(false, 'dramatic'),
      'light-night': createBackdropGradientTexture(false, 'night'),
      'dark-balanced': createBackdropGradientTexture(true, 'balanced'),
      'dark-dramatic': createBackdropGradientTexture(true, 'dramatic'),
      'dark-night': createBackdropGradientTexture(true, 'night'),
    };

    textures.push(
      shadowTex,
      dialTex,
      woolBumpTex,
      irisTex,
      holoBlueprintTex,
      ...Object.values(backdropTexMap)
    );

    const initialTexKey = `${initialDark ? 'dark' : 'light'}-${moodRef.current}`;
    let activeBackdropKey = initialTexKey;

    const backdropMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: backdropTexMap[initialTexKey],
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    const backdropDome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(14, 32, 24)),
      backdropMat
    );
    scene.add(backdropDome);

    // Calibrated Non-Blowout PBR Materials
    const skinMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xc89273,
        roughness: 0.62,
        metalness: 0.0,
        clearcoat: 0.04,
        clearcoatRoughness: 0.78,
      })
    );
    const lipMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9c5d51,
        roughness: 0.56,
        metalness: 0.0,
      })
    );
    const hairMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x131d28,
        roughness: 0.66,
        metalness: 0.04,
        sheen: 0.28,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color(0x3a5878),
        bumpMap: woolBumpTex,
        bumpScale: 0.0025,
      })
    );
    const blazerMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x10243a,
        roughness: 0.86,
        metalness: 0.03,
        sheen: 0.45,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color(0x4a8ec2),
        bumpMap: woolBumpTex,
        bumpScale: 0.0035,
      })
    );
    const shirtMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xcfdbe6,
        roughness: 0.58,
        metalness: 0.0,
      })
    );
    const tieMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1e5a8c,
        roughness: 0.36,
        metalness: 0.1,
        clearcoat: 0.35,
        clearcoatRoughness: 0.35,
        bumpMap: woolBumpTex,
        bumpScale: 0.0015,
      })
    );
    const pocketSquareMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x5ea6db,
        roughness: 0.42,
        sheen: 0.55,
        sheenColor: new THREE.Color(0xcde6f8),
      })
    );
    const titaniumMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xb7c8d9,
        metalness: 0.92,
        roughness: 0.18,
        anisotropy: 0.72,
      })
    );
    const brushedBlueMetalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x2d6d9e,
        metalness: 0.84,
        roughness: 0.24,
        clearcoat: 0.55,
      })
    );
    const lensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd6ecfc,
        roughness: 0.05,
        metalness: 0.0,
        transmission: isSoftwareGl ? 0 : 0.85,
        transparent: true,
        opacity: isSoftwareGl ? 0.2 : 0.94,
        ior: 1.52,
        thickness: 0.05,
        depthWrite: false,
      })
    );
    const eyeWhiteMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd6e0ea,
        roughness: 0.2,
        metalness: 0.0,
        clearcoat: 0.85,
        clearcoatRoughness: 0.06,
      })
    );
    const irisMapMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: irisTex,
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 0.9,
        clearcoatRoughness: 0.05,
      })
    );
    const holoCoreMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x5ba8e0,
        emissive: 0x3587c9,
        emissiveIntensity: 1.15,
        roughness: 0.16,
        metalness: 0.25,
        transparent: true,
        opacity: 0.9,
      })
    );
    const holoScreenMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: holoBlueprintTex,
        emissiveMap: holoBlueprintTex,
        emissive: new THREE.Color(0x5ba8e0),
        emissiveIntensity: 0.52,
        roughness: 0.14,
        metalness: 0.1,
        transparent: true,
        opacity: 0.93,
        side: THREE.DoubleSide,
      })
    );
    const plinthBaseMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0e1f33,
        roughness: 0.36,
        metalness: 0.64,
      })
    );
    const plinthDialMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: dialTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const beamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x5ba8e0,
        transparent: true,
        opacity: 0.09,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );

    // 1. Ground Contact Shadow + Machined Plinth + Architectural Stage Halo
    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(3.6, 3.6)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.72,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.002;
    scene.add(shadowPlane);

    const pedestalGroup = new THREE.Group();
    const plinthPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.94, 0.0),
      new THREE.Vector2(0.97, 0.042),
      new THREE.Vector2(0.86, 0.088),
      new THREE.Vector2(0.76, 0.11),
      new THREE.Vector2(0.0, 0.11),
    ];
    const plinthMesh = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(plinthPoints, 56)),
      plinthBaseMat
    );
    plinthMesh.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(plinthMesh);

    const plinthRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.845, 0.011, 16, 64)),
      titaniumMat
    );
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.092;
    pedestalGroup.add(plinthRing);

    const dialPlane = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.74, 48)),
      plinthDialMat
    );
    dialPlane.rotation.x = -Math.PI / 2;
    dialPlane.position.y = 0.114;
    pedestalGroup.add(dialPlane);

    const studioHalo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.18, 0.014, 16, 80, Math.PI * 1.25)),
      brushedBlueMetalMat
    );
    studioHalo.position.set(0, 1.05, -0.58);
    studioHalo.rotation.z = -Math.PI * 0.125;
    pedestalGroup.add(studioHalo);

    // Subtle secondary precision halo arc
    const studioHaloInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.06, 0.006, 12, 72, Math.PI * 0.88)),
      titaniumMat
    );
    studioHaloInner.position.set(0, 1.05, -0.6);
    studioHaloInner.rotation.z = Math.PI * 0.06;
    pedestalGroup.add(studioHaloInner);

    scene.add(pedestalGroup);

    // 2. Executive 3D Mentor Avatar Rig (flush on plinth y = 0.11)
    const avatarRoot = new THREE.Group();
    avatarRoot.position.set(0, 0.11, 0);
    scene.add(avatarRoot);

    const clickableTargets: THREE.Object3D[] = [];

    const torsoGroup = new THREE.Group();
    avatarRoot.add(torsoGroup);

    const waistProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.3, 0.0),
      new THREE.Vector2(0.32, 0.18),
      new THREE.Vector2(0.35, 0.52),
      new THREE.Vector2(0.39, 0.8),
      new THREE.Vector2(0.37, 0.94),
      new THREE.Vector2(0.15, 1.01),
      new THREE.Vector2(0.0, 1.01),
    ];
    const jacketGeo = trackGeo(new THREE.LatheGeometry(waistProfile, 48));
    jacketGeo.scale(1.12, 1.0, 0.62);
    const jacketMesh = new THREE.Mesh(jacketGeo, blazerMat);
    jacketMesh.castShadow = !isSoftwareGl;
    jacketMesh.receiveShadow = !isSoftwareGl;
    torsoGroup.add(jacketMesh);
    clickableTargets.push(jacketMesh);

    [-1, 1].forEach((side) => {
      const capGeo = trackGeo(new THREE.SphereGeometry(0.135, 24, 20));
      capGeo.scale(1.05, 0.85, 0.95);
      const cap = new THREE.Mesh(capGeo, blazerMat);
      cap.position.set(side * 0.36, 0.87, 0.0);
      cap.castShadow = !isSoftwareGl;
      torsoGroup.add(cap);
    });

    const shirtFrontShape = new THREE.Shape();
    shirtFrontShape.moveTo(0, 0);
    shirtFrontShape.lineTo(0.125, 0.44);
    shirtFrontShape.lineTo(-0.125, 0.44);
    shirtFrontShape.closePath();
    const shirtFront = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(shirtFrontShape, {
          depth: 0.055,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.01,
          bevelSegments: 3,
        })
      ),
      shirtMat
    );
    shirtFront.position.set(0, 0.55, 0.195);
    shirtFront.rotation.x = -0.06;
    torsoGroup.add(shirtFront);

    [-1, 1].forEach((side) => {
      const lapelShape = new THREE.Shape();
      lapelShape.moveTo(0, 0);
      lapelShape.lineTo(side * 0.048, 0.43);
      lapelShape.lineTo(side * 0.15, 0.37);
      lapelShape.lineTo(side * 0.115, 0.27);
      lapelShape.lineTo(side * 0.138, 0.24);
      lapelShape.lineTo(side * 0.036, 0.02);
      lapelShape.closePath();

      const lapelMesh = new THREE.Mesh(
        trackGeo(
          new THREE.ExtrudeGeometry(lapelShape, {
            depth: 0.028,
            bevelEnabled: true,
            bevelThickness: 0.008,
            bevelSize: 0.007,
            bevelSegments: 2,
          })
        ),
        blazerMat
      );
      lapelMesh.position.set(side * 0.026, 0.57, 0.222);
      lapelMesh.rotation.y = side * -0.17;
      lapelMesh.castShadow = !isSoftwareGl;
      torsoGroup.add(lapelMesh);
    });

    const tieKnot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.046, 0.045, 0.032)),
      tieMat
    );
    tieKnot.position.set(0, 0.945, 0.242);
    tieKnot.rotation.z = Math.PI * 0.04;
    torsoGroup.add(tieKnot);

    const tieShape = new THREE.Shape();
    tieShape.moveTo(-0.022, 0.35);
    tieShape.lineTo(0.022, 0.35);
    tieShape.lineTo(0.038, 0.075);
    tieShape.lineTo(0, 0);
    tieShape.lineTo(-0.038, 0.075);
    tieShape.closePath();
    const tieMesh = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(tieShape, {
          depth: 0.018,
          bevelEnabled: true,
          bevelThickness: 0.006,
          bevelSize: 0.005,
          bevelSegments: 2,
        })
      ),
      tieMat
    );
    tieMesh.position.set(0, 0.585, 0.248);
    tieMesh.rotation.x = -0.05;
    torsoGroup.add(tieMesh);

    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-0.045, 0);
    pocketShape.lineTo(0.045, 0);
    pocketShape.lineTo(0.032, 0.036);
    pocketShape.lineTo(0.0, 0.02);
    pocketShape.lineTo(-0.028, 0.042);
    pocketShape.closePath();
    const pocketSquare = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(pocketShape, {
          depth: 0.01,
          bevelEnabled: true,
          bevelThickness: 0.003,
          bevelSize: 0.003,
        })
      ),
      pocketSquareMat
    );
    pocketSquare.position.set(0.195, 0.725, 0.215);
    pocketSquare.rotation.y = 0.22;
    pocketSquare.rotation.z = -0.08;
    torsoGroup.add(pocketSquare);

    const lapelPin = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.02, 0)),
      titaniumMat
    );
    lapelPin.position.set(-0.135, 0.815, 0.252);
    torsoGroup.add(lapelPin);

    [0.44, 0.29].forEach((by) => {
      const btn = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16)),
        titaniumMat
      );
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, by, 0.238);
      torsoGroup.add(btn);
    });

    // Neck & Sculpted Executive Head Rig
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 0.99, 0.015);
    torsoGroup.add(neckPivot);

    const neckMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.084, 0.105, 0.16, 28)),
      skinMat
    );
    neckMesh.position.y = 0.06;
    neckPivot.add(neckMesh);

    const shirtCollar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.108, 0.022, 14, 36)),
      shirtMat
    );
    shirtCollar.rotation.x = Math.PI / 2 + 0.14;
    shirtCollar.position.set(0, 0.025, 0.01);
    neckPivot.add(shirtCollar);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.255, 0.012);
    neckPivot.add(headGroup);

    const craniumGeo = trackGeo(new THREE.SphereGeometry(0.196, 40, 36));
    craniumGeo.scale(0.88, 1.03, 0.94);
    const craniumMesh = new THREE.Mesh(craniumGeo, skinMat);
    craniumMesh.position.y = 0.02;
    craniumMesh.castShadow = !isSoftwareGl;
    headGroup.add(craniumMesh);
    clickableTargets.push(craniumMesh);

    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.045, 0.012);
    headGroup.add(jawPivot);

    const jawGeo = trackGeo(new THREE.SphereGeometry(0.168, 32, 24));
    jawGeo.scale(0.84, 0.85, 0.86);
    const jawMesh = new THREE.Mesh(jawGeo, skinMat);
    jawMesh.position.set(0, -0.01, 0.005);
    jawMesh.castShadow = !isSoftwareGl;
    jawPivot.add(jawMesh);
    clickableTargets.push(jawMesh);

    const mouthCavity = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.028, 16, 12)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x240c0f,
          roughness: 0.92,
          metalness: 0.0,
        })
      )
    );
    mouthCavity.scale.set(1.28, 0.42, 0.35);
    mouthCavity.position.set(0, -0.088, 0.164);
    mouthCavity.visible = false;
    headGroup.add(mouthCavity);

    [-1, 1].forEach((side) => {
      const earGeo = trackGeo(new THREE.SphereGeometry(0.036, 16, 16));
      earGeo.scale(0.42, 1.15, 0.72);
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.position.set(side * 0.174, -0.012, -0.008);
      headGroup.add(ear);
    });

    const noseBridge = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.014, 0.045, 6, 12)),
      skinMat
    );
    noseBridge.position.set(0, -0.005, 0.184);
    noseBridge.rotation.x = -0.22;
    headGroup.add(noseBridge);

    const noseTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.018, 14, 14)), skinMat);
    noseTip.scale.set(1.05, 0.82, 0.95);
    noseTip.position.set(0, -0.032, 0.193);
    headGroup.add(noseTip);

    const upperLipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.042, -0.085, 0.16),
      new THREE.Vector3(-0.016, -0.083, 0.171),
      new THREE.Vector3(0, -0.085, 0.174),
      new THREE.Vector3(0.016, -0.083, 0.171),
      new THREE.Vector3(0.042, -0.085, 0.16),
    ]);
    const upperLipMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(upperLipCurve, 20, 0.0042, 8, false)),
      lipMat
    );
    headGroup.add(upperLipMesh);

    const lowerLipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, -0.043, 0.148),
      new THREE.Vector3(-0.016, -0.049, 0.16),
      new THREE.Vector3(0, -0.051, 0.163),
      new THREE.Vector3(0.016, -0.049, 0.16),
      new THREE.Vector3(0.04, -0.043, 0.148),
    ]);
    const lowerLipMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(lowerLipCurve, 20, 0.0046, 8, false)),
      lipMat
    );
    jawPivot.add(lowerLipMesh);

    const hairCrownGeo = trackGeo(
      new THREE.SphereGeometry(0.205, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.56)
    );
    hairCrownGeo.scale(0.91, 1.02, 0.98);
    const hairCrown = new THREE.Mesh(hairCrownGeo, hairMat);
    hairCrown.position.set(0, 0.036, -0.012);
    hairCrown.rotation.x = -0.25;
    hairCrown.castShadow = !isSoftwareGl;
    headGroup.add(hairCrown);

    const hairWaveGeo = trackGeo(new THREE.CapsuleGeometry(0.068, 0.16, 8, 16));
    const hairWave = new THREE.Mesh(hairWaveGeo, hairMat);
    hairWave.scale.set(1.1, 0.65, 0.95);
    hairWave.position.set(0.025, 0.185, 0.055);
    hairWave.rotation.set(0.32, 0.2, Math.PI / 2 - 0.18);
    hairWave.castShadow = !isSoftwareGl;
    headGroup.add(hairWave);

    const hairBackGeo = trackGeo(new THREE.SphereGeometry(0.194, 24, 20));
    hairBackGeo.scale(0.89, 0.88, 0.82);
    const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
    hairBack.position.set(0, 0.025, -0.044);
    headGroup.add(hairBack);

    [-1, 1].forEach((side) => {
      const sideburn = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.014, 0.055, 6, 10)),
        hairMat
      );
      sideburn.position.set(side * 0.164, 0.015, 0.032);
      headGroup.add(sideburn);
    });

    [-1, 1].forEach((side) => {
      const brow = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.007, 0.052, 6, 10)),
        hairMat
      );
      brow.rotation.z = Math.PI / 2 - side * 0.09;
      brow.position.set(side * 0.064, 0.058, 0.17);
      headGroup.add(brow);
    });

    const eyePivots: THREE.Group[] = [];
    const eyelidMeshes: THREE.Mesh[] = [];
    [-1, 1].forEach((side) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.064, 0.018, 0.16);
      headGroup.add(eyeGroup);

      const eyeball = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.026, 22, 22)),
        eyeWhiteMat
      );
      eyeGroup.add(eyeball);

      const irisDisc = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(0.0145, 24)),
        irisMapMat
      );
      irisDisc.position.z = 0.0245;
      eyeGroup.add(irisDisc);

      eyePivots.push(eyeGroup);

      const lidGeo = trackGeo(
        new THREE.SphereGeometry(0.029, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)
      );
      const lid = new THREE.Mesh(lidGeo, skinMat);
      lid.position.set(side * 0.064, 0.018, 0.16);
      lid.rotation.x = -Math.PI * 0.44;
      headGroup.add(lid);
      eyelidMeshes.push(lid);
    });

    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.018, 0.198);
    headGroup.add(glassesGroup);

    [-1, 1].forEach((side) => {
      const rim = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.039, 0.0038, 12, 36)),
        titaniumMat
      );
      rim.scale.set(1.22, 0.84, 1);
      rim.position.set(side * 0.066, 0, 0);
      glassesGroup.add(rim);

      const lens = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.037, 24)), lensMat);
      lens.scale.set(1.2, 0.82, 1);
      lens.position.set(side * 0.066, 0, 0.001);
      lens.renderOrder = 4;
      glassesGroup.add(lens);

      const temple = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.0032, 0.0032, 0.18, 8)),
        titaniumMat
      );
      temple.rotation.x = Math.PI / 2;
      temple.position.set(side * 0.122, 0.006, -0.09);
      glassesGroup.add(temple);
    });

    const bridge = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0035, 0.0035, 0.038, 8)),
      titaniumMat
    );
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.005, 0);
    glassesGroup.add(bridge);

    // Tailored Arms + Chronograph Watch Accent on Left Wrist
    const buildArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.4, 0.85, 0.0);
      torsoGroup.add(shoulder);

      const upperArm = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.076, 0.27, 8, 18)),
        blazerMat
      );
      upperArm.position.y = -0.165;
      upperArm.castShadow = !isSoftwareGl;
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.33, 0);
      shoulder.add(elbow);

      const forearm = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.064, 0.24, 8, 18)),
        blazerMat
      );
      forearm.position.y = -0.145;
      forearm.castShadow = !isSoftwareGl;
      elbow.add(forearm);

      const cuff = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.056, 0.054, 0.038, 18)),
        shirtMat
      );
      cuff.position.y = -0.282;
      elbow.add(cuff);

      const cufflink = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.012, 0.012, 0.018)),
        titaniumMat
      );
      cufflink.position.set(side * 0.052, -0.282, 0);
      elbow.add(cufflink);

      if (side === -1) {
        const watchStrap = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.057, 0.007, 10, 28)),
          titaniumMat
        );
        watchStrap.rotation.x = Math.PI / 2;
        watchStrap.position.y = -0.296;
        elbow.add(watchStrap);

        const watchBezel = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.01, 20)),
          brushedBlueMetalMat
        );
        watchBezel.rotation.z = Math.PI / 2;
        watchBezel.position.set(-0.057, -0.296, 0.012);
        elbow.add(watchBezel);
      }

      const wrist = new THREE.Group();
      wrist.position.set(0, -0.315, 0.005);
      elbow.add(wrist);

      const palm = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.056, 0.072, 0.028)),
        skinMat
      );
      palm.position.y = -0.032;
      wrist.add(palm);

      const fingers = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.024, 0.048, 6, 12)),
        skinMat
      );
      fingers.scale.set(1.1, 1.0, 0.58);
      fingers.position.set(0, -0.078, 0.005);
      wrist.add(fingers);

      const thumb = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.011, 0.034, 6, 10)),
        skinMat
      );
      thumb.position.set(-side * 0.034, -0.032, 0.015);
      thumb.rotation.z = side * 0.45;
      wrist.add(thumb);

      return { shoulder, elbow, wrist };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);

    // 3. Precision Holographic CAD Tablet + Projection Beam + Gyro Core
    const holoOrbitGroup = new THREE.Group();
    holoOrbitGroup.position.set(0.76, 1.06, 0.34);
    scene.add(holoOrbitGroup);

    const holoCard = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.46, 0.34)),
      holoScreenMat
    );
    holoCard.position.set(0.02, 0.15, 0.08);
    holoCard.rotation.y = -0.38;
    holoOrbitGroup.add(holoCard);
    clickableTargets.push(holoCard);

    // Titanium bezel accent corners framing the holo tablet
    const holoFrame = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.24, 0.004, 10, 48)),
      brushedBlueMetalMat
    );
    holoFrame.scale.set(1.06, 0.8, 1);
    holoFrame.position.copy(holoCard.position);
    holoFrame.rotation.copy(holoCard.rotation);
    holoOrbitGroup.add(holoFrame);

    // Subtle upward projection cone from plinth emitter to holo core
    const emitterCone = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.24, 0.72, 28, 1, true)),
      beamMat
    );
    emitterCone.position.set(0.72, 0.48, 0.34);
    emitterCone.rotation.x = Math.PI;
    scene.add(emitterCone);

    const gyroGroup = new THREE.Group();
    gyroGroup.position.set(-0.04, -0.16, 0.0);
    holoOrbitGroup.add(gyroGroup);

    const coreIco = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(0.092, 0)),
      holoCoreMat
    );
    gyroGroup.add(coreIco);
    clickableTargets.push(coreIco);

    const gyroOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.162, 0.0085, 12, 48)),
      titaniumMat
    );
    gyroOuter.rotation.x = Math.PI * 0.35;
    gyroGroup.add(gyroOuter);

    const gyroInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.132, 0.0065, 12, 48)),
      brushedBlueMetalMat
    );
    gyroInner.rotation.y = Math.PI * 0.4;
    gyroGroup.add(gyroInner);

    // Subtle ambient orbital nodes (zero GC)
    const particleCount = 20;
    const particleMesh = new THREE.InstancedMesh(
      trackGeo(new THREE.OctahedronGeometry(0.011, 0)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5ba8e0,
          emissive: 0x2f74ab,
          emissiveIntensity: 0.55,
        })
      ),
      particleCount
    );
    const dummy = new THREE.Object3D();
    const particleRadii: number[] = [];
    const particleHeights: number[] = [];
    const particleSpeeds: number[] = [];
    for (let i = 0; i < particleCount; i++) {
      const r = 0.88 + (i % 5) * 0.15;
      const y = 0.24 + ((i * 0.19) % 1.48);
      const speed = 0.1 + (i % 4) * 0.045;
      particleRadii.push(r);
      particleHeights.push(y);
      particleSpeeds.push(speed);
      dummy.position.set(Math.cos(i) * r, y, Math.sin(i) * r);
      dummy.scale.setScalar(0.68 + (i % 3) * 0.18);
      dummy.updateMatrix();
      particleMesh.setMatrixAt(i, dummy.matrix);
    }
    particleMesh.instanceMatrix.needsUpdate = true;
    particleMesh.computeBoundingSphere();
    scene.add(particleMesh);

    // Restrained GPU Post-Processing (high threshold prevents skin/shirt glare)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.14, 0.3, 1.12);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
      renderer.compile(scene, camera);
    }

    let targetGazeX = 0;
    let targetGazeY = 0;
    let currentGazeX = 0;
    let currentGazeY = 0;
    let lastHoverCheck = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      targetGazeX = THREE.MathUtils.clamp(nx, -1, 1);
      targetGazeY = THREE.MathUtils.clamp(ny, -1, 1);

      const now = performance.now();
      if (now - lastHoverCheck > 60) {
        lastHoverCheck = now;
        _pointerNdc.set(nx, ny);
        _raycaster.setFromCamera(_pointerNdc, camera);
        const hits = _raycaster.intersectObjects(clickableTargets, false);
        renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      }
    };

    const handlePointerLeave = () => {
      targetGazeX = 0;
      targetGazeY = 0;
      renderer.domElement.style.cursor = 'grab';
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(clickableTargets, false);
      if (hits.length > 0) {
        nodPulseRef.current = 1.0;
        const nextOrder: Record<AvatarMode, AvatarMode> = {
          welcome: 'explain',
          explain: 'focus',
          focus: 'welcome',
        };
        const next = nextOrder[modeRef.current];
        modeRef.current = next;
        setMode(next);
        if (soundEnabledRef.current && speakMentorLineRef.current) {
          speakMentorLineRef.current(guidanceNoteRef.current);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleCanvasClick);

    let lastW = width;
    let lastH = height;
    let resizeRafId = 0;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      const nextW = Math.max(Math.round(entry ? entry.contentRect.width : container.clientWidth), 200);
      const nextH = Math.max(Math.round(entry ? entry.contentRect.height : container.clientHeight), 200);
      if (nextW === lastW && nextH === lastH) return;
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        if (disposed) return;
        lastW = nextW;
        lastH = nextH;
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH, false);
        if (composer) composer.setSize(nextW, nextH);
        if (bloomPass) bloomPass.resolution.set(nextW, nextH);
      });
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let nextBlinkAt = 2.1;
    let blinkProgress = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smoothly update studio lighting mood & theme cyclorama
      const isDark = themeRef.current === 'dark';
      const moodCfg = LIGHTING_PRESETS[moodRef.current];
      const nextKey = `${isDark ? 'dark' : 'light'}-${moodRef.current}`;
      const targetBgHex = isDark ? moodCfg.bgHexDark : moodCfg.bgHexLight;

      const bgColor = scene.background as THREE.Color;
      if (bgColor.getHex() !== targetBgHex || activeBackdropKey !== nextKey) {
        bgColor.setHex(targetBgHex);
        if (scene.fog) scene.fog.color.setHex(targetBgHex);
        backdropMat.map = backdropTexMap[nextKey];
        backdropMat.needsUpdate = true;
        activeBackdropKey = nextKey;
      }

      renderer.toneMappingExposure = THREE.MathUtils.damp(
        renderer.toneMappingExposure,
        moodCfg.exposure,
        6,
        delta
      );
      scene.environmentIntensity = THREE.MathUtils.damp(
        scene.environmentIntensity,
        moodCfg.envIntensity,
        6,
        delta
      );
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, moodCfg.hemiIntensity, 6, delta);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, moodCfg.keyIntensity, 6, delta);
      fillLight.intensity = THREE.MathUtils.damp(fillLight.intensity, moodCfg.fillIntensity, 6, delta);
      rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, moodCfg.rimIntensity, 6, delta);
      if (softboxLeft) {
        softboxLeft.intensity = THREE.MathUtils.damp(
          softboxLeft.intensity,
          moodCfg.softboxLeftIntensity,
          6,
          delta
        );
      }
      if (softboxRight) {
        softboxRight.intensity = THREE.MathUtils.damp(
          softboxRight.intensity,
          moodCfg.softboxRightIntensity,
          6,
          delta
        );
      }

      if (cameraTransitionActiveRef.current) {
        if (presetRef.current === 'portrait') {
          _cameraTargetPos.set(0.18, 1.52, 3.08);
          _controlsTargetPos.set(0.08, 1.15, 0);
        } else if (presetRef.current === 'studio') {
          _cameraTargetPos.set(-1.24, 1.56, 2.72);
          _controlsTargetPos.set(0.08, 1.14, 0);
        } else {
          _cameraTargetPos.set(1.18, 1.44, 2.38);
          _controlsTargetPos.set(0.36, 1.12, 0.18);
        }
        camera.position.lerp(_cameraTargetPos, 1 - Math.exp(-5.5 * delta));
        controls.target.lerp(_controlsTargetPos, 1 - Math.exp(-6.5 * delta));
        if (
          camera.position.distanceTo(_cameraTargetPos) < 0.015 &&
          controls.target.distanceTo(_controlsTargetPos) < 0.015
        ) {
          cameraTransitionActiveRef.current = false;
        }
      }

      controls.update();

      torsoGroup.position.y = Math.sin(elapsed * 1.7) * 0.008;
      torsoGroup.rotation.y = THREE.MathUtils.damp(
        torsoGroup.rotation.y,
        modeRef.current === 'explain' ? 0.14 : modeRef.current === 'focus' ? -0.06 : 0.04,
        4.5,
        delta
      );

      currentGazeX = THREE.MathUtils.damp(currentGazeX, targetGazeX, 6.2, delta);
      currentGazeY = THREE.MathUtils.damp(currentGazeY, targetGazeY, 6.2, delta);
      nodPulseRef.current = Math.max(0, nodPulseRef.current - delta * 2.2);
      speechPulseRef.current = Math.max(0, speechPulseRef.current - delta * 3.8);
      const nodOffset = Math.sin(nodPulseRef.current * Math.PI * 2) * 0.08;
      const speakingNow = isSpeakingRef.current;
      const speakHeadTilt = speakingNow ? Math.sin(elapsed * 4.4) * 0.032 : 0;

      neckPivot.rotation.y =
        currentGazeX * 0.25 + Math.sin(elapsed * 0.6) * 0.025 + speakHeadTilt * 0.8;
      neckPivot.rotation.x =
        -currentGazeY * 0.13 + nodOffset + (speakingNow ? Math.sin(elapsed * 6.2) * 0.026 : 0);

      // Synchronized 3D jaw & oral articulation during speech playback
      const targetJawOpen = speakingNow
        ? THREE.MathUtils.clamp(
            0.34 +
              Math.sin(elapsed * 13.5) * 0.26 +
              Math.cos(elapsed * 21.0) * 0.18 +
              speechPulseRef.current * 0.38,
            0.08,
            1.0
          )
        : 0;
      jawPivot.rotation.x = THREE.MathUtils.damp(
        jawPivot.rotation.x,
        targetJawOpen * 0.21,
        16,
        delta
      );
      upperLipMesh.position.y = THREE.MathUtils.damp(
        upperLipMesh.position.y,
        speakingNow ? 0.0028 * targetJawOpen : 0,
        14,
        delta
      );
      if (jawPivot.rotation.x > 0.014) {
        mouthCavity.visible = true;
        mouthCavity.scale.y = 0.28 + jawPivot.rotation.x * 4.4;
      } else {
        mouthCavity.visible = false;
      }

      eyePivots.forEach((ep) => {
        ep.rotation.y = currentGazeX * 0.2;
        ep.rotation.x = -currentGazeY * 0.15;
      });

      if (elapsed >= nextBlinkAt && blinkProgress === 0) {
        blinkProgress = 0.001;
        nextBlinkAt = elapsed + 3.0 + (elapsed % 2.1);
      }
      if (blinkProgress > 0) {
        blinkProgress += delta * 6.8;
        const lidClose = Math.sin(Math.min(blinkProgress, 1) * Math.PI);
        eyelidMeshes.forEach((lid) => {
          lid.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.44, 0.09, lidClose);
        });
        if (blinkProgress >= 1) blinkProgress = 0;
      }

      let rShZ = -0.14;
      let rShX = -0.18;
      let rElX = -0.62;
      let rWrZ = 0;
      let lShZ = 0.12;
      let lShX = -0.12;
      let lElX = -0.4;

      if (modeRef.current === 'welcome') {
        rShZ = -0.4 + Math.sin(elapsed * 2.3) * 0.07;
        rShX = -0.38;
        rElX = -1.02 + Math.sin(elapsed * 3.4) * 0.15;
        rWrZ = Math.sin(elapsed * 3.4) * 0.16;
        lShZ = 0.14;
        lShX = -0.16;
        lElX = -0.45;
      } else if (modeRef.current === 'explain') {
        rShZ = -0.26;
        rShX = -0.54 + Math.sin(elapsed * 2.0) * 0.06;
        rElX = -0.78;
        rWrZ = -0.22;
        lShZ = 0.2;
        lShX = -0.28;
        lElX = -0.72 + Math.cos(elapsed * 1.8) * 0.06;
      } else {
        rShZ = -0.12;
        rShX = -0.32;
        rElX = -0.95;
        rWrZ = 0.08;
        lShZ = 0.12;
        lShX = -0.32;
        lElX = -0.95;
      }

      if (speakingNow) {
        rShX -= 0.08 + Math.sin(elapsed * 4.5) * 0.05;
        rElX -= 0.1 + Math.cos(elapsed * 5.2) * 0.08;
        rWrZ += Math.sin(elapsed * 5.2) * 0.12;
        lElX -= 0.06 + Math.sin(elapsed * 3.8) * 0.05;
      }

      rightArm.shoulder.rotation.z = THREE.MathUtils.damp(rightArm.shoulder.rotation.z, rShZ, 5.5, delta);
      rightArm.shoulder.rotation.x = THREE.MathUtils.damp(rightArm.shoulder.rotation.x, rShX, 5.5, delta);
      rightArm.elbow.rotation.x = THREE.MathUtils.damp(rightArm.elbow.rotation.x, rElX, 5.5, delta);
      rightArm.wrist.rotation.z = THREE.MathUtils.damp(rightArm.wrist.rotation.z, rWrZ, 5.5, delta);

      leftArm.shoulder.rotation.z = THREE.MathUtils.damp(leftArm.shoulder.rotation.z, lShZ, 5.5, delta);
      leftArm.shoulder.rotation.x = THREE.MathUtils.damp(leftArm.shoulder.rotation.x, lShX, 5.5, delta);
      leftArm.elbow.rotation.x = THREE.MathUtils.damp(leftArm.elbow.rotation.x, lElX, 5.5, delta);

      holoOrbitGroup.position.y = 1.06 + Math.sin(elapsed * 1.9) * 0.04;
      holoCard.rotation.y = -0.38 + Math.sin(elapsed * 1.1) * 0.05;
      holoFrame.position.copy(holoCard.position);
      holoFrame.rotation.copy(holoCard.rotation);
      holoCoreMat.emissiveIntensity = THREE.MathUtils.damp(
        holoCoreMat.emissiveIntensity,
        speakingNow ? 1.55 + speechPulseRef.current * 0.45 : 1.15,
        8,
        delta
      );
      const coreSpeed = speakingNow ? 1.55 : 0.85;
      coreIco.rotation.y += delta * coreSpeed;
      coreIco.rotation.x += delta * (coreSpeed * 0.55);
      gyroOuter.rotation.z += delta * 0.7;
      gyroInner.rotation.x -= delta * 0.9;

      for (let i = 0; i < particleCount; i++) {
        const angle = elapsed * particleSpeeds[i] + i * 0.9;
        const r = particleRadii[i];
        dummy.position.set(
          Math.cos(angle) * r,
          particleHeights[i] + Math.sin(elapsed * 1.35 + i) * 0.045,
          Math.sin(angle) * r
        );
        dummy.rotation.y = elapsed + i;
        dummy.scale.setScalar(0.72 + (i % 3) * 0.16);
        dummy.updateMatrix();
        particleMesh.setMatrixAt(i, dummy.matrix);
      }
      particleMesh.instanceMatrix.needsUpdate = true;

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      stopSpeaking();
      isSpeakingRef.current = false;
      speechPulseRef.current = 0;
      speakMentorLineRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      holoRedrawRef.current = null;
      controls.removeEventListener('start', cancelCameraTransition);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      if (composer) composer.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const isDarkUi = theme === 'dark';

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border shadow-lg transition-colors ${
        isDarkUi
          ? 'border-[#2A4562] bg-[#192D42]'
          : 'border-[#B6D0E4] bg-[#C8DDF0]'
      }`}
    >
      {/* Minimal Top-Left Unboxed Identity Bar (Zero Center Occlusion) */}
      <div className="pointer-events-none absolute top-3.5 left-4 right-4 z-10 flex items-center justify-between gap-3">
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs shadow-xs min-w-0 ${
            isDarkUi
              ? 'bg-[#0B1928]/90 border-white/12 text-white/95'
              : 'bg-white/94 border-[#B9D3E8] text-[#17324D]'
          }`}
        >
          <span className="font-semibold whitespace-nowrap shrink-0">EngiShape Mentor</span>
          <span aria-hidden="true" className={isDarkUi ? 'text-white/40' : 'text-[#71869A]'}>
            ·
          </span>
          <span className={`truncate ${isDarkUi ? 'text-[#9ACDF2]' : 'text-[#285F91] font-medium'}`}>
            {schoolName}
          </span>
        </div>

        {/* Top-Right Compact Utility Affordances */}
        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleSound}
            title={soundEnabled ? 'Mute mentor voice' : 'Enable mentor voice'}
            aria-label={soundEnabled ? 'Mute mentor voice' : 'Enable mentor voice'}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
              isSpeaking
                ? 'bg-[#367FB8] border-[#62B5F0] text-white'
                : isDarkUi
                ? 'bg-[#0B1928]/90 hover:bg-[#132940] border-white/12 text-white/85 hover:text-white'
                : 'bg-white/94 hover:bg-[#F1F6FC] border-[#B9D3E8] text-[#17324D]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => applyCameraPreset('portrait')}
            title="Reset camera angle"
            aria-label="Reset camera angle"
            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
              isDarkUi
                ? 'bg-[#0B1928]/90 hover:bg-[#132940] border-white/12 text-white/85 hover:text-white'
                : 'bg-white/94 hover:bg-[#F1F6FC] border-[#B9D3E8] text-[#17324D]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Isolated WebGL Mount Container */}
      <div
        ref={mountRef}
        aria-label="Interactive 3D Engineering Mentor Avatar"
        className="w-full aspect-[4/3] min-h-[380px] sm:min-h-[445px]"
      />

      {contextLost && (
        <div
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center ${
            isDarkUi ? 'bg-[#0D1B2A]/95 text-white' : 'bg-[#E6F1FA]/95 text-[#17324D]'
          }`}
        >
          <p className="font-display text-sm font-bold">3D Studio Paused</p>
          <p className={`mt-1 text-xs max-w-xs ${isDarkUi ? 'text-white/75' : 'text-[#243B53]'}`}>
            Graphics context was suspended by the browser. Reload the page or restore WebGL to resume the interactive mentor.
          </p>
        </div>
      )}

      {/* Unified Collapsible Bottom Studio Dock (Zero backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(95%,560px)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsCollapsed((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg border border-b-0 text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
            isDarkUi
              ? 'bg-[#0B1928]/92 border-white/15 text-[#9ACDF2] hover:text-white'
              : 'bg-white/95 border-[#B9D3E8] text-[#285F91] hover:text-[#17324D]'
          }`}
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp className="w-3 h-3" />
              <span>Open Studio Dock</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              <span>Hide Studio Dock</span>
            </>
          )}
        </button>

        {!controlsCollapsed && (
          <div
            className={`w-full p-3 rounded-xl border shadow-lg space-y-2.5 ${
              isDarkUi
                ? 'bg-[#0B1928]/92 border-white/14 text-white'
                : 'bg-white/95 border-[#B9D3E8] text-[#17324D]'
            }`}
          >
            {/* Row 1: Interactive Topic Switcher + Speak Action + Coaching Line */}
            <div
              className={`space-y-1.5 pb-2 border-b ${
                isDarkUi ? 'border-white/10' : 'border-[#D2E2EF]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className={`flex items-center gap-1 p-0.5 rounded-lg shrink-0 ${
                    isDarkUi ? 'bg-white/6' : 'bg-[#E6F1FA]'
                  }`}
                >
                  {(['systems', 'defense', 'strategy'] as BriefingTopic[]).map((topicId) => (
                    <button
                      key={topicId}
                      type="button"
                      onClick={() => handleTopicChange(topicId)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        briefingTopic === topicId
                          ? 'bg-[#367FB8] text-white'
                          : isDarkUi
                          ? 'text-[#CBDCEE] hover:text-white'
                          : 'text-[#243B53] hover:text-[#17324D]'
                      }`}
                    >
                      {TOPIC_META[topicId].label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking) {
                      stopMentorSpeech();
                    } else {
                      soundEnabledRef.current = true;
                      setSoundEnabled(true);
                      speakMentorLine(guidanceNote);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isSpeaking
                      ? 'bg-rose-500/90 hover:bg-rose-500 text-white'
                      : 'bg-[#367FB8] hover:bg-[#285F91] text-white'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Speak Briefing</span>
                    </>
                  )}
                </button>
              </div>

              <p
                className={`text-[11px] leading-snug line-clamp-2 ${
                  isDarkUi ? 'text-[#CBDCEE]' : 'text-[#243B53]'
                }`}
              >
                {guidanceNote}
              </p>

              {voiceNotice && (
                <p
                  className={`text-[10px] leading-snug ${
                    isDarkUi ? 'text-amber-300' : 'text-amber-700'
                  }`}
                >
                  {voiceNotice}
                </p>
              )}
            </div>

            {/* Row 2: Posture · Camera · Lighting Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'welcome', label: 'Briefing' },
                    { id: 'explain', label: 'Explain' },
                    { id: 'focus', label: 'Focus' },
                  ] as { id: AvatarMode; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleModeChange(item.id)}
                    className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      mode === item.id
                        ? isDarkUi
                          ? 'bg-white text-[#0D1B2A]'
                          : 'bg-[#17324D] text-white'
                        : isDarkUi
                        ? 'bg-white/8 text-[#CBDCEE] hover:bg-white/14 hover:text-white'
                        : 'bg-[#E6F1FA] text-[#243B53] hover:bg-[#D2E2EF]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'portrait', label: 'Portrait' },
                    { id: 'studio', label: 'Studio' },
                    { id: 'holo', label: 'Holo' },
                  ] as { id: CameraPreset; label: string }[]
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyCameraPreset(preset.id)}
                    className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      cameraPreset === preset.id
                        ? 'bg-[#367FB8] text-white'
                        : isDarkUi
                        ? 'bg-white/8 text-[#CBDCEE] hover:bg-white/14 hover:text-white'
                        : 'bg-[#E6F1FA] text-[#243B53] hover:bg-[#D2E2EF]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1" title="Studio Lighting Intensity">
                <SunMedium
                  className={`w-3 h-3 mr-0.5 shrink-0 ${
                    isDarkUi ? 'text-[#9ACDF2]' : 'text-[#367FB8]'
                  }`}
                />
                {(
                  [
                    { id: 'balanced', label: 'Soft' },
                    { id: 'dramatic', label: 'Dim' },
                    { id: 'night', label: 'Night' },
                  ] as { id: LightingMood; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleMoodChange(m.id)}
                    className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lightingMood === m.id
                        ? 'bg-[#285F91] text-white border border-[#5BA8E0]/50'
                        : isDarkUi
                        ? 'bg-white/8 text-[#98B0C7] hover:bg-white/14 hover:text-white'
                        : 'bg-[#E6F1FA] text-[#526B84] hover:bg-[#D2E2EF]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
