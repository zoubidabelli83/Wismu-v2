import { AppError } from '../utils/errors.ts';

/**
 * WISMU PRESENCE — Future Video-Based Presentation Analysis Architecture
 *
 * Status: NOT IMPLEMENTED / NOT ENABLED (awaiting explicit technical approval
 * and verified processing infrastructure).
 *
 * Core ethical boundaries enforced by this contract:
 * 1. Focus ONLY on observable communication behaviours (pacing, pauses,
 *    gesture-to-speech timing, visual orientation, room zone transitions).
 * 2. Require explicit, revocable user consent before any upload or analysis.
 * 3. Protect uploaded videos with private per-owner encrypted storage and
 *    automatic retention expiry.
 * 4. Strictly prohibit inferring honesty, deception, personality traits,
 *    morality, or hidden emotional/mental states from gestures or posture.
 */

export const PROHIBITED_VIDEO_INFERENCES = [
  'honesty',
  'dishonesty',
  'deception',
  'lie',
  'sincerity',
  'trustworthiness',
  'integrity',
  'personality',
  'character',
  'trait',
  'emotion',
  'emotionalState',
  'mood',
  'feeling',
  'mentalState',
  'psychologicalState',
  'anxietyDiagnosis',
  'stressDiagnosis',
  'depression',
  'confidenceScoreInternal',
] as const;

export type ProhibitedInferenceKey = (typeof PROHIBITED_VIDEO_INFERENCES)[number];

export interface VideoAnalysisConsentRecord {
  consentId: string;
  ownerId: number;
  moduleKey: string;
  explicitlyAccepted: boolean;
  acceptedAt: string;
  purposeScope: 'observable-delivery-coaching';
  retentionDays: number;
  allowsThirdPartySharing: false;
  revokedAt: string | null;
}

export interface VideoStoragePolicy {
  visibility: 'private-per-owner';
  encryptedAtRest: true;
  encryptedInTransit: true;
  signedUrlTtlSeconds: number;
  maxRetentionDays: number;
  deleteImmediatelyOnRevoke: true;
  allowedMimeTypes: Array<'video/mp4' | 'video/webm'>;
  maxFileSizeBytes: number;
}

export interface ObservableBehaviourMetric {
  metricId:
    | 'speaking-pace-wpm'
    | 'pause-frequency-per-min'
    | 'average-pause-duration-ms'
    | 'filler-phrase-rate'
    | 'audience-orientation-ratio'
    | 'gesture-to-speech-alignment'
    | 'spatial-zone-transitions'
    | 'opening-readiness-pause-ms';
  label: string;
  unit: string;
  value: number;
  observationWindowSec: number;
  observableEvidenceNote: string;
}

export interface VideoAnalysisResult {
  analysisId: string;
  ownerId: number;
  moduleKey: string;
  pathway: 'teaching' | 'public-speaking';
  analyzedAt: string;
  providerId: string;
  observableMetrics: ObservableBehaviourMetric[];
  coachingObservations: string[];
  disclaimer: string;
}

export interface VideoAnalysisRequest {
  ownerId: number;
  moduleKey: string;
  pathway: 'teaching' | 'public-speaking';
  consent: VideoAnalysisConsentRecord;
  storageKey: string;
  durationSeconds: number;
}

export interface PresenceVideoAnalysisProvider {
  readonly providerId: string;
  readonly isAvailable: boolean;
  analyze(request: VideoAnalysisRequest): Promise<VideoAnalysisResult>;
  deleteArtifacts(ownerId: number, storageKey: string): Promise<void>;
}

const PROHIBITED_KEY_SET = new Set<string>(
  PROHIBITED_VIDEO_INFERENCES.map((k) => k.toLowerCase()),
);

/**
 * Runtime guardrail ensuring no future video analysis provider or payload
 * emits prohibited psychological, honesty, personality, or emotional inferences.
 */
export function assertNoProhibitedInferences(payload: Record<string, unknown>): void {
  const stack: Array<{ obj: unknown; path: string }> = [{ obj: payload, path: '' }];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current || typeof current.obj !== 'object' || current.obj === null) continue;

    if (Array.isArray(current.obj)) {
      current.obj.forEach((item, index) => {
        stack.push({ obj: item, path: `${current.path}[${index}]` });
      });
      continue;
    }

    for (const [key, value] of Object.entries(current.obj)) {
      const normalized = key.toLowerCase().replace(/[^a-z]/g, '');
      if (PROHIBITED_KEY_SET.has(key.toLowerCase()) || PROHIBITED_KEY_SET.has(normalized)) {
        throw new AppError(
          422,
          'PROHIBITED_BEHAVIOURAL_INFERENCE',
          `Prohibited inference field "${current.path ? `${current.path}.${key}` : key}" rejected. WISMU PRESENCE only permits observable communication behaviours.`,
        );
      }
      if (typeof value === 'object' && value !== null) {
        stack.push({ obj: value, path: current.path ? `${current.path}.${key}` : key });
      }
    }
  }
}

