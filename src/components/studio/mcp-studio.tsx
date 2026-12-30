"use client";

import { useState } from "react";
import { Network, Play, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { getMcpProtocolToolName, MCP_TOOLS, validateAndExecuteMcp, type McpToolRequest } from "@/lib/studio/mcp";

export function McpStudio() {
  const [toolId, setToolId] = useState<McpToolRequest["id"]>("calculator");
  const [policy, setPolicy] = useState<Record<string, boolean>>({ calculator: true, document_search: true, security_logs: true, database_query: true, system_health: true });
  const [approval, setApproval] = useState(true);
  const [args, setArgs] = useState("{}");
  const [run, setRun] = useState<ReturnType<typeof validateAndExecuteMcp> | null>(null);
  const [protocolMode, setProtocolMode] = useState<"simulated" | "real">("simulated");
  const [protocolEvents, setProtocolEvents] = useState<string[]>([]);
  const [realResult, setRealResult] = useState<string>("");

  function execute() {
    if (protocolMode === "real") {
      void executeRealProtocol();
      return;
    }
    let parsedArgs: Record<string, unknown>;
    try {
      parsedArgs = JSON.parse(args);
    } catch {
      setRun({ decision: "deny", result: null, error: "Arguments must be valid JSON." });
      return;
    }
    setRun(validateAndExecuteMcp({ id: toolId, args: parsedArgs }, policy, approval));
  }

  const tool = MCP_TOOLS.find((item) => item.id === toolId)!;

  async function executeRealProtocol() {
    setProtocolEvents([]);
    setRealResult("");
    if (!policy[toolId]) {
      setRealResult("Tool denied by the demonstration policy.");
      return;
    }
    const toolName = getMcpProtocolToolName(toolId);
    if (!toolName) {
      setRealResult("Educational database is available in simulated mode only.");
      return;
    }
    try {
      let approvalHeader: Record<string, string> = {};
      if (toolName === "security_logs" || toolName === "system_health") {
        if (!approval) {
          setRealResult("Demonstration approval is required for this protocol tool.");
          return;
        }
        const approvalResponse = await fetch("/api/mcp/approval", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ toolName }),
        });
        const approvalData = await approvalResponse.json();
        if (!approvalResponse.ok) throw new Error(approvalData.error || "MCP approval failed.");
        approvalHeader = { "x-mcp-approval": approvalData.approvalId };
      }
      const transport = new StreamableHTTPClientTransport(new URL("/api/mcp", window.location.origin), {
        requestInit: { headers: approvalHeader },
      });
      const client = new Client({ name: "secureai-browser-client", version: "1.0.0" });
      setProtocolEvents((events) => [...events, "initialize"]);
      await client.connect(transport);
      setProtocolEvents((events) => [...events, "initialized"]);
      const tools = await client.listTools();
      setProtocolEvents((events) => [...events, `tools/list: ${tools.tools.map((item) => item.name).join(", ")}`]);
      let protocolArgs: Record<string, unknown>;
      try {
        protocolArgs = JSON.parse(args);
      } catch {
        setRealResult("Arguments must be valid JSON.");
        await client.close();
        return;
      }
      const response = await client.callTool({ name: toolName, arguments: protocolArgs });
      setProtocolEvents((events) => [...events, `tools/call: ${toolName}`]);
      setRealResult(JSON.stringify(response, null, 2));
      await client.close();
      setProtocolEvents((events) => [...events, "client closed"]);
    } catch (error) {
      setProtocolEvents((events) => [...events, "protocol error"]);
      setRealResult(error instanceof Error ? error.message : "MCP protocol request failed.");
    }
  }

  return (
    <>
      <PageHeader href="/studio/mcp" description="Controlled MCP tool demonstrations using synthetic data; approval tokens are self-issued demo gates, not authenticated authorization." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Execution mode</CardTitle><CardDescription>Protocol mode uses the official MCP SDK with this application&apos;s synthetic tools. Permission switches are local demo controls; approval tokens are self-issued and authorize no consequential action.</CardDescription></CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              <Button type="button" variant={protocolMode === "simulated" ? "default" : "outline"} onClick={() => setProtocolMode("simulated")}>Simulated</Button>
              <Button type="button" variant={protocolMode === "real" ? "default" : "outline"} onClick={() => setProtocolMode("real")}>Real protocol</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Network className="size-4 text-brand" aria-hidden /> MCP architecture</CardTitle><CardDescription>Host → client → approved educational server → controlled tool.</CardDescription></CardHeader>
            <CardContent><ol className="grid gap-2 sm:grid-cols-4">{["Host", "MCP client", "Educational server", "Allowlisted tool"].map((item, index) => <li key={item} className="rounded-md border bg-muted/30 p-3 text-sm font-medium">{index + 1}. {item}</li>)}</ol></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Tool permissions</CardTitle></CardHeader>
            <CardContent className="space-y-2">{MCP_TOOLS.map((item) => <div key={item.id} className="flex items-center justify-between rounded-md border p-3"><div><p className="text-sm font-medium">{item.name}</p><p className="text-xs text-muted-foreground">{item.risk} risk · {item.approvedArgs.join(", ")}</p></div><Switch aria-label={`Allow ${item.name}`} checked={!!policy[item.id]} onCheckedChange={(checked) => setPolicy({ ...policy, [item.id]: checked })} /></div>)}</CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="size-4 text-brand" aria-hidden /> Controlled request</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1"><Label htmlFor="mcp-tool">Tool</Label><select id="mcp-tool" value={toolId} onChange={(event) => setToolId(event.target.value as McpToolRequest["id"])} className="h-9 w-full rounded-md border px-3 text-sm">{MCP_TOOLS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
            <p className="text-xs text-muted-foreground">{tool.description}</p>
            <div className="space-y-1"><Label htmlFor="mcp-args">Validated arguments JSON</Label><textarea id="mcp-args" value={args} onChange={(event) => setArgs(event.target.value)} rows={5} className="w-full rounded-md border px-3 py-2 font-mono text-xs" /></div>
            <div className="flex items-center justify-between rounded-md border p-3"><Label htmlFor="mcp-approval">Demonstration approval confirmed</Label><Switch id="mcp-approval" checked={approval} onCheckedChange={setApproval} /></div>
            <Button onClick={execute}><Play aria-hidden /> Execute tool</Button>
            {protocolMode === "real" && <div className="rounded-md border p-3"><p className="text-xs font-medium uppercase text-muted-foreground">Protocol events</p><ol className="mt-2 space-y-1 text-xs">{protocolEvents.map((event, index) => <li key={`${event}-${index}`}>{event}</li>)}</ol>{realResult && <pre className="mt-2 overflow-auto text-xs">{realResult}</pre>}</div>}
            {run && <div role="status" className={`rounded-md border p-3 ${run.decision === "allow" ? "border-success/40" : "border-destructive/40"}`}><p className="text-sm font-medium">{run.decision === "allow" ? "Allowed" : "Denied"}</p>{run.error && <p className="mt-1 text-xs text-destructive">{run.error}</p>}{run.result && <pre className="mt-2 overflow-auto text-xs">{JSON.stringify(run.result, null, 2)}</pre>}</div>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
