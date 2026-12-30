import {
  Check,
  ChevronDown,
  Copy,
  HelpCircle,
  Layers,
  Search,
  Settings,
} from 'lucide-react';
import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  DropdownItem,
  DropdownSeparator,
  EmptyState,
  Input,
  Modal,
  ProgressBar,
  ProgressRing,
  Select,
  SkeletonCard,
  Tabs,
  Textarea,
  Tooltip,
} from '../components/ui/index.ts';
import { usePreferences } from '../context/PreferencesContext.tsx';
import type { RouteId } from '../types/navigation.ts';

interface DesignSystemPageProps {
  onNavigate: (route: RouteId) => void;
}

const COLOR_SWATCHES = [
  { name: 'Navy 950', token: '--wismu-navy-950', hex: '#0A1628' },
  { name: 'Navy 900', token: '--wismu-navy-900', hex: '#0F213D' },
  { name: 'Navy 700', token: '--wismu-navy-700', hex: '#214273' },
  { name: 'Navy 100', token: '--wismu-navy-100', hex: '#E7EDF5' },
  { name: 'Teal 900', token: '--wismu-teal-900', hex: '#0C3C40' },
  { name: 'Teal 700', token: '--wismu-teal-700', hex: '#0F6B72' },
  { name: 'Teal 500', token: '--wismu-teal-500', hex: '#1F9AA3' },
  { name: 'Teal 100', token: '--wismu-teal-100', hex: '#E2F2F3' },
  { name: 'Gold 800', token: '--wismu-gold-800', hex: '#7C5C19' },
  { name: 'Gold 600', token: '--wismu-gold-600', hex: '#B38728' },
  { name: 'Gold 500', token: '--wismu-gold-500', hex: '#C79C3F' },
  { name: 'Gold 100', token: '--wismu-gold-100', hex: '#F6EFE0' },
];

const SPACING_TOKENS = [
  { label: 'space-1', px: '4px', width: 'w-1' },
  { label: 'space-2', px: '8px', width: 'w-2' },
  { label: 'space-3', px: '12px', width: 'w-3' },
  { label: 'space-4', px: '16px', width: 'w-4' },
  { label: 'space-6', px: '24px', width: 'w-6' },
  { label: 'space-8', px: '32px', width: 'w-8' },
  { label: 'space-10', px: '40px', width: 'w-10' },
  { label: 'space-12', px: '48px', width: 'w-12' },
];

const RADIUS_TOKENS = [
  { label: 'radius-xs', px: '4px', cls: 'rounded-[var(--radius-xs)]' },
  { label: 'radius-sm', px: '6px', cls: 'rounded-[var(--radius-sm)]' },
  { label: 'radius-md', px: '8px', cls: 'rounded-[var(--radius-md)]' },
  { label: 'radius-lg', px: '12px', cls: 'rounded-[var(--radius-lg)]' },
  { label: 'radius-xl', px: '16px', cls: 'rounded-[var(--radius-xl)]' },
];

const SHADOW_TOKENS = [
  { label: 'shadow-xs', cls: 'shadow-[var(--shadow-xs)]' },
  { label: 'shadow-sm', cls: 'shadow-[var(--shadow-sm)]' },
  { label: 'shadow-md', cls: 'shadow-[var(--shadow-md)]' },
  { label: 'shadow-lg', cls: 'shadow-[var(--shadow-lg)]' },
];

