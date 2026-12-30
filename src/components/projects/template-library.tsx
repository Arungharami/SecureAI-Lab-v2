"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { downloadText } from "@/components/common/download";
import { buildTemplateReadme, PROJECT_TEMPLATES } from "@/lib/projects/templates";

export function TemplateLibrary() {
  function download(templateId: string) {
    const template = PROJECT_TEMPLATES.find((item) => item.id === templateId);
    if (!template) return;
    const basename = template.id;
    downloadText(`${basename}-README.md`, buildTemplateReadme(template), "text/markdown");
    downloadText(`${basename}-project.json`, JSON.stringify({
      app: "secureai-cyber-defense-copilot",
      format: 1,
      templateId: template.id,
      name: template.title,
      executionMode: "demonstration",
      syntheticDataset: template.syntheticDataset,
      securityControls: template.securityControls,
      source: template.source,
      executionStatus: "Learning scaffold only; not an executable project. No package manifest or automated tests are included.",
      secretsIncluded: false,
    }, null, 2), "application/json");
  }

  return (
    <section aria-labelledby="template-library-heading" className="space-y-3">
      <div>
        <h2 id="template-library-heading" className="text-lg font-semibold">Credential-free project templates</h2>
        <p className="text-sm text-muted-foreground">Download a README and starter project manifest. Live provider setup remains a separate, authorized step.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {PROJECT_TEMPLATES.map((template) => (
          <Card key={template.id}>
            <CardHeader>
              <CardTitle className="text-base">{template.title}</CardTitle>
              <CardDescription>{template.objective}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-xs text-muted-foreground">{template.syntheticDataset}</p>
              <Button type="button" variant="outline" size="sm" onClick={() => download(template.id)}>
                <Download aria-hidden /> Download files
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
