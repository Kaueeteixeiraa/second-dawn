// Public entry for signing in, guarded by allowed browser origin, size and database rate limits.
const url = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const authKey = Deno.env.get("SUPABASE_ANON_KEY");
const scopes = new Set((Deno.env.get("SECOND_DAWN_ALLOWED_ORIGINS") || "https://kaueeteixeiraa.github.io").split(",").map(s => s.trim()).filter(Boolean));
const generic = { error: "invalid_credentials" };
function respond(body: object, status: number, origin?: string) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type": "application/json", "Cache-Control": "no-store", "Vary": "Origin",
    ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
  }});
}
async function jsonBody(req: Request):Promise<Record<string,unknown>|null>{
  if(!req.body||!req.headers.get("content-type")?.startsWith("application/json"))return null;
  const reader=req.body.getReader(), decoder=new TextDecoder("utf-8",{fatal:true});
  let raw="",count=0;
  try{
    for(;;){
      const {done,value}=await reader.read();if(done)break;
      count+=value.byteLength;if(count>2048){await reader.cancel();return null;}
      raw+=decoder.decode(value,{stream:true});
    }
    raw+=decoder.decode();
    const parsed=JSON.parse(raw);
    return parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:null;
  }catch{return null;}finally{reader.releaseLock();}
}
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  if (!scopes.has(origin)) return respond(generic, 403);
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers:{
    "Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS",
    "Access-Control-Allow-Headers":"content-type, apikey, authorization, x-client-info",
    "Access-Control-Max-Age":"600","Vary":"Origin",
  }});
  if (req.method !== "POST") return respond(generic,405,origin);
  if (!url || !serviceKey || !authKey) return respond({ error:"unavailable" },503,origin);
  const data=await jsonBody(req);
  const username = typeof data?.username === "string" ? data.username.trim().normalize("NFC") : "";
  const password = typeof data?.password === "string" ? data.password : "";
  if (!/^[\p{L}\p{N}._-]{3,24}$/u.test(username)||password.length<1||password.length>128) return respond(generic,401,origin);
  const rpc=(name:string)=>fetch(`${url}/rest/v1/rpc/${name}`,{
    method:"POST",headers:{apikey:serviceKey,Authorization:`Bearer ${serviceKey}`,"Content-Type":"application/json"},
    body:JSON.stringify({p_username:username}),signal:AbortSignal.timeout(6500),
  });
  try {
    const gate=await rpc("second_dawn_username_gate");
    if(!gate.ok)return respond({error:"unavailable"},503,origin);
    if(!await gate.json())return respond({error:"rate_limit"},429,origin);
    const resolve=await rpc("second_dawn_resolve_username");
    if(!resolve.ok)return respond({error:"unavailable"},503,origin);
    const email=await resolve.json();
    // Run the same password endpoint for unknown identifiers, returning no account metadata.
    const known=typeof email==="string"&&email.includes("@");
    const real=await fetch(`${url}/auth/v1/token?grant_type=password`,{
      method:"POST",headers:{apikey:authKey,"Content-Type":"application/json"},
      body:JSON.stringify({email:known?email:"second-dawn-no-account@example.invalid",password}),
      signal:AbortSignal.timeout(6500),
    });
    if(!known||!real.ok)return real.status===429?respond({error:"rate_limit"},429,origin):respond(generic,401,origin);
    const session=await real.json();
    if(typeof session.access_token!=="string"||typeof session.refresh_token!=="string")return respond({error:"unavailable"},503,origin);
    return respond({access_token:session.access_token,refresh_token:session.refresh_token},200,origin);
  } catch{return respond({error:"unavailable"},503,origin);}
});
