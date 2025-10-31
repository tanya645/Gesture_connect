import { Button } from "@/components/ui/button";
import type { Template } from "@shared/schema";

interface TemplateButtonProps {
  template: Template;
  onClick: (template: Template) => void;
}

export function TemplateButton({ template, onClick }: TemplateButtonProps) {
  return (
    <Button
      variant="outline"
      className="min-h-28 md:min-h-32 flex flex-col items-center justify-center gap-2 rounded-2xl shadow-lg hover:shadow-xl transition-all p-4"
      onClick={() => onClick(template)}
      data-testid={`button-template-${template.id}`}
    >
      <span className="text-5xl md:text-6xl" role="img" aria-label={template.label}>
        {template.emoji}
      </span>
      <span className="text-lg md:text-xl font-semibold text-center">
        {template.label}
      </span>
    </Button>
  );
}
