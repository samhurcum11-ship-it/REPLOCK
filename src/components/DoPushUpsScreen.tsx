import { useCallback, useEffect, useRef, useState } from 'react';
import { FilesetResolver, PoseLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision';
import { ArrowLeft, Camera, Volume2 } from 'lucide-react';
import { GUIDE_IMAGES, type Level } from '../data/appData';
import { playRepBeep, unlockAudio } from '../utils/audio';

interface DoPushUpsScreenProps {
  level: Level;
  onDone: (minutesEarned: number) => void;
  onBack: () => void;
}

const MEDIAPIPE_WASM_PATH = `${import.meta.env.BASE_URL}mediapipe/wasm`;
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

// MediaPipe Pose landmark indices
const LM = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
};

function angleDeg(a: NormalizedLandmark, b: NormalizedLandmark, c: NormalizedLandmark): number {
  const abX = a.x - b.x;
  const abY = a.y - b.y;
  const cbX = c.x - b.x;
  const cbY = c.y - b.y;
  const dot = abX * cbX + abY * cbY;
  const mag = Math.hypot(abX, abY) * Math.hypot(cbX, cbY);
  if (mag === 0) return 180;
  const cos = Math.max(-1, Math.min(1, dot / mag));
  return Math.abs((Math.acos(cos) * 180) / Math.PI);
}

function sideVisibility(landmarks: NormalizedLandmark[], indices: number[]): number {
  return indices.reduce((sum, idx) => sum + (landmarks[idx]?.visibility ?? 0), 0);
}

