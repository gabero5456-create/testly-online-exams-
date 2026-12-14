import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpLeft, BookOpen, CheckCircle2, ChevronLeft, Clock3, GraduationCap, LayoutDashboard, LogIn, LogOut, Menu, Search, ShieldCheck, Sparkles, Target, Trophy, UserRound, X } from "lucide-react";
import { isSupabaseConfigured, supabase, type Exam, type Question, type Subject } from "./lib/supabase";

type User = { id: string; email?: string };
type View = "home" | "exams" | "dashboard" | "profile" | "admin";
const fallbackSubjects: Subject[] = [
  {id:"math",name:"الرياضيات",slug:"math",color:"indigo"},
  {id:"science",name:"العلوم",slug:"science",color:"cyan"},
  {id:"arabic",name:"اللغة العربية",slug:"arabic",color:"violet"}
];
const fallbackExams: Exam[] = [
  {id:"demo-math",subject_id:"math",title:"تحدي أساسيات الرياضيات",description:"اختبار تدريبي سريع في العمليات الحسابية والجبر.",grade:"الصف الأول الثانوي",duration_minutes:20,total_points:4,subjects:{name:"الرياضيات"}},
  {id:"demo-science",subject_id:"science",title:"رحلة في عالم العلوم",description:"راجع معلوماتك الأساسية في العلوم.",grade:"الصف الثاني الإعدادي",duration_minutes:15,total_points:3,subjects:{name:"العلوم"}},
  {id:"demo-arabic",subject_id:"arabic",title:"قواعد اللغة العربية",description:"اختبر فهمك للنحو والقواعد.",grade:"الصف الثالث الإعدادي",duration_minutes:15,total_points:2,subjects:{name:"اللغة العربية"}}
];
const demoQuestions: Record<string, Question[]> = {
  "demo-math":[
    {id:"m1",exam_id:"demo-math",body:"ما ناتج ١٢ × ٨؟",options:[{id:"a",text:"٨٦"},{id:"b",text:"٩٦"},{id:"c",text:"١٠٦"},{id:"d",text:"٨٨"}],points:1,position:1},
    {id:"m2",exam_id:"demo-math",body:"إذا كان س + ٧ = ١٥، فما قيمة س؟",options:[{id:"a",text:"٦"},{id:"b",text:"٧"},{id:"c",text:"٨"},{id:"d",text:"٩"}],points:1,position:2},
    {id:"m3",exam_id:"demo-math",body:"مجموع زوايا المثلث يساوي؟",options:[{id:"a",text:"٩٠°"},{id:"b",text:"١٨٠°"},{id:"c",text:"٢٧٠°"},{id:"d",text:"٣٦٠°"}],points:1,position:3},
    {id:"m4",exam_id:"demo-math",body:"ما قيمة ٣² + ٤²؟",options:[{id:"a",text:"١٢"},{id:"b",text:"١٦"},{id:"c",text:"٢٥"},{id:"d",text:"٤٩"}],points:1,position:4}
  ],
  "demo-science":[
    {id:"s1",exam_id:"demo-science",body:"ما العضو المسؤول عن ضخ الدم في جسم الإنسان؟",options:[{id:"a",text:"الرئة"},{id:"b",text:"القلب"},{id:"c",text:"الكبد"},{id:"d",text:"المعدة"}],points:1,position:1},
    {id:"s2",exam_id:"demo-science",body:"ما الكوكب المعروف بالكوكب الأحمر؟",options:[{id:"a",text:"الزهرة"},{id:"b",text:"المشتري"},{id:"c",text:"المريخ"},{id:"d",text:"عطارد"}],points:1,position:2},
    {id:"s3",exam_id:"demo-science",body:"في أي حالة تكون جزيئات المادة متقاربة جدًا؟",options:[{id:"a",text:"الغازية"},{id:"b",text:"السائلة"},{id:"c",text:"الصلبة"},{id:"d",text:"البلازما"}],points:1,position:3}
  ],
  "demo-arabic":[
    {id:"a1",exam_id:"demo-arabic",body:"ما علامة رفع المبتدأ المفرد؟",options:[{id:"a",text:"الفتحة"},{id:"b",text:"الضمة"},{id:"c",text:"الكسرة"},{id:"d",text:"السكون"}],points:1,position:1},
    {id:"a2",exam_id:"demo-arabic",body:"أي الكلمات التالية فعل ماضٍ؟",options:[{id:"a",text:"يكتب"},{id:"b",text:"اكتب"},{id:"c",text:"كتب"},{id:"d",text:"كاتب"}],points:1,position:2}
  ]
};
const correct: Record<string,string> = {m1:"b",m2:"c",m3:"b",m4:"c",s1:"b",s2:"c",s3:"c",a1:"b",a2:"c"};

