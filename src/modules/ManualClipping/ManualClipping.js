import React, { useState, useRef, useEffect, useCallback } from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import UploadZone from '../../components/UploadZone.js';
import StatBar from '../../components/StatBar.js';
import './ManualClipping.css';

/* ── Helpers ─────────────────────────────────────────────── */
function fmtTime(s) {
  if (!isFinite(s) || s < 0) return '00:00.000';
  const m  = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.round((s % 1) * 1000);
  return `${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}.${String(ms).padStart(3,'0')}`;
}
function parseTime(str) {
  const parts = str.trim().split(/[:.]/).map(Number);
  if (parts.some(isNaN)) return null;
  if (parts.length === 3) return parts[0]*60 + parts[1] + parts[2]/1000;
  if (parts.length === 2) return parts[0]*60 + parts[1];
  return parts[0];
}

/* Map original file extension → preferred recorder mime type */
function getMimeForExt(ext) {
  const map = {
    mp4:  ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'],
    mov:  ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'],
    avi:  ['video/webm;codecs=vp9,opus', 'video/webm'],
    mkv:  ['video/webm;codecs=vp9,opus', 'video/webm'],
    webm: ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'],
  };
  const candidates = map[ext?.toLowerCase()] || ['video/webm;codecs=vp9,opus', 'video/webm'];
  return candidates.find(m => MediaRecorder.isTypeSupported(m)) || 'video/webm';
}

/* Decide the download file extension from the chosen mime */
function extForMime(mime) {
  if (mime.startsWith('video/mp4')) return 'mp4';
  return 'webm';
}

/* ── Core clip recorder ──────────────────────────────────── */
/*
 * FIX 1 — Real audio removal:
 *   When muteAudio=true we replace the video's audio tracks with a silent
 *   AudioContext destination track instead of just setting v.muted=true.
 *   (v.muted=true only silences playback; captureStream still captures audio.)
 *
 * FIX 2 — Same-format output:
 *   We receive the original file extension and pick the closest supported
 *   MediaRecorder mime type so the downloaded file matches the source format.
 */
function recordClip(videoEl, clip, originalExt, onProgress) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.src = videoEl.src;
    v.style.cssText = 'position:fixed;opacity:0;pointer-events:none;top:-9999px;width:1px;height:1px;';
    // Never mute the element itself — we handle audio via stream manipulation
    v.muted = false;
    document.body.appendChild(v);

    const cleanup = (ctx) => {
      try { document.body.removeChild(v); } catch(_) {}
      try { ctx && ctx.close(); } catch(_) {}
    };

    v.addEventListener('loadedmetadata', () => { v.currentTime = clip.start; }, { once: true });

    v.addEventListener('seeked', () => {
      let rawStream;
      try {
        rawStream = v.captureStream ? v.captureStream() : v.mozCaptureStream();
      } catch(e) {
        cleanup(null);
        reject(new Error('captureStream() not supported in this browser.'));
        return;
      }

      let finalStream = rawStream;

      /* ── Mute: swap real audio track for a silent one ── */
      if (clip.muted) {
        try {
          const audioCtx    = new (window.AudioContext || window.webkitAudioContext)();
          const silentDest  = audioCtx.createMediaStreamDestination();
          // Create a silent oscillator at 0 gain just to keep the track alive
          const osc  = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          gain.gain.value = 0;          // ← truly silent
          osc.connect(gain);
          gain.connect(silentDest);
          osc.start();

          const videoTracks  = rawStream.getVideoTracks();
          const silentTracks = silentDest.stream.getAudioTracks();
          finalStream = new MediaStream([...videoTracks, ...silentTracks]);

          // Store ctx reference for cleanup
          finalStream._audioCtx = audioCtx;
        } catch(audioErr) {
          // Fallback: if AudioContext fails, proceed without audio entirely
          const videoTracks = rawStream.getVideoTracks();
          finalStream = new MediaStream(videoTracks);
        }
      }

      /* ── Pick mime matching original format ── */
      const mime     = getMimeForExt(originalExt);
      const recorder = new MediaRecorder(finalStream, { mimeType: mime });
      const chunks   = [];

      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };

      recorder.onstop = () => {
        cleanup(finalStream._audioCtx || null);
        const blob = new Blob(chunks, { type: mime });
        resolve({ blob, ext: extForMime(mime), mime });
      };

      recorder.onerror = e => { cleanup(finalStream._audioCtx || null); reject(e.error); };

      recorder.start(100);
      v.play();

      const duration = clip.end - clip.start;

      const ticker = setInterval(() => {
        const elapsed = Math.max(0, v.currentTime - clip.start);
        onProgress(Math.min(99, Math.round((elapsed / duration) * 100)));

        if (v.currentTime >= clip.end - 0.05) {
          clearInterval(ticker);
          v.pause();
          recorder.stop();
          onProgress(100);
        }
      }, 200);

      // Safety-net timeout
      setTimeout(() => {
        if (recorder.state !== 'inactive') {
          clearInterval(ticker);
          v.pause();
          recorder.stop();
        }
      }, (duration + 5) * 1000);

    }, { once: true });

    v.load();
  });
}