export function DoPushUpsScreen({ level, onDone, onBack }: DoPushUpsScreenProps) {
  const [started, setStarted] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reps, setReps] = useState(0);
  const [repFlash, setRepFlash] = useState(false);
  const [tip, setTip] = useState('Put your phone on the floor, side on.');
  const [bodyStraight, setBodyStraight] = useState(true);
  const [elbowAngle, setElbowAngle] = useState<number | null>(null);
  const [guidePose, setGuidePose] = useState<'top' | 'bottom'>('bottom');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const reachedBottomRef = useRef<boolean>(false);
  const repsRef = useRef<number>(0);

  const minutesEarned = reps * level.minutesPerRep;

  const stopEverything = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (landmarkerRef.current) {
      try {
        landmarkerRef.current.close();
      } catch {
        // Ignore close errors
      }
      landmarkerRef.current = null;
    }
    setStarted(false);
    setLoadingModel(false);
  }, []);

  useEffect(() => {
    return () => {
      stopEverything();
    };
  }, [stopEverything]);

  const drawSkeleton = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    points: NormalizedLandmark[],
    straight: boolean
  ) => {
    ctx.clearRect(0, 0, width, height);
    const [shoulder, elbow, wrist, hip, ankle] = points;
    // Mirror X to match front camera preview
    const toPt = (lm: NormalizedLandmark) => ({ x: (1 - lm.x) * width, y: lm.y * height });
    const s = toPt(shoulder);
    const e = toPt(elbow);
    const w = toPt(wrist);
    const h = toPt(hip);
    const a = toPt(ankle);

    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Body line: shoulder -> hip -> ankle
    ctx.strokeStyle = straight ? '#10B981' : '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(h.x, h.y);
    ctx.lineTo(a.x, a.y);
    ctx.stroke();

    // Arm line: shoulder -> elbow -> wrist
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(e.x, e.y);
    ctx.lineTo(w.x, w.y);
    ctx.stroke();

    // Joints
    [s, e, w, h, a].forEach((pt) => {
      ctx.fillStyle = straight ? '#10B981' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const detectLoop = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;

    if (!video || !landmarker || !streamRef.current) return;

    if (video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;
      const result = landmarker.detectForVideo(video, performance.now());
      const ctx = canvas?.getContext('2d') ?? null;

      if (canvas && (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
      }

      const landmarks = result.landmarks?.[0];
      if (!landmarks) {
        ctx?.clearRect(0, 0, canvas?.width ?? 0, canvas?.height ?? 0);
        setBodyStraight(false);
        setElbowAngle(null);
        setTip('Step back so your whole body shows.');
      } else {
        const leftIdx = [LM.LEFT_SHOULDER, LM.LEFT_ELBOW, LM.LEFT_WRIST, LM.LEFT_HIP, LM.LEFT_ANKLE];
        const rightIdx = [LM.RIGHT_SHOULDER, LM.RIGHT_ELBOW, LM.RIGHT_WRIST, LM.RIGHT_HIP, LM.RIGHT_ANKLE];
        const useLeft = sideVisibility(landmarks, leftIdx) >= sideVisibility(landmarks, rightIdx);
        const chosen = (useLeft ? leftIdx : rightIdx).map((i) => landmarks[i]);
        const allVisible = chosen.every((lm) => lm && (lm.visibility ?? 1) >= 0.45);

        if (!allVisible) {
          ctx?.clearRect(0, 0, canvas?.width ?? 0, canvas?.height ?? 0);
          reachedBottomRef.current = false;
          setBodyStraight(false);
          setElbowAngle(null);
          setTip('Step back so your whole body shows.');
        } else {
          const [shoulder, elbow, wrist, hip, ankle] = chosen;
          const elbowDeg = Math.round(angleDeg(shoulder, elbow, wrist));
          const bodyDeg = angleDeg(shoulder, hip, ankle);
          const straight = bodyDeg >= 148;

          if (ctx && canvas) {
            drawSkeleton(ctx, canvas.width, canvas.height, chosen, straight);
          }

          setElbowAngle(elbowDeg);
          setBodyStraight(straight);

          if (!straight) {
            reachedBottomRef.current = false;
            setTip('Keep your body straight.');
          } else if (elbowDeg <= 105) {
            reachedBottomRef.current = true;
            setTip('Now push straight up.');
          } else if (elbowDeg >= 155) {
            if (reachedBottomRef.current) {
              reachedBottomRef.current = false;
              repsRef.current += 1;
              setReps(repsRef.current);
              setTip('Good rep!');
              setRepFlash(true);
              playRepBeep();
              window.setTimeout(() => setRepFlash(false), 260);
            } else {
              setTip('Bend elbows to about 90°.');
            }
          } else {
            setTip(reachedBottomRef.current ? 'Push all the way up.' : 'Lower to about 90°.');
          }
        }
      }
    }

    rafRef.current = requestAnimationFrame(detectLoop);
  }, []);

  const handleStartCamera = async () => {
    unlockAudio();
    setErrorMsg(null);
    setLoadingModel(true);

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Camera is not available on this device.');
      setLoadingModel(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setStarted(true);

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_PATH);
      let landmarker: PoseLandmarker;
      try {
        landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: POSE_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch {
        landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: POSE_MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      }

      landmarkerRef.current = landmarker;
      setLoadingModel(false);
      setTip('Step back so your whole body shows.');
      rafRef.current = requestAnimationFrame(detectLoop);
    } catch (err) {
      stopEverything();
      const message =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Camera blocked. Allow camera access in Safari settings.'
          : 'Could not start camera pose detection. Check your connection and try again.';
      setErrorMsg(message);
    }
  };

  const handleDone = () => {
    const earned = repsRef.current * level.minutesPerRep;
    stopEverything();
    onDone(earned);
  };

  if (!started) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-between bg-white px-6 pb-8 pt-5 pt-safe pb-safe">
        <div>
          <button
            type="button"
            onClick={() => {
              stopEverything();
              onBack();
            }}
            className="-ml-2 inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-[16px] font-medium text-[#111318] hover:bg-[#F4F6F8]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Back</span>
          </button>

          <h1 className="mt-2 text-[32px] font-bold leading-tight tracking-tight text-[#111318]">
            Do push-ups
          </h1>
          <p className="mt-1.5 text-[16px] text-[#5A6270]">
            Phone on the floor, side on, whole body showing.
          </p>

          <div className="mt-5 overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#F4F6F8]">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#F4F6F8]">
              <img
                src={guidePose === 'bottom' ? GUIDE_IMAGES.bottom : GUIDE_IMAGES.top}
                alt={
                  guidePose === 'bottom'
                    ? 'Push-up bottom position with elbows at 90 degrees and phone on the floor side on'
                    : 'Push-up straight-arm position with straight body line and phone on the floor side on'
                }
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-1 border-t border-[#E2E6EC] bg-white p-1.5">
              <button
                type="button"
                onClick={() => setGuidePose('top')}
                className={`h-10 rounded-lg text-[14px] font-semibold transition-colors ${
                  guidePose === 'top' ? 'bg-[#111318] text-white' : 'text-[#5A6270]'
                }`}
              >
                Straight arms
              </button>
              <button
                type="button"
                onClick={() => setGuidePose('bottom')}
                className={`h-10 rounded-lg text-[14px] font-semibold transition-colors ${
                  guidePose === 'bottom' ? 'bg-[#111318] text-white' : 'text-[#5A6270]'
                }`}
              >
                90° bend
              </button>
            </div>
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-[#374151]">
            <span className="font-semibold text-[#111318]">{level.name}</span> earns{' '}
            <span className="font-semibold text-[#0E7C66] tabular-nums">
              {level.minutesPerRep} min
            </span>{' '}
            per rep. Video stays on your phone and is never saved or uploaded.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl bg-[#FEF2F2] px-4 py-3 text-[14px] font-medium text-[#B91C1C]">
              {errorMsg}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleStartCamera}
          className="mt-6 flex h-16 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#111318] text-[19px] font-semibold text-white transition-transform duration-150 hover:bg-[#1F242E] active:scale-[0.98]"
        >
          <Camera className="h-5 w-5" aria-hidden="true" />
          <span>Start camera</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-[#111318] text-white">
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="absolute inset-0 h-full w-full scale-x-[-1] object-cover"
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

        {/* Subtle gradient scrim for high-contrast numerals */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black/75" />

        {/* Huge rep count and minutes earned */}
        <div className="relative z-10 flex flex-col items-center px-6 pt-10 pt-safe text-center">
          <div
            className={`font-display text-[116px] font-extrabold leading-none tracking-tight tabular-nums transition-transform duration-150 ${
              repFlash ? 'scale-110 text-[#6EE7B7]' : 'text-white'
            }`}
          >
            {reps}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-[22px] font-bold text-[#6EE7B7] tabular-nums">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            <span>+{minutesEarned} min</span>
          </p>
        </div>

        {/* Bottom tip */}
        <div className="absolute bottom-4 left-5 right-5 z-10">
          <div
            className={`rounded-2xl px-4 py-3 text-center text-[15px] font-semibold backdrop-blur-sm ${
              bodyStraight ? 'bg-black/65 text-white' : 'bg-[#B45309]/90 text-white'
            }`}
          >
            {loadingModel ? 'Loading pose detection…' : tip}
            {!loadingModel && elbowAngle !== null && (
              <span className="ml-2 font-normal text-white/80 tabular-nums">{elbowAngle}°</span>
            )}
          </div>
        </div>
      </div>

      {/* Done bar */}
      <div className="flex gap-3 bg-[#111318] px-5 pb-7 pt-4 pb-safe">
        <button
          type="button"
          onClick={() => {
            stopEverything();
            onBack();
          }}
          className="h-14 flex-1 rounded-2xl border border-white/25 text-[16px] font-semibold text-white hover:bg-white/10"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleDone}
          className="h-14 flex-[2] rounded-2xl bg-[#0E7C66] text-[18px] font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.98]"
        >
          {minutesEarned > 0 ? `Done (+${minutesEarned} min)` : 'Done'}
        </button>
      </div>
    </div>
  );
}
