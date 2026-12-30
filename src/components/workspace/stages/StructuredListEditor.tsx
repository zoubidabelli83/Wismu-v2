import { Plus, Trash2 } from 'lucide-react';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { WORKSPACE_TRANSLATIONS } from '../../../i18n/workspaceTranslations.ts';
import type {
  ActivityPlanItem,
  ArchitectureModuleItem,
  AssessmentItem,
  DeliveryFormat,
  LearningObjectiveItem,
} from '../../../types/workspace.ts';
import { Button, Input, Select, Textarea } from '../../ui/index.ts';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ObjectivesListEditor({
  items,
  onChange,
}: {
  items: LearningObjectiveItem[];
  onChange: (next: LearningObjectiveItem[]) => void;
}) {
  const { language } = usePreferences();
  const sf = WORKSPACE_TRANSLATIONS[language].stageForms;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <Button
          variant="outline"
          size="sm"
          startIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() =>
            onChange([
              ...items,
              { id: makeId('obj'), statement: '', level: 'Apply', measurableEvidence: '' },
            ])
          }
        >
          {sf.addObjective}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] p-4 text-xs text-[var(--text-muted)] text-center">
          {sf.noItemsYet}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-secondary)]">
                  LO-{String(idx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                  aria-label={sf.removeItem}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--status-error-fg)] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sf.removeItem}</span>
                </button>
              </div>
              <Textarea
                label={sf.objectiveStatement}
                rows={2}
                value={item.statement}
                onChange={(e) =>
                  onChange(
                    items.map((i) => (i.id === item.id ? { ...i, statement: e.target.value } : i)),
                  )
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  label={sf.objectiveLevel}
                  value={item.level}
                  onChange={(e) =>
                    onChange(
                      items.map((i) => (i.id === item.id ? { ...i, level: e.target.value } : i)),
                    )
                  }
                  options={[
                    { value: 'Remember', label: 'Remember' },
                    { value: 'Understand', label: 'Understand' },
                    { value: 'Apply', label: 'Apply' },
                    { value: 'Analyse', label: 'Analyse' },
                    { value: 'Evaluate', label: 'Evaluate' },
                    { value: 'Create', label: 'Create' },
                  ]}
                />
                <Input
                  label={sf.objectiveEvidence}
                  value={item.measurableEvidence}
                  onChange={(e) =>
                    onChange(
                      items.map((i) =>
                        i.id === item.id ? { ...i, measurableEvidence: e.target.value } : i,
                      ),
                    )
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ModulesListEditor({
  items,
  onChange,
}: {
  items: ArchitectureModuleItem[];
  onChange: (next: ArchitectureModuleItem[]) => void;
}) {
  const { language } = usePreferences();
  const sf = WORKSPACE_TRANSLATIONS[language].stageForms;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <Button
          variant="outline"
          size="sm"
          startIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() =>
            onChange([...items, { id: makeId('mod'), title: '', duration: '', focus: '' }])
          }
        >
          {sf.addModule}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] p-4 text-xs text-[var(--text-muted)] text-center">
          {sf.noItemsYet}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-secondary)]">
                  M{String(idx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--status-error-fg)] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sf.removeItem}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <Input
                    label={sf.moduleTitle}
                    value={item.title}
                    onChange={(e) =>
                      onChange(
                        items.map((i) => (i.id === item.id ? { ...i, title: e.target.value } : i)),
                      )
                    }
                  />
                </div>
                <Input
                  label={sf.moduleDuration}
                  value={item.duration}
                  onChange={(e) =>
                    onChange(
                      items.map((i) => (i.id === item.id ? { ...i, duration: e.target.value } : i)),
                    )
                  }
                />
              </div>
              <Input
                label={sf.moduleFocus}
                value={item.focus}
                onChange={(e) =>
                  onChange(
                    items.map((i) => (i.id === item.id ? { ...i, focus: e.target.value } : i)),
                  )
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ActivitiesListEditor({
  items,
  onChange,
}: {
  items: ActivityPlanItem[];
  onChange: (next: ActivityPlanItem[]) => void;
}) {
  const { language } = usePreferences();
  const wt = WORKSPACE_TRANSLATIONS[language];
  const sf = wt.stageForms;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <Button
          variant="outline"
          size="sm"
          startIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() =>
            onChange([
              ...items,
              { id: makeId('act'), title: '', modality: 'blended', duration: '', instructions: '' },
            ])
          }
        >
          {sf.addActivity}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] p-4 text-xs text-[var(--text-muted)] text-center">
          {sf.noItemsYet}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-secondary)]">
                  ACT-{String(idx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--status-error-fg)] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sf.removeItem}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label={sf.activityTitle}
                  value={item.title}
                  onChange={(e) =>
                    onChange(
                      items.map((i) => (i.id === item.id ? { ...i, title: e.target.value } : i)),
                    )
                  }
                />
                <Select
                  label={sf.activityModality}
                  value={item.modality}
                  onChange={(e) =>
                    onChange(
                      items.map((i) =>
                        i.id === item.id
                          ? { ...i, modality: e.target.value as DeliveryFormat }
                          : i,
                      ),
                    )
                  }
                  options={[
                    { value: 'face_to_face', label: wt.creation.deliveryFormats.face_to_face },
                    { value: 'online', label: wt.creation.deliveryFormats.online },
                    { value: 'blended', label: wt.creation.deliveryFormats.blended },
                  ]}
                />
                <Input
                  label={sf.activityDuration}
                  value={item.duration}
                  onChange={(e) =>
                    onChange(
                      items.map((i) => (i.id === item.id ? { ...i, duration: e.target.value } : i)),
                    )
                  }
                />
              </div>
              <Textarea
                label={sf.activityInstructions}
                rows={2}
                value={item.instructions}
                onChange={(e) =>
                  onChange(
                    items.map((i) =>
                      i.id === item.id ? { ...i, instructions: e.target.value } : i,
                    ),
                  )
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AssessmentsListEditor({
  items,
  onChange,
}: {
  items: AssessmentItem[];
  onChange: (next: AssessmentItem[]) => void;
}) {
  const { language } = usePreferences();
  const sf = WORKSPACE_TRANSLATIONS[language].stageForms;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <Button
          variant="outline"
          size="sm"
          startIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() =>
            onChange([
              ...items,
              { id: makeId('asm'), title: '', type: 'formative', weight: '', criteria: '' },
            ])
          }
        >
          {sf.addAssessment}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] p-4 text-xs text-[var(--text-muted)] text-center">
          {sf.noItemsYet}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-secondary)]">
                  ASM-{String(idx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--status-error-fg)] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sf.removeItem}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label={sf.assessmentTitle}
                  value={item.title}
                  onChange={(e) =>
                    onChange(
                      items.map((i) => (i.id === item.id ? { ...i, title: e.target.value } : i)),
                    )
                  }
                />
                <Select
                  label={sf.assessmentType}
                  value={item.type}
                  onChange={(e) =>
                    onChange(
                      items.map((i) =>
                        i.id === item.id
                          ? { ...i, type: e.target.value as AssessmentItem['type'] }
                          : i,
                      ),
                    )
                  }
                  options={[
                    { value: 'diagnostic', label: sf.assessmentTypes.diagnostic },
                    { value: 'formative', label: sf.assessmentTypes.formative },
                    { value: 'summative', label: sf.assessmentTypes.summative },
                  ]}
                />
                <Input
                  label={sf.assessmentWeight}
                  value={item.weight}
                  onChange={(e) =>
                    onChange(
                      items.map((i) => (i.id === item.id ? { ...i, weight: e.target.value } : i)),
                    )
                  }
                />
              </div>
              <Textarea
                label={sf.assessmentCriteria}
                rows={2}
                value={item.criteria}
                onChange={(e) =>
                  onChange(
                    items.map((i) => (i.id === item.id ? { ...i, criteria: e.target.value } : i)),
                  )
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
