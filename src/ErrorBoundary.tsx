import { Component, type ErrorInfo, type ReactNode } from "react";
import { supabase } from "./lib/supabase";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export default class ErrorBoundary extends Component<Props,State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Testly UI error", error, info.componentStack);
    const client=supabase;
    if(client){
      void client.auth.getUser().then(({data})=>{
        if(data.user) return client.from("platform_error_logs").insert({user_id:data.user.id,message:error.message||"React rendering error",stack:(error.stack||"")+"\\n"+(info.componentStack||""),page:window.location.pathname});
        return null;
      }).catch(reportError=>console.warn("Could not report Testly UI error",reportError));
    }
  }
  render() {
    if (this.state.hasError) {
      return <main dir="rtl" style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f7f8fc",fontFamily:"Arial,sans-serif"}}>
        <section style={{maxWidth:480,textAlign:"center",background:"#fff",padding:32,borderRadius:20,boxShadow:"0 16px 50px #202b4814"}}>
          <h1 style={{color:"#252b50"}}>حصل خطأ غير متوقع</h1>
          <p style={{color:"#69738b",lineHeight:1.9}}>تم إيقاف الجزء المتأثر لحماية بياناتك. حدّث الصفحة وحاول مرة أخرى.</p>
          <button onClick={()=>window.location.reload()} style={{border:0,borderRadius:10,padding:"12px 24px",background:"#5b55d9",color:"#fff",fontWeight:700,cursor:"pointer"}}>إعادة تحميل Testly</button>
        </section>
      </main>;
    }
    return this.props.children;
  }
}