export function DesignSystemPage({ onNavigate }: DesignSystemPageProps) {
  const { t, setLanguage } = usePreferences();
  const [activeTab, setActiveTab] = useState<'tokens' | 'controls' | 'feedback'>('tokens');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [progressValue, setProgressValue] = useState(65);
  const [demoLoading, setDemoLoading] = useState(false);
  const [sampleInput, setSampleInput] = useState('');
  const [sampleSelect, setSampleSelect] = useState('university');
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [lastInteraction, setLastInteraction] = useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Clipboard may be unavailable inside restricted iframes; still provide visual feedback
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1600);
  };

  const triggerDemoLoading = () => {
    setDemoLoading(true);
    setLastInteraction(t.common.loading);
    window.setTimeout(() => setDemoLoading(false), 900);
  };

  const isAlertVisible = (id: string) => !dismissedAlerts.includes(id);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>{t.common.phase1Label}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          {t.designSystem.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-[68ch] leading-relaxed">
          {t.designSystem.subtitle}
        </p>
      </header>

      <Tabs
        ariaLabel={t.designSystem.title}
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'tokens', label: t.designSystem.tabTokens },
          { id: 'controls', label: t.designSystem.tabControls },
          { id: 'feedback', label: t.designSystem.tabFeedback },
        ]}
      />

      {activeTab === 'tokens' && (
        <div className="space-y-8">
          {/* Colour Palette */}
          <Card>
            <CardHeader>
              <CardTitle>{t.designSystem.colorsTitle}</CardTitle>
              <CardDescription>{t.designSystem.colorsDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                {COLOR_SWATCHES.map((swatch) => {
                  const isCopied = copiedHex === swatch.hex;
                  return (
                    <button
                      key={swatch.token}
                      type="button"
                      onClick={() => handleCopyHex(swatch.hex)}
                      className="group flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-start hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                    >
                      <span
                        className="block h-14 w-full border-b border-[var(--border-subtle)]"
                        style={{ backgroundColor: swatch.hex }}
                        aria-hidden="true"
                      />
                      <span className="p-2.5 flex items-center justify-between gap-2 w-full">
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-[var(--text-primary)] truncate">
                            {swatch.name}
                          </span>
                          <span className="block text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                            {isCopied ? t.common.copied : swatch.hex}
                          </span>
                        </span>
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--status-success-fg)]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Typography Scale */}
          <Card>
            <CardHeader>
              <CardTitle>{t.designSystem.typographyTitle}</CardTitle>
              <CardDescription>{t.designSystem.typographyDescription}</CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-[var(--border-subtle)]">
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <span className="text-[2rem] font-semibold tracking-[-0.025em] leading-tight text-[var(--text-primary)]">
                  Display · 32px
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">Plus Jakarta Sans · 600</span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <span className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  Heading 1 · 24px
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">Plus Jakarta Sans · 600</span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <span className="text-lg font-semibold text-[var(--text-primary)]">
                  Heading 2 · 18px
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">Plus Jakarta Sans · 600</span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <span className="font-serif italic text-base text-[var(--brand-accent)]">
                  {t.brand.tagline}
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">Source Serif 4 · 400</span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <span className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  Body · 15px — Readable institutional prose with balanced line height.
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">15px / 1.65</span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <span className="font-mono tabular-nums text-xs text-[var(--text-muted)]">
                  --wismu-navy-900 · 0123456789 · /learning-architect
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">IBM Plex Mono</span>
              </div>
            </CardContent>
          </Card>

          {/* Spacing, Radii, Shadows */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.designSystem.spacingTitle}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {SPACING_TOKENS.map((item) => (
                  <div key={item.label} className="flex items-center gap-4">
                    <span className="w-20 font-mono text-xs text-[var(--text-muted)] shrink-0">
                      {item.label}
                    </span>
                    <div className={`h-3 rounded-sm bg-[var(--brand-secondary)] ${item.width}`} />
                    <span className="font-mono tabular-nums text-xs text-[var(--text-secondary)]">
                      {item.px}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t.designSystem.radiiTitle}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                {RADIUS_TOKENS.map((item) => (
                  <div key={item.label} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`h-14 w-14 border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] ${item.cls}`}
                    />
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {item.px}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t.designSystem.shadowsTitle}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-5">
              {SHADOW_TOKENS.map((item) => (
                <div
                  key={item.label}
                  className={`flex h-20 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-secondary)] ${item.cls}`}
                >
                  {item.label}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'controls' && (
        <div className="space-y-6">
          {/* Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>{t.designSystem.buttonsTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" onClick={() => setLastInteraction('Primary')}>
                  Primary
                </Button>
                <Button variant="teal" onClick={() => setLastInteraction('Teal')}>
                  Teal
                </Button>
                <Button variant="secondary" onClick={() => setLastInteraction('Secondary')}>
                  Secondary
                </Button>
                <Button variant="outline" onClick={() => setLastInteraction('Outline')}>
                  Outline
                </Button>
                <Button variant="ghost" onClick={() => setLastInteraction('Ghost')}>
                  Ghost
                </Button>
                <Button variant="danger" onClick={() => setLastInteraction('Danger')}>
                  Danger
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <Button size="sm" variant="primary" onClick={() => setLastInteraction('Small')}>
                  Small
                </Button>
                <Button size="md" variant="primary" onClick={() => setLastInteraction('Medium')}>
                  Medium
                </Button>
                <Button size="lg" variant="primary" onClick={() => setLastInteraction('Large')}>
                  Large
                </Button>
                <Button
                  size="md"
                  variant="outline"
                  loading={demoLoading}
                  onClick={triggerDemoLoading}
                >
                  {demoLoading ? t.common.loading : 'Test Loading'}
                </Button>
              </div>
              {lastInteraction && (
                <p className="text-xs text-[var(--text-muted)]">
                  {t.designSystem.lastActionPrefix}{' '}
                  <span className="font-semibold text-[var(--text-primary)]">{lastInteraction}</span>
                </p>
              )}
            </CardContent>
          </Card>

          {/* Inputs & Select */}
          <Card>
            <CardHeader>
              <CardTitle>{t.designSystem.inputsTitle}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label={t.designSystem.sampleInputLabel}
                placeholder={t.designSystem.sampleInputPlaceholder}
                helperText={t.designSystem.sampleInputHelper}
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
                startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              />
              <Input
                label={t.designSystem.sampleErrorLabel}
                defaultValue=""
                placeholder={t.designSystem.sampleInputPlaceholder}
                error={t.designSystem.sampleErrorText}
              />
              <Select
                label={t.designSystem.sampleSelectLabel}
                placeholder={t.designSystem.sampleSelectPlaceholder}
                value={sampleSelect}
                onChange={(e) => setSampleSelect(e.target.value)}
                options={[
                  { value: 'university', label: 'Higher Education / University' },
                  { value: 'k12', label: 'School / Secondary Education' },
                  { value: 'corporate', label: 'Corporate & Executive Training' },
                  { value: 'consultancy', label: 'Instructional Design Consultancy' },
                ]}
              />
              <Textarea
                label={t.designSystem.sampleTextareaLabel}
                placeholder={t.designSystem.sampleTextareaPlaceholder}
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Modal, Dropdown, Tooltip */}
          <Card>
            <CardHeader>
              <CardTitle>{t.designSystem.overlaysTitle}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-4">
              <Button variant="primary" onClick={() => setModalOpen(true)}>
                {t.designSystem.openModalBtn}
              </Button>

              <Dropdown
                align="start"
                trigger={({ toggle }) => (
                  <Button
                    variant="outline"
                    onClick={toggle}
                    endIcon={<ChevronDown className="h-4 w-4" aria-hidden="true" />}
                  >
                    {t.designSystem.dropdownDemoBtn}
                  </Button>
                )}
              >
                {({ close }) => (
                  <>
                    <DropdownItem
                      onClick={() => {
                        onNavigate('overview');
                        close();
                      }}
                    >
                      {t.designSystem.dropdownOption1}
                    </DropdownItem>
                    <DropdownItem
                      icon={<Settings className="h-4 w-4" aria-hidden="true" />}
                      onClick={() => {
                        onNavigate('settings');
                        close();
                      }}
                    >
                      {t.designSystem.dropdownOption2}
                    </DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem
                      onClick={() => {
                        setLanguage('ar');
                        close();
                      }}
                    >
                      {t.designSystem.dropdownOption3}
                    </DropdownItem>
                  </>
                )}
              </Dropdown>

              <Tooltip content={t.designSystem.tooltipDemoContent} position="top">
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] px-3.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.designSystem.tooltipDemoLabel}</span>
                </button>
              </Tooltip>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="space-y-6">
          {/* Badges */}
          <Card>
            <CardHeader>
              <CardTitle>Badges</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2.5">
              <Badge variant="neutral">Neutral</Badge>
              <Badge variant="navy">Navy</Badge>
              <Badge variant="teal">Teal</Badge>
              <Badge variant="gold">Gold</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="success">{t.common.implemented}</Badge>
              <Badge variant="warning">{t.common.planned}</Badge>
              <Badge variant="error">Error</Badge>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card>
            <div className="flex items-center justify-between gap-4">
              <CardTitle>{t.designSystem.alertsTitle}</CardTitle>
              {dismissedAlerts.length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDismissedAlerts([])}
                >
                  {t.common.reset}
                </Button>
              )}
            </div>
            <CardContent className="space-y-3">
              {isAlertVisible('info') && (
                <Alert
                  variant="info"
                  title={t.designSystem.alertInfoTitle}
                  dismissLabel={t.common.dismiss}
                  onDismiss={() => setDismissedAlerts((prev) => [...prev, 'info'])}
                >
                  {t.designSystem.alertInfoBody}
                </Alert>
              )}
              {isAlertVisible('success') && (
                <Alert
                  variant="success"
                  title={t.designSystem.alertSuccessTitle}
                  dismissLabel={t.common.dismiss}
                  onDismiss={() => setDismissedAlerts((prev) => [...prev, 'success'])}
                >
                  {t.designSystem.alertSuccessBody}
                </Alert>
              )}
              {isAlertVisible('warning') && (
                <Alert
                  variant="warning"
                  title={t.designSystem.alertWarningTitle}
                  dismissLabel={t.common.dismiss}
                  onDismiss={() => setDismissedAlerts((prev) => [...prev, 'warning'])}
                >
                  {t.designSystem.alertWarningBody}
                </Alert>
              )}
              {isAlertVisible('error') && (
                <Alert
                  variant="error"
                  title={t.designSystem.alertErrorTitle}
                  dismissLabel={t.common.dismiss}
                  onDismiss={() => setDismissedAlerts((prev) => [...prev, 'error'])}
                >
                  {t.designSystem.alertErrorBody}
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Progress */}
          <Card>
            <CardHeader>
              <CardTitle>{t.designSystem.progressTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <ProgressBar
                  value={progressValue}
                  label={t.designSystem.progressLabel}
                  showValue
                  tone="teal"
                />
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <ProgressRing value={progressValue} label={t.common.phase1Label} />
                  <div className="flex items-center gap-2">
                    {[0, 35, 65, 100].map((val) => (
                      <Button
                        key={val}
                        size="sm"
                        variant={progressValue === val ? 'teal' : 'outline'}
                        onClick={() => setProgressValue(val)}
                      >
                        <span className="font-mono tabular-nums">{val}%</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skeletons */}
          <Card>
            <div className="flex items-center justify-between gap-4">
              <CardTitle>{t.designSystem.skeletonTitle}</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowSkeleton((prev) => !prev)}
              >
                {showSkeleton ? t.designSystem.hideSkeleton : t.designSystem.showSkeleton}
              </Button>
            </div>
            <CardContent>
              {showSkeleton ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card padding="sm">
                    <CardTitle>{t.overview.pillar1Title}</CardTitle>
                    <CardDescription className="mt-1.5">
                      {t.overview.pillar1Summary}
                    </CardDescription>
                  </Card>
                  <Card padding="sm">
                    <CardTitle>{t.overview.pillar2Title}</CardTitle>
                    <CardDescription className="mt-1.5">
                      {t.overview.pillar2Summary}
                    </CardDescription>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Empty state */}
          <EmptyState
            icon={<Layers className="h-6 w-6" aria-hidden="true" />}
            title={t.designSystem.emptyDemoTitle}
            description={t.designSystem.emptyDemoBody}
            action={
              <Button variant="secondary" size="sm" onClick={() => onNavigate('overview')}>
                {t.designSystem.emptyDemoAction}
              </Button>
            }
          />
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.designSystem.modalDemoTitle}
        description={t.common.phase1Label}
        closeLabel={t.common.close}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              {t.common.close}
            </Button>
          </>
        }
      >
        <p>{t.designSystem.modalDemoBody}</p>
      </Modal>
    </div>
  );
}
