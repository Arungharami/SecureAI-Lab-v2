"use client";

import { Download, Trash } from "lucide-react";
import { downloadText } from "@/components/common/download";
import { EmptyState, LoadingState, Notice } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { auditStore, useAuditState } from "@/lib/audit/store";
import { csvField } from "@/lib/ta/hours";
import { formatDateTime } from "@/lib/time";

export function AuditView() {
  const [state] = useAuditState();
  if (!state) return <LoadingState />;
  const events = state.events;
  return (
    <div className="space-y-4">
      <Notice title="Local events only">
        These events were recorded in this browser for the demonstration. They are not a server audit log, cannot be relied on as evidence,
        and anyone with access to this browser can clear them.
      </Notice>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={!events.length}
          onClick={() =>
            downloadText(
              "secureai-lab-local-audit.csv",
              ["time,area,action,detail", ...events.map((e) => [e.at, e.area, e.action, e.detail].map(csvField).join(","))].join("\n"),
              "text/csv",
            )
          }
        >
          <Download aria-hidden /> Export CSV
        </Button>
        <Button variant="ghost" disabled={!events.length} onClick={() => auditStore.reset()}>
          <Trash aria-hidden /> Clear
        </Button>
      </div>
      {events.length === 0 ? (
        <EmptyState title="No events yet">Settings changes, data resets, report exports and demo approval decisions appear here.</EmptyState>
      ) : (
        <Card>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="whitespace-nowrap tabular-nums">{formatDateTime(e.at)}</TableCell>
                    <TableCell>{e.area}</TableCell>
                    <TableCell>{e.action}</TableCell>
                    <TableCell className="text-muted-foreground">{e.detail}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
