import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PERMISSIONS, PERMISSION_LABELS, ROLES, can, isDemoRole } from "@/lib/auth/permissions";

export const metadata: Metadata = { title: "Permissions" };

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader href="/admin/permissions" />
      <p className="max-w-3xl text-sm text-muted-foreground">
        Generated from the permission model the server enforces. Demo roles exist only in the public demonstration and grant nothing on the
        server. Real roles require a server-verified session, which is disabled in v1.0.0. No role can finalize grades: grades are recorded in
        Canvas only.
      </p>
      <Card>
        <CardContent className="overflow-x-auto">
          <Table>
            <caption className="sr-only">Permissions granted to each role</caption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Permission</TableHead>
                {ROLES.map((r) => (
                  <TableHead key={r} scope="col" className="text-center">
                    {r}
                    {isDemoRole(r) ? "" : " *"}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PERMISSIONS.map((p) => (
                <TableRow key={p}>
                  <TableHead scope="row" className="font-normal">
                    <code className="text-xs">{p}</code>
                    <span className="block text-xs text-muted-foreground">{PERMISSION_LABELS[p]}</span>
                  </TableHead>
                  {ROLES.map((r) => (
                    <TableCell key={r} className="text-center">
                      {can(r, p) ? (
                        <Check className="mx-auto size-4 text-success" aria-label="Granted" />
                      ) : (
                        <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="Not granted" />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">* Real role: requires an authenticated, server-verified session (not available in v1.0.0).</p>
    </div>
  );
}
