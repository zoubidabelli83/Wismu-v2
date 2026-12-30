import { Check, RotateCcw, Sparkles, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/index.ts';
import { pickText } from './studioHelpers.ts';

interface AiProposalPanelProps {
  title: string;
  model?: string;
  applying?: boolean;
  onAccept: () => void;
  onDiscard: () => void;
  onRegenerate?: () => void;
  children: ReactNode;
}

export function AiProposalPanel({
  title,
  model,
  applying = false,
  onAccept,
  onDiscard,
  onRegenerate,
  children,
}: AiProposalPanelProps) {
  const { language } = usePreferences();

  return (
    <Card className="border-[var(--brand-secondary)]/50 bg-[var(--bg-surface-subtle)]/60">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--brand-secondary)]" aria-hidden="true" />
              <CardTitle className="text-base">{title}</CardTitle>
              <Badge variant="warning">
                {pickText(language, {
                  en: 'Proposal — review required',
                  fr: 'Proposition — validation requise',
                  ar: 'مقترح — بانتظار الاعتماد',
                })}
              </Badge>
            </div>
            <CardDescription>
              {pickText(language, {
                en: 'This AI proposal has not been saved or validated. Review the details before accepting.',
                fr: 'Cette proposition IA n’est ni enregistrée ni validée. Vérifiez-la avant de l’appliquer.',
                ar: 'هذا المقترح غير محفوظ وغير مُتحقّق بعد. راجع التفاصيل قبل اعتماده.',
              })}
              {model ? ` (${model})` : ''}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
        <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDiscard}
            disabled={applying}
            startIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {pickText(language, { en: 'Discard', fr: 'Rejeter', ar: 'استبعاد' })}
          </Button>
          {onRegenerate && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRegenerate}
              disabled={applying}
              startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {pickText(language, { en: 'Regenerate', fr: 'Régénérer', ar: 'إعادة التوليد' })}
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onAccept}
            disabled={applying}
            startIcon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {applying
              ? pickText(language, { en: 'Applying...', fr: 'Application…', ar: 'جارٍ الاعتماد...' })
              : pickText(language, {
                  en: 'Accept & Apply',
                  fr: 'Accepter et appliquer',
                  ar: 'اعتماد وتطبيق',
                })}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