/* ── TimeInput ───────────────────────────────────────────── */
function TimeInput({ value, onChange, max, label }) {
  const [local, setLocal] = useState(fmtTime(value));
  const [error, setError] = useState(false);
  useEffect(() => { setLocal(fmtTime(value)); }, [value]);
  const commit = () => {
    const t = parseTime(local);
    if (t === null || t < 0 || t > max) { setError(true); setLocal(fmtTime(value)); return; }
    setError(false); onChange(t);
  };
  return React.createElement('div', { className: 'mc-time-field' },
    React.createElement('span', { className: 'mc-time-label' }, label),
    React.createElement('input', {
      className: `mc-time-input${error ? ' mc-time-input--err' : ''}`,
      value: local,
      onChange: e => { setLocal(e.target.value); setError(false); },
      onBlur: commit,
      onKeyDown: e => e.key === 'Enter' && commit(),
      spellCheck: false,
    })
  );
}

/* ── ClipCard ────────────────────────────────────────────── */
function ClipCard({ clip, index, onRemove, onPreview, onDownload, dlState }) {
  const isRecording = dlState?.status === 'recording';
  const isDone      = dlState?.status === 'done';
  const isError     = dlState?.status === 'error';
  const progress    = dlState?.progress ?? 0;

  return React.createElement('div', { className: 'mc-clip-card' },
    React.createElement('div', { className: 'mc-clip-card-index' }, `#${index + 1}`),

    React.createElement('div', { className: 'mc-clip-card-info' },
      React.createElement('span', { className: 'mc-clip-card-name' }, clip.name || `Clip ${index + 1}`),
      React.createElement('span', { className: 'mc-clip-card-range' },
        `${fmtTime(clip.start)} → ${fmtTime(clip.end)}`),
      React.createElement('div', { className: 'mc-clip-card-tags' },
        React.createElement('span', { className: 'mc-clip-card-dur' },
          `${(clip.end - clip.start).toFixed(2)}s`),
        clip.muted && React.createElement('span', { className: 'mc-clip-tag mc-clip-tag--muted' }, '🔇 No Audio'),
        clip.outputExt && React.createElement('span', { className: 'mc-clip-tag mc-clip-tag--fmt' },
          clip.outputExt.toUpperCase())
      )
    ),

    /* Progress bar while recording */
    isRecording && React.createElement('div', { className: 'mc-dl-progress-outer' },
      React.createElement('div', { className: 'mc-dl-progress-bar', style: { width: `${progress}%` } }),
      React.createElement('span', { className: 'mc-dl-progress-pct' }, `${progress}%`)
    ),

    isError && React.createElement('span', { className: 'mc-dl-error' }, '⚠ Failed'),

    React.createElement('div', { className: 'mc-clip-card-actions' },
      /* Preview */
      React.createElement('button', {
        className: 'mc-icon-btn', title: 'Preview', onClick: () => onPreview(clip),
        disabled: isRecording,
      },
        React.createElement('svg', { width:14, height:14, viewBox:'0 0 24 24', fill:'currentColor' },
          React.createElement('polygon', { points:'5,3 19,12 5,21' }))),

      /* Download */
      React.createElement('button', {
        className: `mc-icon-btn mc-dl-btn${isDone ? ' mc-icon-btn--success' : ''}`,
        title: isDone ? 'Download again' : 'Download clip',
        onClick: () => onDownload(index),
        disabled: isRecording,
      },
        isRecording
          ? React.createElement('svg', { width:14, height:14, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 },
              React.createElement('circle', { cx:12, cy:12, r:9, strokeDasharray:'28 56', className:'mc-spin' }))
          : React.createElement('svg', { width:14, height:14, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 },
              React.createElement('path', { d:'M12 3v13M7 12l5 5 5-5' }),
              React.createElement('path', { d:'M3 20h18' }))
      ),

      /* Remove */
      React.createElement('button', {
        className: 'mc-icon-btn mc-icon-btn--danger', title: 'Remove',
        onClick: () => onRemove(index), disabled: isRecording,
      },
        React.createElement('svg', { width:14, height:14, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 },
          React.createElement('line', { x1:18, y1:6, x2:6, y2:18 }),
          React.createElement('line', { x1:6, y1:6, x2:18, y2:18 })))
    )
  );
}