export class UnapprovedVideoAnalysisProvider implements PresenceVideoAnalysisProvider {
  readonly providerId = 'unapproved-placeholder';
  readonly isAvailable = false;

  async analyze(_request: VideoAnalysisRequest): Promise<VideoAnalysisResult> {
    throw new AppError(
      501,
      'VIDEO_ANALYSIS_NOT_ENABLED',
      'Video-based presentation analysis is not enabled yet. It requires approved media processing capabilities, explicit user consent, and encrypted private video storage.',
    );
  }

  async deleteArtifacts(_ownerId: number, _storageKey: string): Promise<void> {
    throw new AppError(
      501,
      'VIDEO_ANALYSIS_NOT_ENABLED',
      'Video artifact management is not enabled yet.',
    );
  }
}

export const DEFAULT_VIDEO_STORAGE_POLICY: VideoStoragePolicy = {
  visibility: 'private-per-owner',
  encryptedAtRest: true,
  encryptedInTransit: true,
  signedUrlTtlSeconds: 300,
  maxRetentionDays: 30,
  deleteImmediatelyOnRevoke: true,
  allowedMimeTypes: ['video/mp4', 'video/webm'],
  maxFileSizeBytes: 150 * 1024 * 1024,
};

export const OBSERVABLE_METRIC_CATALOG: Array<{
  metricId: ObservableBehaviourMetric['metricId'];
  label: string;
  unit: string;
  description: string;
}> = [
  {
    metricId: 'speaking-pace-wpm',
    label: 'Speaking pace',
    unit: 'words/min',
    description: 'Observable rate of spoken words across the recorded segment.',
  },
  {
    metricId: 'pause-frequency-per-min',
    label: 'Pause frequency',
    unit: 'pauses/min',
    description: 'Count of intentional silent pauses longer than 600ms per minute.',
  },
  {
    metricId: 'average-pause-duration-ms',
    label: 'Average pause duration',
    unit: 'ms',
    description: 'Mean duration of silent pauses supporting listener processing.',
  },
  {
    metricId: 'filler-phrase-rate',
    label: 'Filler phrase rate',
    unit: 'count/min',
    description: 'Observed verbal fillers such as repeated hesitation markers.',
  },
  {
    metricId: 'audience-orientation-ratio',
    label: 'Audience orientation ratio',
    unit: '%',
    description: 'Share of speaking time oriented toward the room or camera lens.',
  },
  {
    metricId: 'gesture-to-speech-alignment',
    label: 'Gesture-to-speech timing alignment',
    unit: 'ratio',
    description: 'Co-occurrence of hand movements with emphasized structural phrases.',
  },
  {
    metricId: 'spatial-zone-transitions',
    label: 'Room zone transitions',
    unit: 'transitions',
    description: 'Purposeful changes of standing position between teaching zones.',
  },
  {
    metricId: 'opening-readiness-pause-ms',
    label: 'Opening readiness pause',
    unit: 'ms',
    description: 'Duration of stillness after arrival before the first spoken word.',
  },
];

export function getVideoAnalysisArchitectureSpec() {
  return {
    enabled: false,
    status: 'not-implemented-awaiting-approval' as const,
    provider: new UnapprovedVideoAnalysisProvider().providerId,
    requiresExplicitConsent: true,
    requiresApprovedMediaCapabilities: true,
    storagePolicy: DEFAULT_VIDEO_STORAGE_POLICY,
    observableMetrics: OBSERVABLE_METRIC_CATALOG,
    prohibitedInferences: [...PROHIBITED_VIDEO_INFERENCES],
    ethicalBoundaries: [
      'Focus exclusively on observable communication behaviours such as pacing, pauses, orientation, and gesture timing.',
      'Never infer honesty, deception, personality traits, morality, or hidden emotional states from body language.',
      'Require explicit, revocable opt-in consent before any recording is accepted or processed.',
      'Store future uploaded videos in encrypted private per-owner storage with automatic expiry and immediate deletion on revoke.',
    ],
  };
}
