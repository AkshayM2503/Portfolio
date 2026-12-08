import { FlaskConical } from "lucide-react";
import type { ReactNode } from "react";

export function DataSourceNotice({ children }: { children: ReactNode }) {
  return (
    <p
      data-testid="demo-data-source-notice"
      className="flex gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs leading-6 text-muted-foreground sm:text-sm"
    >
      <FlaskConical aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
      <span>{children}</span>
    </p>
  );
}