// Read-only protocol evidence sampler. No database, keys, tool execution,
// redirects, or discovered destinations. Uses the production guarded transport.
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { controlledFetch, NetworkError } from "../src/lib/network";
import { z } from "zod";
const approval = z.object({profileId:z.string().regex(/^[a-z0-9-]+$/),deploymentId:z.string(),endpoint:z.string().url()});
const approved = z.array(approval).max(50).parse(JSON.parse(await fs.readFile("curation/approved-endpoints.json","utf8")));
const rows = await Promise.all(approved.map(async a => {
  const p = JSON.parse(await fs.readFile("curation/profiles/"+a.profileId+".json","utf8"));
  if (!p.deployments.some((d:{id:string;endpoint:string;transport:string}) => d.id===a.deploymentId && d.endpoint===a.endpoint && d.transport==="streamable-http")) throw Error("approval does not match profile");
  const started = new Date(), controller = new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  const client = new Client({name:"basic-public-evidence-sampler",version:"1.0.0"},{capabilities:{}});
  const fetcher=controlledFetch([a.endpoint],controller.signal);
  let guardFailure:string|undefined, status:number|undefined, outcome="failed", finding="Connection or initialization failed inside the controlled policy.", tools:unknown[] = [], fingerprint:string|null=null;
  try {
    const transport = new StreamableHTTPClientTransport(new URL(a.endpoint),{fetch:async (input,init)=>{
      try {
        const r=await fetcher(input,init);
        if(r.status>=400)status=r.status;
        return r;
      } catch(error) {
        guardFailure=error instanceof NetworkError ? error.code : "transport-or-dns-error";
        throw error;
      }
    }});
    await client.connect(transport,{timeout:20000,signal:controller.signal});
    outcome="initialized"; finding="MCP initialized but listing did not complete.";
    const seen=new Set<string>();let cursor:string|undefined;
    for(let page=0;page<5;page++){
      const response=await client.listTools(cursor?{cursor}:{},{timeout:20000,signal:controller.signal});
      tools.push(...response.tools);
      if(tools.length>200 || Buffer.byteLength(JSON.stringify(tools))>2097152)throw Error("schema limit");
      cursor=response.nextCursor;
      if(!cursor)break;
      if(seen.has(cursor))throw Error("repeated cursor");
      seen.add(cursor);
    }
    if(cursor)throw Error("page limit");
    outcome="tools-listed";fingerprint=createHash("sha256").update(JSON.stringify(tools)).digest("hex");
    finding="MCP initialized; "+tools.length+" tool schemas listed. No tools executed.";
  } catch {
    tools=[];fingerprint=null;
    if(status===401||status===403){outcome="auth-required";finding="Endpoint returned HTTP "+status+"; no credentials sent.";}
  } finally {clearTimeout(timer);controller.abort();await client.close().catch(()=>{});}
  return {profile_id:a.profileId,deployment_id:a.deploymentId,target:a.endpoint,version:p.version,started_at:started.toISOString(),duration_ms:Date.now()-started.getTime(),outcome,fingerprint,findings:finding,tool_count:tools.length,guard_failure:guardFailure??null,http_status:status??null};
}));
console.log(JSON.stringify({scope:"Exact curated anonymous MCP endpoints; initialize and list only; no credentials or tools executed.",attempts:rows},null,2));