export default function App() {
  const [view,setView] = useState<View>("home");
  const [subjects,setSubjects] = useState<Subject[]>(fallbackSubjects);
  const [exams,setExams] = useState<Exam[]>(fallbackExams);
  const [user,setUser] = useState<User|null>(null);
  const [profileName,setProfileName] = useState("");
  const [search,setSearch] = useState("");
  const [subjectFilter,setSubjectFilter] = useState("all");
  const [activeExam,setActiveExam] = useState<Exam|null>(null);
  const [questions,setQuestions] = useState<Question[]>([]);
  const [answers,setAnswers] = useState<Record<string,string>>({});
  const [questionIndex,setQuestionIndex] = useState(0);
  const [remaining,setRemaining] = useState(0);
  const [result,setResult] = useState<{score:number;max:number;correct:number;count:number}|null>(null);
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState<"signin"|"signup">("signin");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [displayName,setDisplayName] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [mobileMenu,setMobileMenu] = useState(false);
  const [attemptCount,setAttemptCount] = useState(0);
  const [adminMode,setAdminMode] = useState(false);\n  const [newExamTitle,setNewExamTitle]=useState("");\n  const [newExamSubject,setNewExamSubject]=useState("");\n  const [newExamGrade,setNewExamGrade]=useState("");\n  const [newExamDuration,setNewExamDuration]=useState("20");\n  const [newExamDescription,setNewExamDescription]=useState("");\n  const [questionExam,setQuestionExam]=useState("");\n  const [questionBody,setQuestionBody]=useState("");\n  const [questionOptions,setQuestionOptions]=useState(["","","",""]);\n  const [correctOption,setCorrectOption]=useState("a");\n  const [questionExplanation,setQuestionExplanation]=useState("");

  useEffect(()=>{
    if(!supabase) return;
    supabase.auth.getSession().then(({data})=>setUser(data.session?.user ?? null));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user ?? null));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{
    if(!supabase) return;
    Promise.all([
      supabase.from("subjects").select("id,name,slug,color").eq("is_active",true).order("name"),
      supabase.from("exams").select("id,title,description,grade,duration_minutes,total_points,subject_id,subjects(name)").eq("is_published",true).order("created_at",{ascending:false})
    ]).then(([s,e])=>{
      if(s.data?.length) setSubjects(s.data as Subject[]);
      if(e.data?.length) setExams(e.data as unknown as Exam[]);
    });
  },[]);
  useEffect(()=>{
    if(!supabase || !user) return;
    supabase.from("profiles").select("display_name,role").eq("id",user.id).maybeSingle().then(({data})=>{
      if(data){setProfileName(data.display_name || "");setAdminMode(data.role==="admin");}
    });
    supabase.from("exam_attempts").select("id",{count:"exact",head:true}).eq("student_id",user.id).then(({count})=>setAttemptCount(count||0));
  },[user]);
  useEffect(()=>{
    if(!activeExam || result) return;
    const timer=window.setInterval(()=>setRemaining(v=>{
      if(v<=1){window.clearInterval(timer);void submitExam();return 0;}
      return v-1;
    }),1000);
    return ()=>window.clearInterval(timer);
  },[activeExam?.id,result,answers]);
  const filtered=useMemo(()=>exams.filter(e=>
    (subjectFilter==="all"||e.subject_id===subjectFilter) &&
    (e.title+" "+e.description+" "+(e.subjects?.name||"")).toLowerCase().includes(search.toLowerCase())
  ),[exams,search,subjectFilter]);
  const formatTime=(n:number)=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  const startExam=async(exam:Exam)=>{
    if(!user){setAuthOpen(true);setNotice("سجّل دخولك الأول عشان تبدأ الاختبار.");return;}
    setBusy(true);setNotice("");
    let qs:Question[]=[];
    if(supabase && !exam.id.startsWith("demo-")){
      const {data,error}=await supabase.from("questions").select("id,exam_id,body,options,points,position").eq("exam_id",exam.id).order("position");
      if(error){setNotice("حصلت مشكلة في تحميل الأسئلة.");setBusy(false);return;}
      qs=(data||[]) as Question[];
      const {data:attempt,error:attemptError}=await supabase.from("exam_attempts").insert({exam_id:exam.id,student_id:user.id}).select("id").single();
      if(attemptError||!attempt){setNotice("لم نتمكن من بدء المحاولة. حاول مرة أخرى.");setBusy(false);return;}
      sessionStorage.setItem("testly_attempt",attempt.id);
    } else {
      qs=demoQuestions[exam.id]||[];
      sessionStorage.setItem("testly_attempt","demo");
    }
    if(!qs.length){setNotice("الاختبار ده لسه مفيهوش أسئلة.");setBusy(false);return;}
    setQuestions(qs);setAnswers({});setQuestionIndex(0);setResult(null);setRemaining(exam.duration_minutes*60);setActiveExam(exam);setView("exams");setBusy(false);
  };
  const submitExam=async()=>{
    if(!activeExam || result) return;
    const attemptId=sessionStorage.getItem("testly_attempt");
    if(supabase && attemptId && attemptId!=="demo"){
      for(const q of questions){
        const selected=answers[q.id]||null;
        await supabase.from("attempt_answers").upsert({attempt_id:attemptId,question_id:q.id,selected_option_id:selected},{onConflict:"attempt_id,question_id"});
      }
      const {data,error}=await supabase.rpc("submit_exam_attempt",{p_attempt_id:attemptId});
      if(error){setNotice("تعذر تسليم الاختبار. تحقق من اتصالك ثم حاول.");return;}
      const row=Array.isArray(data)?data[0]:data;
      setResult({score:Number(row.score),max:Number(row.max_score),correct:Number(row.correct_count),count:Number(row.question_count)});
    } else {
      const got=questions.filter(q=>answers[q.id]===correct[q.id]).length;
      setResult({score:got,max:questions.length,correct:got,count:questions.length});
    }
    setActiveExam(null);setAttemptCount(v=>v+1);
  };
  const createExam=async()=>{
    if(!supabase||!adminMode||!newExamTitle||!newExamSubject){setNotice("اكتب اسم الاختبار واختار المادة.");return;}
    setBusy(true);
    const {data,error}=await supabase.from("exams").insert({title:newExamTitle,subject_id:newExamSubject,grade:newExamGrade,description:newExamDescription,duration_minutes:Number(newExamDuration),is_published:true,created_by:user?.id}).select("id,title,description,grade,duration_minutes,total_points,subject_id,subjects(name)").single();
    setBusy(false);
    if(error){setNotice("تعذر إنشاء الاختبار: "+error.message);return;}
    setExams(v=>[data as unknown as Exam,...v]);setNewExamTitle("");setNewExamDescription("");setNewExamGrade("");setNotice("تم إنشاء الاختبار ونشره.");
  };
  const createQuestion=async()=>{
    if(!supabase||!adminMode||!questionExam||!questionBody||questionOptions.some(x=>!x.trim())){setNotice("أكمل السؤال والاختيارات وحدد الاختبار.");return;}
    setBusy(true);
    const options=questionOptions.map((text,i)=>({id:["a","b","c","d"][i],text}));
    const {error}=await supabase.rpc("admin_create_question",{p_exam_id:questionExam,p_body:questionBody,p_options:options,p_correct_option_id:correctOption,p_points:1,p_explanation:questionExplanation});
    setBusy(false);
    if(error){setNotice("تعذر إضافة السؤال: "+error.message);return;}
    setQuestionBody("");setQuestionOptions(["","","",""]);setQuestionExplanation("");setNotice("تمت إضافة السؤال والإجابة الصحيحة بأمان.");
  };
  const logout=async()=>{if(supabase) await supabase.auth.signOut();setUser(null);setView("home");};
  const authenticate=async()=>{
    if(!supabase){setNotice("الاتصال بقاعدة البيانات غير مكتمل حاليًا.");return;}
    setBusy(true);setNotice("");
    const response=authMode==="signup"
      ? await supabase.auth.signUp({email,password,options:{data:{display_name:displayName}}})
      : await supabase.auth.signInWithPassword({email,password});
    setBusy(false);
    if(response.error){setNotice(response.error.message==="Invalid login credentials"?"البريد الإلكتروني أو كلمة المرور غير صحيحة.":response.error.message);return;}
    setUser(response.data.user);
    if(authMode==="signup"&&!response.data.session)setNotice("تم إنشاء الحساب. راجع بريدك لتأكيد التسجيل ثم سجّل الدخول.");
    else {setAuthOpen(false);setNotice("أهلًا بيك في Testly!");}
  };
  const currentQuestion=questions[questionIndex];
  const nav=(v:View)=>{setView(v);setMobileMenu(false);setNotice("");};
  return <div className="app-shell">
    <header className="topbar"><div className="nav-wrap">
      <button className="brand" onClick={()=>nav("home")}><span className="brand-mark"><Target size={23}/></span><span>testly<span className="brand-dot">.</span><small>LEARN · PRACTICE · EXCEL</small></span></button>
      <nav className={mobileMenu?"nav-links open":"nav-links"}>
        <button className={view==="home"?"nav-active":""} onClick={()=>nav("home")}>الرئيسية</button>
        <button className={view==="exams"?"nav-active":""} onClick={()=>nav("exams")}>الاختبارات</button>
        <button className={view==="dashboard"?"nav-active":""} onClick={()=>nav("dashboard")}>لوحة الطالب</button>
        {adminMode&&<button onClick={()=>nav("admin")}>الإدارة</button>}
      </nav>
      <div className="nav-actions">{user?<><button className="user-chip" onClick={()=>nav("profile")}><span className="avatar">{(profileName||user.email||"ط").slice(0,1).toUpperCase()}</span><span>{profileName||"حسابي"}</span></button><button className="icon-btn" title="تسجيل الخروج" onClick={logout}><LogOut size={18}/></button></>:<button className="btn btn-primary btn-small" onClick={()=>setAuthOpen(true)}><LogIn size={16}/> دخول / حساب جديد</button>}<button className="mobile-toggle" onClick={()=>setMobileMenu(v=>!v)}><Menu/></button></div>
    </div></header>
    {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
    {activeExam?<main className="exam-stage"><div className="exam-top"><button className="text-btn" onClick={()=>{if(confirm("هل تريد الخروج من الاختبار؟ قد تفقد إجاباتك.")){setActiveExam(null);setResult(null);}}}><X size={18}/> خروج</button><div><b>{activeExam.title}</b><span>السؤال {questionIndex+1} من {questions.length}</span></div><div className={"timer "+(remaining<60?"timer-danger":"")}><Clock3 size={17}/>{formatTime(remaining)}</div></div><div className="exam-progress"><span style={{width:((questionIndex+1)/questions.length*100)+"%"}}/></div><div className="exam-card"><div className="question-kicker">السؤال {String(questionIndex+1).padStart(2,"0")} <span>•</span> {currentQuestion?.points} درجة</div><h2>{currentQuestion?.body}</h2><div className="options-list">{currentQuestion?.options.map((o,i)=><button key={o.id} className={"option "+(answers[currentQuestion.id]===o.id?"option-selected":"")} onClick={()=>setAnswers(a=>({...a,[currentQuestion.id]:o.id}))}><span className="option-letter">{["أ","ب","ج","د"][i]||i+1}</span>{o.text}{answers[currentQuestion.id]===o.id&&<CheckCircle2 className="option-check" size={19}/>}</button>)}</div><div className="question-nav"><button className="btn btn-ghost" disabled={questionIndex===0} onClick={()=>setQuestionIndex(v=>v-1)}>السابق</button><span>{Object.keys(answers).length} / {questions.length} تمت الإجابة</span>{questionIndex<questions.length-1?<button className="btn btn-primary" onClick={()=>setQuestionIndex(v=>v+1)}>التالي <ChevronLeft size={17}/></button>:<button className="btn btn-success" onClick={()=>{if(confirm("تأكيد تسليم الاختبار؟"))void submitExam();}}>تسليم الاختبار <CheckCircle2 size={17}/></button>}</div></div><div className="question-dots">{questions.map((q,i)=><button key={q.id} className={(i===questionIndex?"dot-current ":"")+(answers[q.id]?"dot-answered":"")} onClick={()=>setQuestionIndex(i)}>{i+1}</button>)}</div></main>
    :result?<main className="result-page"><div className="result-card"><div className="result-icon"><Trophy size={36}/></div><span className="eyebrow">اكتملت المحاولة</span><h1>أحسنت! خلصت الاختبار</h1><div className="score-circle"><strong>{Math.round(result.score)}</strong><span>من {result.max}</span></div><p>جاوبت صح على {result.correct} من {result.count} سؤال</p><div className="result-actions"><button className="btn btn-primary" onClick={()=>{setResult(null);setView("exams");}}>اختبار تاني</button><button className="btn btn-ghost" onClick={()=>{setResult(null);nav("dashboard");}}>لوحة الطالب</button></div></div></main>
    :<main>
      {view==="home"&&<><section className="hero"><div className="hero-grid"><div className="hero-copy"><div className="hero-pill"><Sparkles size={15}/> طريقك للتفوق يبدأ من هنا</div><h1>كل سؤال بيقرّبك<br/>من <span>هدفك.</span></h1><p>اختبر مستواك، اكتشف نقاط قوتك، وطوّر مهاراتك مع اختبارات تفاعلية مصممة علشان تساعدك تتعلم بذكاء.</p><div className="hero-actions"><button className="btn btn-primary btn-large" onClick={()=>nav("exams")}>ابدأ الاختبار دلوقتي <ArrowLeft size={18}/></button><button className="btn btn-outline btn-large" onClick={()=>nav("dashboard")}>لوحة الطالب</button></div><div className="hero-proof"><div className="proof-avatars"><span>م</span><span>ع</span><span>س</span><span>+ </span></div><div><b>رحلتك التعليمية تبدأ بخطوة</b><small>تدرّب باستمرار وراقب تقدمك</small></div></div></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="floating-card float-top"><span className="float-icon"><Trophy size={19}/></span><div><b>إنجاز جديد!</b><small>أنت على الطريق الصحيح</small></div><span className="spark">✦</span></div><div className="mock-test"><div className="mock-head"><span className="mock-logo"><Target size={18}/></span><span>اختبار تجريبي</span><span className="mock-live">● مباشر</span></div><div className="mock-line"/><div className="mock-label">السؤال 03 من 10</div><h3>ما هو سر النجاح؟</h3><div className="mock-answer selected"><span>أ</span> الاستمرار والتدريب <CheckCircle2 size={17}/></div><div className="mock-answer"><span>ب</span> الانتظار فقط</div><div className="mock-answer"><span>ج</span> الحظ وحده</div><div className="mock-footer"><span>03:42</span><div><i/><i/><i/><i/><i/><i/></div><b>30%</b></div></div><div className="floating-card float-bottom"><span className="success-icon"><CheckCircle2 size={20}/></span><div><b>تقدم ممتاز</b><small>كمّل بنفس الحماس</small></div></div><div className="hero-stamp"><GraduationCap size={24}/></div></div></div><div className="hero-bottom"><span>منصة تعليمية تفاعلية</span><span/><span>تعلم • اختبر • اتقدم</span><span/><span>مصممة للطلاب</span></div></section><section className="stats-strip"><div><BookOpen/><strong>{exams.length}+</strong><span>اختبارات متاحة</span></div><div><GraduationCap/><strong>{subjects.length}</strong><span>مواد دراسية</span></div><div><Target/><strong>∞</strong><span>فرص للتطور</span></div><div><ShieldCheck/><strong>آمن</strong><span>نتائجك محفوظة</span></div></section><section className="section"><div className="section-heading"><div><span className="eyebrow">ابدأ رحلتك</span><h2>اختار المادة وابدأ التحدي</h2><p>مجموعة من المواد والاختبارات في انتظارك</p></div><button className="text-link" onClick={()=>nav("exams")}>كل الاختبارات <ArrowLeft size={17}/></button></div><div className="subject-grid">{subjects.map((s,i)=><button className={"subject-card subject-"+(i%3)} key={s.id} onClick={()=>{setSubjectFilter(s.id);nav("exams");}}><span className="subject-symbol">{i===0?"∑":i===1?"⚛":"أ"}</span><b>{s.name}</b><small>استكشف الاختبارات</small><ArrowUpLeft className="subject-arrow"/></button>)}</div></section><section className="cta-band"><div><span className="eyebrow">جاهز تبدأ؟</span><h2>خطوة صغيرة النهارده، فرق كبير بكرة.</h2><p>ابدأ أول اختبار وخلي تقدمك يتكلم عنك.</p></div><button className="btn btn-light" onClick={()=>nav("exams")}>استكشف الاختبارات <ArrowLeft size={18}/></button></section></>}
      {view==="exams"&&<section className="section page-section"><div className="section-heading"><div><span className="eyebrow">مكتبة الاختبارات</span><h1>اختار اختبارك</h1><p>دور على المادة أو الاختبار المناسب لمستواك.</p></div><div className="exam-count">{filtered.length} اختبار</div></div><div className="filter-bar"><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث عن اختبار أو مادة..."/></div><select value={subjectFilter} onChange={e=>setSubjectFilter(e.target.value)}><option value="all">كل المواد</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div><div className="exam-grid">{filtered.map((e,i)=><article className="exam-card-item" key={e.id}><div className={"exam-card-icon icon-"+(i%3)}>{i%3===0?<Target/>:i%3===1?<Sparkles/>:<BookOpen/>}</div><div className="exam-meta"><span>{e.subjects?.name||subjects.find(s=>s.id===e.subject_id)?.name||"مادة دراسية"}</span><span>{e.grade}</span></div><h3>{e.title}</h3><p>{e.description}</p><div className="exam-details"><span><Clock3 size={15}/>{e.duration_minutes} دقيقة</span><span><BookOpen size={15}/>{e.total_points||"—"} درجة</span></div><button className="btn btn-primary btn-block" disabled={busy} onClick={()=>void startExam(e)}>ابدأ الاختبار <ArrowLeft size={16}/></button></article>)}</div>{!filtered.length&&<div className="empty-state"><Search size={30}/><b>ملقيناش اختبارات مطابقة</b><span>جرّب كلمة بحث تانية أو غيّر المادة.</span></div>}</section>}
      {view==="dashboard"&&<section className="section page-section"><span className="eyebrow">مساحتك التعليمية</span><h1>أهلاً بيك {profileName||"في Testly"} 👋</h1><p className="page-lead">تابع رحلتك، وارجع اختبر نفسك في أي وقت.</p>{!user&&<div className="login-prompt"><UserRound size={25}/><div><b>سجّل دخولك علشان تحفظ تقدمك</b><span>حسابك بيجمع محاولاتك ونتائجك في مكان واحد.</span></div><button className="btn btn-primary" onClick={()=>setAuthOpen(true)}>تسجيل الدخول</button></div>}<div className="dashboard-stats"><div><span>الاختبارات المتاحة</span><b>{exams.length}</b><BookOpen/></div><div><span>محاولاتك</span><b>{user?attemptCount:"—"}</b><Target/></div><div><span>المواد</span><b>{subjects.length}</b><GraduationCap/></div></div><div className="section-heading compact"><div><h2>اختبارات مقترحة ليك</h2><p>كمّل تدريبك وحسّن مستواك.</p></div></div><div className="exam-grid">{exams.slice(0,3).map((e,i)=><article className="exam-card-item" key={e.id}><div className={"exam-card-icon icon-"+(i%3)}><BookOpen/></div><div className="exam-meta"><span>{e.subjects?.name||"مادة"}</span><span>{e.duration_minutes} دقيقة</span></div><h3>{e.title}</h3><p>{e.description}</p><button className="btn btn-primary btn-block" onClick={()=>void startExam(e)}>ابدأ الاختبار <ArrowLeft size={16}/></button></article>)}</div></section>}
      {view==="profile"&&<section className="section page-section"><span className="eyebrow">حسابك الشخصي</span><h1>الملف الشخصي</h1><div className="profile-card"><div className="profile-avatar">{(profileName||user?.email||"ط").slice(0,1).toUpperCase()}</div><div><h2>{profileName||"طالب Testly"}</h2><p>{user?.email}</p><span className="role-pill">{adminMode?"مدير المنصة":"حساب طالب"}</span></div></div><button className="btn btn-outline" onClick={logout}><LogOut size={17}/> تسجيل الخروج</button></section>}
      {view==="admin"&&<section className="section page-section"><span className="eyebrow">إدارة المنصة</span><h1>لوحة الإدارة</h1><p className="page-lead">أنشئ الاختبارات وأضف الأسئلة مع حفظ مفاتيح الإجابات في مساحة محمية.</p><div className="dashboard-stats"><div><span>المواد</span><b>{subjects.length}</b></div><div><span>الاختبارات</span><b>{exams.length}</b></div><div><span>قاعدة البيانات</span><b>{isSupabaseConfigured?"متصلة":"غير متصلة"}</b></div></div><div className="admin-grid"><div className="admin-form"><h2>إنشاء اختبار جديد</h2><label>اسم الاختبار<input value={newExamTitle} onChange={e=>setNewExamTitle(e.target.value)} placeholder="مثال: مراجعة الوحدة الأولى"/></label><label>المادة<select value={newExamSubject} onChange={e=>setNewExamSubject(e.target.value)}><option value="">اختار المادة</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>الصف الدراسي<input value={newExamGrade} onChange={e=>setNewExamGrade(e.target.value)} placeholder="الصف الأول الثانوي"/></label><label>مدة الاختبار بالدقائق<input type="number" min="1" max="600" value={newExamDuration} onChange={e=>setNewExamDuration(e.target.value)}/></label><label>وصف الاختبار<textarea value={newExamDescription} onChange={e=>setNewExamDescription(e.target.value)} placeholder="وصف مختصر للاختبار"/></label><button className="btn btn-primary btn-block" disabled={busy} onClick={()=>void createExam()}>إنشاء ونشر الاختبار</button></div><div className="admin-form"><h2>إضافة سؤال</h2><label>الاختبار<select value={questionExam} onChange={e=>setQuestionExam(e.target.value)}><option value="">اختار الاختبار</option>{exams.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label><label>نص السؤال<textarea value={questionBody} onChange={e=>setQuestionBody(e.target.value)} placeholder="اكتب السؤال هنا"/></label>{questionOptions.map((v,i)=><label key={i}>الاختيار {["أ","ب","ج","د"][i]}<input value={v} onChange={e=>setQuestionOptions(old=>old.map((x,j)=>j===i?e.target.value:x))} placeholder={"الاختيار "+(i+1)}/></label>)}<label>الإجابة الصحيحة<select value={correctOption} onChange={e=>setCorrectOption(e.target.value)}>{["a","b","c","d"].map((x,i)=><option key={x} value={x}>{["أ","ب","ج","د"][i]}</option>)}</select></label><label>شرح الإجابة (اختياري)<textarea value={questionExplanation} onChange={e=>setQuestionExplanation(e.target.value)} placeholder="توضيح مختصر للإجابة"/></label><button className="btn btn-primary btn-block" disabled={busy} onClick={()=>void createQuestion()}>حفظ السؤال</button></div></div></section>}
    </main>}
    <footer className="footer"><div className="footer-main"><button className="brand footer-brand" onClick={()=>nav("home")}><span className="brand-mark"><Target size={21}/></span><span>testly<span className="brand-dot">.</span><small>LEARN · PRACTICE · EXCEL</small></span></button><p>مساحتك الآمنة للتعلم والتجربة والتفوق.<br/>كل سؤال هو بداية لإنجاز جديد.</p><div className="footer-links"><button onClick={()=>nav("home")}>الرئيسية</button><button onClick={()=>nav("exams")}>الاختبارات</button><button onClick={()=>nav("dashboard")}>لوحة الطالب</button></div></div><div className="footer-bottom"><span>© 2026 Testly. جميع الحقوق محفوظة.</span><span>صُمم بشغف للتعلم <span className="heart">♥</span></span></div></footer>
    {authOpen&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAuthOpen(false);}}><div className="auth-modal"><button className="modal-close" onClick={()=>setAuthOpen(false)}><X/></button><div className="auth-mark"><Target size={25}/></div><span className="eyebrow">أهلاً بيك في Testly</span><h2>{authMode==="signin"?"نورتنا تاني!":"ابدأ رحلتك معانا"}</h2><p>{authMode==="signin"?"سجّل دخولك وكمل طريقك للتفوق.":"أنشئ حسابك وابدأ أول اختبار."}</p><div className="auth-tabs"><button className={authMode==="signin"?"tab-on":""} onClick={()=>setAuthMode("signin")}>تسجيل الدخول</button><button className={authMode==="signup"?"tab-on":""} onClick={()=>setAuthMode("signup")}>حساب جديد</button></div>{authMode==="signup"&&<label>الاسم<input value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="اسمك بالكامل"/></label>}<label>البريد الإلكتروني<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>كلمة المرور<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></label><button className="btn btn-primary btn-block auth-submit" disabled={busy||!email||password.length<6||(authMode==="signup"&&!displayName)} onClick={()=>void authenticate()}>{busy?"لحظة واحدة...":authMode==="signin"?"دخول":"إنشاء الحساب"} <ArrowLeft size={17}/></button><small className="auth-note">بياناتك محمية، ولا نشاركها مع أي طرف.</small></div></div>}
    <div className="connection-state"><span className={isSupabaseConfigured?"connected-dot":"demo-dot"}/>{isSupabaseConfigured?"متصل بقاعدة البيانات":"وضع العرض التجريبي"}</div>
  </div>;
}