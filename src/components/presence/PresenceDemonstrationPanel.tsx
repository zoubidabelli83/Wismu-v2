import { Clock, Eye, MapPin } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import type { PresenceDemonstrationCue } from '../../types/presence.ts';

interface PresenceDemonstrationPanelProps {
  cue: PresenceDemonstrationCue;
  pathwayImage: string;
  pathwayLabel: string;
}

function CueDiagram({ mode }: { mode: PresenceDemonstrationCue['visualMode'] }) {
  if (mode === 'spatial') {
    return (
      <div dir="ltr" className="bidi-ltr grid grid-cols-3 gap-2 text-center text-[11px] font-medium">
        <div className="rounded-[var(--radius-md)] border border-white/25 bg-white/10 py-3 px-2 text-white">
          Zone A · Left
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--wismu-gold-400)] bg-[var(--wismu-gold-500)]/25 py-3 px-2 text-white font-semibold">
          Anchor · Center
        </div>
        <div className="rounded-[var(--radius-md)] border border-white/25 bg-white/10 py-3 px-2 text-white">
          Zone B · Right
        </div>
      </div>
    );
  }

  if (mode === 'vocal' || mode === 'rhythm') {
    const bars =
      mode === 'vocal'
        ? [28, 52, 74, 42, 64, 34, 82, 46, 30]
        : [60, 60, 12, 72, 72, 12, 54, 12, 82];
    return (
      <div dir="ltr" className="flex items-end justify-center gap-2 h-14 px-2" aria-hidden="true">
        {bars.map((height, idx) => (
          <div
            key={idx}
            className={`w-3 rounded-t-sm ${
              height <= 16 ? 'bg-[var(--wismu-gold-400)]/70' : 'bg-white/80'
            }`}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    );
  }

  if (mode === 'structure') {
    return (
      <div dir="ltr" className="bidi-ltr grid grid-cols-4 gap-1.5 text-center text-[11px] font-medium">
        {['01 Hook', '02 Frame', '03 Core', '04 Close'].map((step, i) => (
          <div
            key={step}
            className={`rounded-[var(--radius-sm)] border py-2.5 px-1 ${
              i === 2
                ? 'border-[var(--wismu-gold-400)] bg-[var(--wismu-gold-500)]/25 text-white font-semibold'
                : 'border-white/25 bg-white/10 text-white/90'
            }`}
          >
            {step}
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'gesture') {
    return (
      <div dir="ltr" className="bidi-ltr flex items-center justify-center gap-4 text-[11px] font-medium text-white">
        <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5">Neutral</span>
        <span className="text-[var(--wismu-gold-300)]">→</span>
        <span className="rounded-full border border-[var(--wismu-gold-400)] bg-[var(--wismu-gold-500)]/25 px-3 py-1.5 font-semibold">
          Frame Idea
        </span>
        <span className="text-[var(--wismu-gold-300)]">→</span>
        <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5">Release</span>
      </div>
    );
  }

  return (
    <div dir="ltr" className="bidi-ltr flex items-center justify-center gap-2 text-[11px] font-medium text-white">
      <div className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5">Ask</div>
      <div className="h-px w-4 bg-white/40" aria-hidden="true" />
      <div className="rounded-full border border-[var(--wismu-gold-400)] bg-[var(--wismu-gold-500)]/25 px-3 py-1.5 font-semibold">
        Listen &amp; Wait
      </div>
      <div className="h-px w-4 bg-white/40" aria-hidden="true" />
      <div className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5">Bridge</div>
    </div>
  );
}

export function PresenceDemonstrationPanel({
  cue,
  pathwayImage,
  pathwayLabel,
}: PresenceDemonstrationPanelProps) {
  const { studioT } = usePreferences();
  const demo = studioT.presence.demonstration;

  return (
    <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-xs)]">
      <div className="relative bg-[var(--wismu-navy-900)]">
        <img
          src={pathwayImage}
          alt={pathwayLabel}
          referrerPolicy="no-referrer"
          className="h-44 sm:h-52 w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--wismu-navy-950)]/95 via-[var(--wismu-navy-900)]/70 to-[var(--wismu-navy-900)]/45 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs text-white/80">
            <span className="font-semibold uppercase tracking-[0.06em]">{demo.header}</span>
            <span dir="auto" className="bidi-isolate text-[11px] font-mono text-white/70">
              {pathwayLabel}
            </span>
          </div>

          <CueDiagram mode={cue.visualMode} />
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-3">
          <div className="flex items-start gap-2.5 text-sm">
            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-secondary)]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                {demo.setting}
              </p>
              <p dir="auto" className="bidi-isolate text-[var(--text-primary)] leading-relaxed">
                {cue.setting}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <Eye className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-secondary)]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                {demo.observablePattern}
              </p>
              <p dir="auto" className="bidi-isolate text-[var(--text-secondary)] leading-relaxed">
                {cue.observablePattern}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-2.5 text-sm">
            <Clock className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-accent)]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                {demo.timingCue}
              </p>
              <p dir="auto" className="bidi-isolate text-[var(--text-secondary)] leading-relaxed">
                {cue.timingNote}
              </p>
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              {demo.focusMarkers}
            </p>
            <ul className="space-y-1 text-xs text-[var(--text-primary)]">
              {cue.focusPoints.map((pt) => (
                <li key={pt} dir="auto" className="bidi-isolate leading-snug">
                  • {pt}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