/* ── Main Component ──────────────────────────────────────── */
export default function ManualClipping() {
  const [videoSrc, setVideoSrc]         = useState(null);
  const [videoFile, setVideoFile]       = useState(null);   // keep original File for ext
  const [duration, setDuration]         = useState(0);
  const [currentTime, setCurrentTime]   = useState(0);
  const [playing, setPlaying]           = useState(false);
  const [muted, setMuted]               = useState(false);
  const [volume, setVolume]             = useState(1);
  const [startTime, setStartTime]       = useState(0);
  const [endTime, setEndTime]           = useState(0);
  const [clipName, setClipName]         = useState('');
  const [clipMuted, setClipMuted]       = useState(false);  // mute option for clip being defined
  const [clips, setClips]               = useState([]);
  const [previewClip, setPreviewClip]   = useState(null);
  const [dlStates, setDlStates]         = useState({});

  const videoRef    = useRef(null);
  const timelineRef = useRef(null);
  const animRef     = useRef(null);

  /* Playhead RAF */
  const tick = useCallback(() => {
    if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
    animRef.current = requestAnimationFrame(tick);
  }, []);
  useEffect(() => {
    if (playing) animRef.current = requestAnimationFrame(tick);
    else cancelAnimationFrame(animRef.current);
    return () => cancelAnimationFrame(animRef.current);
  }, [playing, tick]);

  useEffect(() => { if (videoRef.current) videoRef.current.muted = muted; }, [muted]);
  useEffect(() => { if (videoRef.current) videoRef.current.volume = volume; }, [volume]);

  /* File load */
  const handleFile = (file) => {
    const url = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoSrc(url); setStartTime(0); setEndTime(0); setCurrentTime(0);
    setPlaying(false); setClips([]); setClipName(''); setDlStates({});
    setClipMuted(false);
  };

  const handleMetadata = () => {
    const d = videoRef.current?.duration || 0;
    setDuration(d); setEndTime(d);
  };

  /* Playback */
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) { videoRef.current.pause(); setPlaying(false); }
    else { videoRef.current.play(); setPlaying(true); }
  };

  const seek = (t) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.max(0, Math.min(t, duration));
  };

  /* Timeline */
  const timelineClick = (e) => {
    if (!timelineRef.current || !duration) return;
    const rect = timelineRef.current.getBoundingClientRect();
    seek(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * duration);
  };

  const dragHandle = (handleType, e) => {
    e.preventDefault(); e.stopPropagation();
    const rect = timelineRef.current.getBoundingClientRect();
    const move = (me) => {
      const ratio = Math.max(0, Math.min(1, (me.clientX - rect.left) / rect.width));
      const t = ratio * duration;
      if (handleType === 'start') { setStartTime(Math.min(t, endTime - 0.1)); seek(t); }
      else { setEndTime(Math.max(t, startTime + 0.1)); seek(t); }
    };
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  /* Get original file extension */
  const originalExt = videoFile
    ? videoFile.name.split('.').pop().toLowerCase()
    : 'mp4';

  /* Add clip */
  const addClip = () => {
    if (!videoSrc || endTime <= startTime) return;
    // Pre-compute what output ext will be so we can show it on the card
    const mime      = getMimeForExt(originalExt);
    const outputExt = extForMime(mime);
    setClips(prev => [...prev, {
      start: startTime,
      end: endTime,
      muted: clipMuted,
      name: clipName.trim() || `Clip ${prev.length + 1}`,
      outputExt,
    }]);
    setClipName('');
    setClipMuted(false);
  };

  const removeClip = (i) => {
    setClips(prev => prev.filter((_, idx) => idx !== i));
    setDlStates(prev => { const n = {...prev}; delete n[i]; return n; });
  };

  /* Preview */
  const previewClipFn = (clip) => {
    if (!videoRef.current) return;
    setPreviewClip(clip); seek(clip.start);
    // For preview: respect the clip's mute setting visually
    videoRef.current.muted = clip.muted;
    videoRef.current.play(); setPlaying(true);
    const stop = () => {
      if (videoRef.current && videoRef.current.currentTime >= clip.end) {
        videoRef.current.pause(); setPlaying(false);
        videoRef.current.muted = muted; setPreviewClip(null);
        videoRef.current.removeEventListener('timeupdate', stop);
      }
    };
    videoRef.current.addEventListener('timeupdate', stop);
  };

  /* Download single clip */
  const downloadClip = async (index) => {
    const clip = clips[index];
    if (!clip || !videoRef.current) return;

    const setDlState = (patch) =>
      setDlStates(prev => ({ ...prev, [index]: { ...(prev[index] || {}), ...patch } }));

    setDlState({ status: 'recording', progress: 0 });

    try {
      const { blob, ext } = await recordClip(
        videoRef.current,
        clip,
        originalExt,
        (pct) => setDlState({ progress: pct })
      );

      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      const safe = (clip.name || `clip_${index + 1}`).replace(/[^a-zA-Z0-9_\- ]/g, '_');
      a.href     = url;
      a.download = `${safe}.${ext}`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(url); document.body.removeChild(a); }, 1500);

      setDlState({ status: 'done', progress: 100 });
    } catch (err) {
      console.error('Clip download error:', err);
      setDlState({ status: 'error', progress: 0 });
    }
  };

  /* Download all */
  const downloadAllClips = async () => {
    for (let i = 0; i < clips.length; i++) await downloadClip(i);
  };

  /* Layout */
  const startPct = duration ? (startTime / duration) * 100 : 0;
  const endPct   = duration ? (endTime   / duration) * 100 : 0;
  const curPct   = duration ? (currentTime / duration) * 100 : 0;
  const anyRecording = Object.values(dlStates).some(s => s?.status === 'recording');

  const stats = [
    { value: clips.length || '—', label: 'Clips Added' },
    { value: videoSrc ? fmtTime(duration) : '—', label: 'Video Length' },
    { value: videoSrc ? fmtTime(endTime - startTime) : '—', label: 'Selection' },
  ];

  /* ── Mute Toggle Button (used in clip definition row) ── */
  const MuteToggle = () => React.createElement('button', {
    className: `mc-mute-toggle${clipMuted ? ' mc-mute-toggle--on' : ''}`,
    onClick: () => setClipMuted(m => !m),
    title: clipMuted ? 'Click to keep audio in clip' : 'Click to remove audio from clip',
    type: 'button',
  },
    clipMuted
      ? React.createElement('span', { className: 'mc-mute-toggle-inner' },
          /* Muted icon */
          React.createElement('svg', { width:14, height:14, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 },
            React.createElement('polygon', { points:'11,5 6,9 2,9 2,15 6,15 11,19', fill:'currentColor', stroke:'none' }),
            React.createElement('line', { x1:23, y1:9, x2:17, y2:15 }),
            React.createElement('line', { x1:17, y1:9, x2:23, y2:15 })),
          React.createElement('span', null, 'Remove Audio'),
          React.createElement('span', { className: 'mc-mute-pill mc-mute-pill--on' }, 'ON')
        )
      : React.createElement('span', { className: 'mc-mute-toggle-inner' },
          /* Sound icon */
          React.createElement('svg', { width:14, height:14, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 },
            React.createElement('polygon', { points:'11,5 6,9 2,9 2,15 6,15 11,19', fill:'currentColor', stroke:'none' }),
            React.createElement('path', { d:'M15.54 8.46a5 5 0 010 7.07' })),
          React.createElement('span', null, 'Keep Audio'),
          React.createElement('span', { className: 'mc-mute-pill' }, 'OFF')
        )
  );

  return React.createElement('div', { style: { maxWidth: '100%' } },
    React.createElement(ModuleHeader, {
      badge: 'MANUAL EDITOR',
      title: 'Clip with',
      titleHighlight: 'frame precision',
      description: 'Upload your video, set your start & end points, toggle audio removal, then download.',
    }),

    !videoSrc
      ? React.createElement(UploadZone, {
          accepts: 'MP4, MOV, AVI, MKV',
          maxSize: 'Max 4 hours · Frame-level precision',
          onFileSelect: handleFile,
        })
      : React.createElement('div', { className: 'mc-editor' },

          /* Video Player */
          React.createElement('div', { className: 'mc-player-wrap' },
            React.createElement('video', {
              ref: videoRef, src: videoSrc, className: 'mc-video',
              onLoadedMetadata: handleMetadata,
              onEnded: () => setPlaying(false),
            }),
            previewClip && React.createElement('div', { className: 'mc-preview-badge' },
              `${previewClip.muted ? '🔇 ' : ''}Previewing: ${fmtTime(previewClip.start)} → ${fmtTime(previewClip.end)}`
            )
          ),

          /* Timeline */
          React.createElement('div', { className: 'mc-timeline-wrap' },
            React.createElement('div', { className: 'mc-time-markers' },
              [0, 0.25, 0.5, 0.75, 1].map(r =>
                React.createElement('span', { key: r, className: 'mc-time-marker' }, fmtTime(r * duration))
              )
            ),
            React.createElement('div', {
              ref: timelineRef, className: 'mc-timeline', onClick: timelineClick,
            },
              React.createElement('div', {
                className: 'mc-selection',
                style: { left: `${startPct}%`, width: `${endPct - startPct}%` },
              }),
              React.createElement('div', {
                className: 'mc-handle mc-handle--start', style: { left: `${startPct}%` },
                onMouseDown: e => dragHandle('start', e),
              },
                React.createElement('div', { className: 'mc-handle-label' }, fmtTime(startTime))
              ),
              React.createElement('div', {
                className: 'mc-handle mc-handle--end', style: { left: `${endPct}%` },
                onMouseDown: e => dragHandle('end', e),
              },
                React.createElement('div', { className: 'mc-handle-label mc-handle-label--right' }, fmtTime(endTime))
              ),
              React.createElement('div', { className: 'mc-playhead', style: { left: `${curPct}%` } })
            )
          ),

          /* Transport */
          React.createElement('div', { className: 'mc-controls' },
            React.createElement('span', { className: 'mc-current-time' }, fmtTime(currentTime)),
            React.createElement('div', { className: 'mc-transport' },
              React.createElement('button', {
                className: 'mc-transport-btn', title: 'Jump to selection start', onClick: () => seek(startTime),
              },
                React.createElement('svg', { width:15, height:15, viewBox:'0 0 24 24', fill:'currentColor' },
                  React.createElement('polygon', { points:'19,20 9,12 19,4' }),
                  React.createElement('rect', { x:5, y:4, width:2, height:16 }))),
              React.createElement('button', {
                className: `mc-transport-btn mc-play-btn${playing ? ' mc-play-btn--pause' : ''}`,
                onClick: togglePlay,
              },
                playing
                  ? React.createElement('svg', { width:18, height:18, viewBox:'0 0 24 24', fill:'currentColor' },
                      React.createElement('rect', { x:6, y:4, width:4, height:16 }),
                      React.createElement('rect', { x:14, y:4, width:4, height:16 }))
                  : React.createElement('svg', { width:18, height:18, viewBox:'0 0 24 24', fill:'currentColor' },
                      React.createElement('polygon', { points:'5,3 19,12 5,21' }))),
              React.createElement('button', {
                className: 'mc-transport-btn', title: 'Jump to selection end', onClick: () => seek(endTime),
              },
                React.createElement('svg', { width:15, height:15, viewBox:'0 0 24 24', fill:'currentColor' },
                  React.createElement('rect', { x:17, y:4, width:2, height:16 }),
                  React.createElement('polygon', { points:'5,4 15,12 5,20' })))
            ),
            React.createElement('div', { className: 'mc-right-controls' },
              React.createElement('button', {
                className: `mc-icon-btn${muted ? ' mc-icon-btn--active' : ''}`,
                onClick: () => setMuted(m => !m), title: muted ? 'Unmute preview' : 'Mute preview',
              },
                muted
                  ? React.createElement('svg', { width:15, height:15, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 },
                      React.createElement('polygon', { points:'11,5 6,9 2,9 2,15 6,15 11,19', fill:'currentColor', stroke:'none' }),
                      React.createElement('line', { x1:23, y1:9, x2:17, y2:15 }),
                      React.createElement('line', { x1:17, y1:9, x2:23, y2:15 }))
                  : React.createElement('svg', { width:15, height:15, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 },
                      React.createElement('polygon', { points:'11,5 6,9 2,9 2,15 6,15 11,19', fill:'currentColor', stroke:'none' }),
                      React.createElement('path', { d:'M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07' }))),
              React.createElement('input', {
                type:'range', min:0, max:1, step:0.05, value: muted ? 0 : volume,
                className:'mc-volume',
                onChange: e => { setVolume(+e.target.value); if (+e.target.value > 0) setMuted(false); },
              }),
              React.createElement('label', { className: 'mc-change-video' },
                'Change Video',
                React.createElement('input', {
                  type:'file', accept:'video/*', style:{ display:'none' },
                  onChange: e => e.target.files[0] && handleFile(e.target.files[0]),
                }))
            )
          ),

          /* Clip Definition Panel */
          React.createElement('div', { className: 'mc-clip-def' },

            /* Row 1: timestamps + duration */
            React.createElement('div', { className: 'mc-clip-def-row' },
              React.createElement(TimeInput, {
                label:'Start', value:startTime, max:duration,
                onChange: t => { setStartTime(t); seek(t); },
              }),
              React.createElement('span', { className: 'mc-clip-arrow' }, '→'),
              React.createElement(TimeInput, {
                label:'End', value:endTime, max:duration,
                onChange: t => { setEndTime(t); seek(t); },
              }),
              React.createElement('div', { className: 'mc-clip-dur-badge' },
                `${Math.max(0, endTime - startTime).toFixed(2)}s`)
            ),

            /* Row 2: name + MUTE TOGGLE + format badge + add */
            React.createElement('div', { className: 'mc-clip-def-row mc-clip-def-row--bottom' },
              React.createElement('input', {
                className: 'mc-clip-name-input',
                placeholder: 'Clip name (optional)',
                value: clipName,
                onChange: e => setClipName(e.target.value),
                maxLength: 60,
              }),

              /* ── THE NEW AUDIO REMOVAL TOGGLE ── */
              React.createElement(MuteToggle),

              /* Format badge */
              React.createElement('div', { className: 'mc-fmt-badge' },
                React.createElement('span', { className: 'mc-fmt-badge-label' }, 'Format'),
                React.createElement('span', { className: 'mc-fmt-badge-value' },
                  extForMime(getMimeForExt(originalExt)).toUpperCase())
              ),

              React.createElement('button', {
                className: 'mc-add-btn', onClick: addClip,
                disabled: !videoSrc || endTime <= startTime,
              }, '+ Add Clip')
            ),

            /* Mute explanation hint */
            clipMuted && React.createElement('div', { className: 'mc-mute-hint' },
              '🔇 This clip will be exported with all audio completely removed from the file.'
            )
          ),

          /* Clip List */
          clips.length > 0 && React.createElement('div', { className: 'mc-clip-list' },
            React.createElement('div', { className: 'mc-clip-list-header' },
              React.createElement('span', { className: 'mc-clip-list-title' },
                `${clips.length} Clip${clips.length !== 1 ? 's' : ''}`),
              React.createElement('button', {
                className: `mc-export-btn${anyRecording ? ' mc-export-btn--busy' : ''}`,
                onClick: downloadAllClips,
                disabled: anyRecording,
              },
                anyRecording
                  ? React.createElement('span', { className: 'mc-export-btn-inner' },
                      React.createElement('span', { className: 'mc-spin-dot' }), 'Processing…')
                  : React.createElement('span', { className: 'mc-export-btn-inner' },
                      React.createElement('svg', { width:12, height:12, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2.5 },
                        React.createElement('path', { d:'M12 3v13M7 12l5 5 5-5' }),
                        React.createElement('path', { d:'M3 20h18' })),
                      'Download All')
              )
            ),

            clips.map((clip, i) =>
              React.createElement(ClipCard, {
                key: i, clip, index: i,
                dlState: dlStates[i],
                onRemove: removeClip,
                onPreview: previewClipFn,
                onDownload: downloadClip,
              })
            ),

            React.createElement('div', { className: 'mc-dl-note' },
              `⚡ Clips are processed in-browser — no upload needed. Output: ${extForMime(getMimeForExt(originalExt)).toUpperCase()} (matched to your source file).`)
          )
        ),

    React.createElement(StatBar, { stats })
  );
}
