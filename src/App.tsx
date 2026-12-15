import { useEffect, useMemo, useRef, useState } from "react";

import { ArrowLeft, ArrowUpLeft, BookOpen, CheckCircle2, ChevronLeft, GraduationCap, LayoutDashboard, LogIn, LogOut, Menu, Search, ShieldCheck, Sparkles, Target, Trophy, UserRound, X } from "lucide-react";
import { isSupabaseConfigured, supabase, type Exam, type Question, type Subject } from "./lib/supabase";

type User = { id: string; email?: string };
type View = "home" | "exams" | "dashboard" | "results" | "profile" | "admin" | "teacher";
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


const gradeGroups = [
  {title:"المرحلة الابتدائية",icon:"🎒",grades:["الصف الأول الابتدائي","الصف الثاني الابتدائي","الصف الثالث الابتدائي","الصف الرابع الابتدائي","الصف الخامس الابتدائي","الصف السادس الابتدائي"]},
  {title:"المرحلة الإعدادية",icon:"📘",grades:["الصف الأول الإعدادي","الصف الثاني الإعدادي","الصف الثالث الإعدادي"]},
  {title:"المرحلة الثانوية",icon:"🎓",grades:["الصف الأول الثانوي","الصف الثاني الثانوي","الصف الثالث الثانوي"]}
];
const gradeSubjects:Record<string,string[]> = {
  "الصف الأول الابتدائي":["اللغة العربية","اللغة الإنجليزية","الحساب"],
  "الصف الثاني الابتدائي":["اللغة العربية","اللغة الإنجليزية","الحساب"],
  "الصف الثالث الابتدائي":["اللغة العربية","اللغة الإنجليزية","الحساب"],
  "الصف الرابع الابتدائي":["اللغة العربية","اللغة الإنجليزية","الحساب","العلوم","الدراسات"],
  "الصف الخامس الابتدائي":["اللغة العربية","اللغة الإنجليزية","الحساب","الدراسات","العلوم"],
  "الصف السادس الابتدائي":["اللغة العربية","اللغة الإنجليزية","الحساب","الدراسات","العلوم"],
  "الصف الأول الإعدادي":["اللغة العربية","اللغة الإنجليزية","الحساب","الدراسات","العلوم"],
  "الصف الثاني الإعدادي":["اللغة العربية","اللغة الإنجليزية","الحساب","الدراسات","العلوم"],
  "الصف الثالث الإعدادي":["اللغة العربية","اللغة الإنجليزية","الحساب","الدراسات","العلوم"],
  "الصف الأول الثانوي":["اللغة العربية","اللغة الإنجليزية","التاريخ","الرياضيات","العلوم المتكاملة","الفلسفة والمنطق"],
  "الصف الثاني الثانوي":["اللغة العربية","اللغة الإنجليزية","التاريخ","الرياضيات","الفيزياء","الكيمياء","الجغرافيا","علم النفس والاجتماع"],
  "الصف الثالث الثانوي":["اللغة العربية","اللغة الإنجليزية","الأحياء","الكيمياء","الفيزياء","الرياضيات البحتة","الرياضيات التطبيقية","التاريخ","الجغرافيا","الإحصاء"]
};
function getStudentSubjects(grade:string,track:string,languageTrack:string):string[]{
  const base=gradeSubjects[grade]||[];
  if(grade==="الصف الثاني الثانوي"){
    if(!track)return [];
    return track==="علمي"?["اللغة العربية","اللغة الإنجليزية","الرياضيات","الفيزياء","الكيمياء","التاريخ"]:["اللغة العربية","اللغة الإنجليزية","التاريخ","الجغرافيا","علم النفس والاجتماع","الرياضيات"];
  }
  if(grade==="الصف الثالث الثانوي"){
    if(!track)return [];
    if(track==="علمي علوم")return ["اللغة العربية","اللغة الإنجليزية","الأحياء","الكيمياء","الفيزياء"];
    if(track==="علمي رياضة")return ["اللغة العربية","اللغة الإنجليزية","الرياضيات البحتة","الرياضيات التطبيقية","الكيمياء","الفيزياء"];
    return ["اللغة العربية","اللغة الإنجليزية","التاريخ","الجغرافيا","الإحصاء"];
  }
  if(grade && !grade.includes("الثانوي") && languageTrack==="لغات"){
    return base.map(subject=>subject==="الحساب"?"Math":subject==="العلوم"?"Science":subject);
  }
  return base;
}
const dailyWisdom=[
"رحلة الألف ميل تبدأ بخطوة صغيرة.",
"العلم نور، والسؤال أول طريق المعرفة.",
"من جدّ وجد، ومن زرع حصد.",
"لا تؤجل عمل اليوم إلى الغد.",
"كل محاولة جديدة تقرّبك من هدفك.",
"النجاح عادة تُبنى بالاستمرار.",
"اقرأ اليوم لتفهم العالم غدًا.",
"ليس المهم أن تكون الأسرع، بل أن تواصل التقدم.",
"العقل مثل العضلة؛ يقوى بالتدريب.",
"الخطأ فرصة لتتعلم طريقة أفضل.",
"من أراد القمة صبر على الطريق.",
"التنظيم نصف الإنجاز.",
"ابدأ بما تستطيع، ومن مكانك، وبما تملك.",
"المعرفة كنز، والعمل مفتاحه.",
"الثقة بالنفس تبدأ بالاستعداد.",
"كل يوم تتعلم فيه شيئًا هو يوم رابح.",
"لا تقارن بدايتك بنهاية الآخرين.",
"السؤال الجيد نصف الإجابة.",
"الصبر مفتاح الفرج وباب الإتقان.",
"العزيمة تصنع من الصعب ممكنًا.",
"تعلم من الأمس، واعمل في اليوم، واستعد للغد.",
"النجاح لا يأتي صدفة؛ إنه ثمرة جهد.",
"خطوة ثابتة خير من خطوات كثيرة مترددة.",
"اجعل فضولك قائدًا لرحلتك.",
"العلم يرفع صاحبه ويهذب فكره.",
"الوقت الذي تستثمره في التعلم لا يضيع.",
"كن أفضل من نفسك بالأمس.",
"من يثابر يصل ولو طال الطريق.",
"الفهم أعمق من الحفظ، والتطبيق يثبت المعرفة.",
"ابدأ الآن، فالبدايات تصنع النهايات.",
"القراءة نافذة تطل منها على العالم.",
"الإنجاز الكبير يبدأ بخطة واضحة.",
"لا تخش السؤال؛ فالسؤال بداية الفهم.",
"رتّب أهدافك، ثم امنح كل هدف خطوة.",
"التفوق نتيجة عادات صغيرة متكررة.",
"كل كتاب تفتحه يفتح لك بابًا جديدًا.",
"لا تجعل صعوبة البداية تمنعك من المحاولة.",
"من أحسن استغلال وقته أحسن بناء مستقبله.",
"التركيز يحوّل الجهد إلى إنجاز.",
"كن صبورًا مع نفسك وأمينًا مع هدفك.",
"المعرفة تزداد حين نتشاركها.",
"لا يوجد تعلم بلا محاولة.",
"اجعل لكل يوم هدفًا تتقدم به.",
"الإصرار يحوّل العقبات إلى دروس.",
"العقل المنفتح يتعلم من كل تجربة.",
"لا تنتظر الفرصة؛ استعد لها.",
"التقدم البسيط المستمر يصنع فرقًا كبيرًا.",
"النجاح يبدأ حين تقرر ألا تستسلم.",
"كل إجابة صحيحة وراءها فهم وتدريب.",
"مستقبلك يُبنى بما تفعله اليوم."
];
const wisdomStartAt=Date.parse("2026-12-14T00:00:00+02:00");
const wisdomDay=Math.max(0,Math.floor((Date.now()-wisdomStartAt)/86400000));
const wisdomToday=dailyWisdom[Math.min(wisdomDay,dailyWisdom.length-1)];

const subjectIconMap:Record<string,number> = {
  "اللغة العربية":0,"اللغة الإنجليزية":1,"الحساب":2,"Math":3,"الماث":3,"الرياضيات":3,
  "العلوم":4,"Science":5,"الساينس":5,"الدراسات":6,"التاريخ":7,"العلوم المتكاملة":8,"الفلسفة والمنطق":9
};
function SubjectIcon({subject,className=""}:{subject:Subject|string;className?:string}) {
  const name=typeof subject==="string"?subject:subject.name;
  const customUrl=typeof subject==="string"?"":subject.icon_url||"";
  if(customUrl.startsWith("http"))return <img className={className+" subject-icon-image"} src={customUrl} alt="" loading="lazy"/>;
  const index=subjectIconMap[name];
  if(index!==undefined)return <span className={className+" subject-icon-sprite"} style={{backgroundPosition:`${(index%5)*25}% ${Math.floor(index/5)*100}%`}} aria-hidden="true"/>;
  return <span className={className+" subject-icon-empty"} aria-hidden="true"/>;
}
type ImportedQuestion={body:string;options:string[];correct:string;explanation:string};

function CountUp({value}:{value:number|null}) {
  const [shown,setShown]=useState(0);
  useEffect(()=>{
    if(value===null){setShown(0);return;}
    let frame=0;let start:number|null=null;const duration=1400;
    const tick=(now:number)=>{if(start===null)start=now;const progress=Math.min(1,(now-start)/duration);const eased=1-Math.pow(1-progress,3);setShown(value*eased);if(progress<1)frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(frame);
  },[value]);
  return <>{value===null?"—":Math.round(shown).toLocaleString("ar-EG")}</>;
}

export default function App() {
  const buildVersionRef=useRef("");
  const answerSaveQueue=useRef<Promise<any>>(Promise.resolve({error:null}));
  const failedAnswerIds=useRef(new Set<string>());
  const submittingRef=useRef(false);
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
  const [totalQuestionCount,setTotalQuestionCount] = useState<number|null>(null);
  const [studentCount,setStudentCount] = useState(0);
  const [weeklyLeaders,setWeeklyLeaders] = useState([] as any[]);
  const [studentAttempts,setStudentAttempts]=useState([] as any[]);
  const [adminMode,setAdminMode] = useState(false);
  const [teacherMode,setTeacherMode] = useState(false);
  const [newExamTitle,setNewExamTitle]=useState("");
  const [newExamSubject,setNewExamSubject]=useState("");
  const [newExamGrade,setNewExamGrade]=useState("");
  const [newExamDuration,setNewExamDuration]=useState("20");
  const [newExamDescription,setNewExamDescription]=useState("");
  const [questionExam,setQuestionExam]=useState("");
  const [questionBody,setQuestionBody]=useState("");
  const [questionOptions,setQuestionOptions]=useState(["","","",""]);
  const [correctOption,setCorrectOption]=useState("a");
  const [questionExplanation,setQuestionExplanation]=useState("");
  const [selectedGrade,setSelectedGrade]=useState("");
  const [selectedStage,setSelectedStage]=useState("");
  const [selectedTrack,setSelectedTrack]=useState("");
  const [selectedLanguageTrack,setSelectedLanguageTrack]=useState("");
  const [authStep,setAuthStep]=useState(1);
  const [selectedSubject,setSelectedSubject]=useState("");
  const [accountType,setAccountType]=useState<"student"|"teacher"|"admin">("student");
  const [previewAnswer,setPreviewAnswer]=useState(0);
  const [catalogGrade,setCatalogGrade]=useState("الصف الأول الثانوي");
  const [teacherRequest,setTeacherRequest]=useState(null as any);
  const [teacherRequests,setTeacherRequests]=useState([] as any[]);
  const [onlineStudents,setOnlineStudents]=useState([] as any[]);
  const [adminUsers,setAdminUsers]=useState([] as any[]);
  const [adminAttempts,setAdminAttempts]=useState([] as any[]);
  const [adminBootstrapToken,setAdminBootstrapToken]=useState("");
  const [adminErrors,setAdminErrors]=useState([] as any[]);
  const [iconSubjectSlug,setIconSubjectSlug]=useState("");
  const [iconUploadBusy,setIconUploadBusy]=useState(false);
  const [importedQuestions,setImportedQuestions]=useState<ImportedQuestion[]>([]);
  const [importFileName,setImportFileName]=useState("");
  const [importBusy,setImportBusy]=useState(false);
  const [importTargetMode,setImportTargetMode]=useState<"new"|"existing">("new");
  const [importExamTitle,setImportExamTitle]=useState("");
  const [importExamGrade,setImportExamGrade]=useState("");
  const [importExamSubject,setImportExamSubject]=useState("");
  const [importExamDuration,setImportExamDuration]=useState("30");
  const [importSavedCount,setImportSavedCount]=useState(0);
  const [importDraftExamId,setImportDraftExamId]=useState("");

  useEffect(()=>{
    const checkForUpdate=async()=>{
      try{
        const response=await fetch("/version.json?check="+Date.now(),{cache:"no-store"});
        if(!response.ok)return;
        const data=await response.json() as {buildId?:string};
        if(!buildVersionRef.current){buildVersionRef.current=data.buildId||"";return;}
        if(data.buildId&&data.buildId!==buildVersionRef.current&&!activeExam){window.location.reload();}
      }catch(error){console.warn("Quarks update check temporarily unavailable",error);}
    };
    void checkForUpdate();
    const timer=window.setInterval(()=>void checkForUpdate(),30000);
    return ()=>window.clearInterval(timer);
  },[activeExam]);
  useEffect(()=>{
    if(!supabase) return;
    supabase.auth.getSession().then(({data})=>{
      const sessionUser=data.session?.user??null;
      setUser(sessionUser);
      const requestedPath=window.location.pathname;
      if((requestedPath==="/control-room"||requestedPath==="/teacher")&&!sessionUser){
        if(requestedPath==="/teacher")setAccountType("teacher");
        if(requestedPath==="/control-room")setAccountType("admin");
        setAuthMode("signin");setAuthOpen(true);
        setNotice(requestedPath==="/teacher"?"سجّل دخولك بحساب معلم معتمد لفتح لوحة المعلم.":"سجّل الدخول بحساب مدير المنصة للوصول إلى لوحة الإدارة.");
      }
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user ?? null));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{
    if(!supabase) return;
    Promise.all([
      supabase.from("subjects").select("id,name,slug,color,icon_url").eq("is_active",true).order("name"),
      supabase.from("exams").select("id,title,description,grade,duration_minutes,total_points,subject_id,subjects(name)").eq("is_published",true).order("created_at",{ascending:false}),
      supabase.from("questions").select("id",{count:"exact",head:true})
     ]).then(([s,e,q])=>{
      if(s.data?.length) setSubjects(s.data as Subject[]);
      if(e.data?.length) setExams(e.data as unknown as Exam[]);
      if(!e.error&&typeof e.count==="number")setTotalQuestionCount(e.count);
      if(!q.error&&typeof q.count==="number")setTotalQuestionCount(q.count);
    });
  },[]);
  useEffect(()=>{
    if(!supabase)return;
    void supabase.rpc("get_public_platform_stats").then(({data,error})=>{if(!error&&data){const row=Array.isArray(data)?data[0]:data;if(row){setTotalQuestionCount(Number(row.question_count||0));setStudentCount(Number(row.student_count||0));}}});
    void supabase.rpc("get_weekly_leaderboard_public").then(({data,error})=>{if(!error&&data)setWeeklyLeaders(data as any[]);});
  },[]);
  useEffect(()=>{
    const client=supabase;
    if(!client||!user)return;
    client.from("profiles") .select("display_name,role,grade,track,language_track").eq("id",user.id).maybeSingle().then(({data})=>{
      if(data){
        setProfileName(data.display_name||"");setAdminMode(data.role==="admin");setTeacherMode(data.role==="teacher");
        setSelectedGrade(data.grade||"");setSelectedTrack(data.track||"");setSelectedLanguageTrack(data.language_track||"");
        if(data.role==="admin")void client.from("questions").select("id",{count:"exact",head:true}).then(({count,error})=>{if(!error&&typeof count==="number")setTotalQuestionCount(count);});
        const requestedPath=window.location.pathname;
        if(requestedPath==="/control-room"){
          setView("admin");
          if(data.role!=="admin")setNotice("أدخل رمز التفعيل الخاص بك لإعداد مدير المنصة.");
        }else if(requestedPath==="/teacher"){
          if(data.role==="teacher"){setView("teacher");setNotice(`أهلاً بيك ${data.display_name||"في Quarks"}.`);}
          else{setView("dashboard");setNotice("لوحة المعلم متاحة للحسابات المعتمدة فقط. يمكنك تقديم طلب اعتماد من تسجيل الدخول كمعلم.");}
        }
        void client.from("teacher_requests").select("id,status").eq("user_id",user.id).maybeSingle().then(({data:r})=>setTeacherRequest(r||null));
      }
    });
    client.from("exam_attempts").select("id,exam_id,status,score,max_score,started_at,submitted_at",{count:"exact"}).eq("student_id",user.id).order("created_at",{ascending:false}).then(({data,count})=>{
      if(data)setStudentAttempts(data);setAttemptCount(count??data?.length??0);
    });
  },[user]);
  useEffect(()=>{
    if(!supabase||!user||!teacherMode)return;
    supabase.from("exams").select("id,title,description,grade,duration_minutes,total_points,subject_id,subjects(name)").eq("created_by",user.id).order("created_at",{ascending:false}).then(({data})=>{if(data)setExams(v=>[...data as unknown as Exam[],...v.filter(e=>!data.some(d=>d.id===e.id))]);});
  },[teacherMode,user]);
  const filtered=useMemo(()=>exams.filter(e=>
    (subjectFilter==="all"||e.subject_id===subjectFilter) &&
    (e.title+" "+e.description+" "+(e.subjects?.name||"")).toLowerCase().includes(search.toLowerCase())
  ),[exams,search,subjectFilter]);
  const startExam=async(exam:Exam)=>{
    if(!user){setAccountType("student");setAuthMode("signin");setAuthStep(1);setAuthOpen(true);setNotice("سجّل دخولك الأول عشان تبدأ الاختبار.");return;}
    setBusy(true);setNotice("");
    let qs:Question[]=[];
    if(supabase && !exam.id.startsWith("demo-")){
      const {data,error}=await supabase.from("questions").select("id,exam_id,body,options,points,position").eq("exam_id",exam.id).order("position");
      if(error){setNotice("حصلت مشكلة في تحميل الأسئلة.");setBusy(false);return;}
      qs=(data||[]) as Question[];
    } else {
      qs=demoQuestions[exam.id]||[];
    }
    if(!qs.length){setNotice("الاختبار ده لسه مفيهوش أسئلة.");setBusy(false);return;}
    if(supabase && !exam.id.startsWith("demo-")){
      const {data:attempt,error:attemptError}=await supabase.from("exam_attempts").insert({exam_id:exam.id,student_id:user.id}).select("id").single();
      if(attemptError||!attempt){setNotice("لم نتمكن من بدء المحاولة. حاول مرة أخرى.");setBusy(false);return;}
      sessionStorage.setItem("quarks_attempt",attempt.id);
    } else {
      sessionStorage.setItem("quarks_attempt","demo");
    }
    answerSaveQueue.current=Promise.resolve({error:null});failedAnswerIds.current.clear();submittingRef.current=false;
    setQuestions(qs);setAnswers({});setQuestionIndex(0);setResult(null);setActiveExam(exam);setView("exams");setBusy(false);
  };
  const submitExam=async()=>{
    if(!activeExam || result || submittingRef.current) return;
    submittingRef.current=true;
    const attemptId=sessionStorage.getItem("quarks_attempt");
    const client=supabase;
    if(client && attemptId && attemptId!=="demo"){
      await answerSaveQueue.current.catch(()=>null);
      if(failedAnswerIds.current.size>0){submittingRef.current=false;setNotice("تعذر حفظ إجابة واحدة على الأقل. تحقق من اتصال الإنترنت وحاول التسليم مرة أخرى.");return;}
      const {data,error}=await client.rpc("submit_exam_attempt",{p_attempt_id:attemptId});
      if(error){submittingRef.current=false;setNotice("تعذر تسليم الاختبار. تحقق من اتصالك ثم حاول.");return;}
      const row=Array.isArray(data)?data[0]:data;
      if(!row){submittingRef.current=false;setNotice("لم تصل نتيجة الاختبار. حاول تحديث الصفحة.");return;}
      setResult({score:Number(row.score),max:Number(row.max_score),correct:Number(row.correct_count),count:Number(row.question_count)});
      if(user){const {data:history}=await client.from("exam_attempts").select("id,exam_id,status,score,max_score,started_at,submitted_at").eq("student_id",user.id).order("created_at",{ascending:false});if(history)setStudentAttempts(history);}
    } else {
      const got=questions.filter(q=>answers[q.id]===correct[q.id]).length;
      setResult({score:got,max:questions.length,correct:got,count:questions.length});
    }
    setActiveExam(null);setAttemptCount(v=>v+1);
  };
  const createExam=async()=>{
    if(!supabase||(!adminMode&&!teacherMode)||!newExamTitle||!newExamSubject){setNotice("اكتب اسم الاختبار واختار المادة.");return;}
    setBusy(true);
    const {data,error}=await supabase.from("exams").insert({title:newExamTitle,subject_id:newExamSubject,grade:newExamGrade,description:newExamDescription,duration_minutes:Number(newExamDuration),is_published:true,created_by:user?.id}).select("id,title,description,grade,duration_minutes,total_points,subject_id,subjects(name)").single();
    setBusy(false);
    if(error){setNotice("تعذر إنشاء الاختبار: "+error.message);return;}
    setExams(v=>[data as unknown as Exam,...v]);setNewExamTitle("");setNewExamDescription("");setNewExamGrade("");setNotice("تم إنشاء الاختبار ونشره.");
  };
  const createQuestion=async()=>{
    if(!supabase||(!adminMode&&!teacherMode)||!questionExam||!questionBody||questionOptions.some(x=>!x.trim())){setNotice("أكمل السؤال والاختيارات وحدد الاختبار.");return;}
    setBusy(true);
    const options=questionOptions.map((text,i)=>({id:["a","b","c","d"][i],text}));
    const {error}=await supabase.rpc("admin_create_question",{p_exam_id:questionExam,p_body:questionBody,p_options:options,p_correct_option_id:correctOption,p_points:1,p_explanation:questionExplanation});
    setBusy(false);
    if(error){setNotice("تعذر إضافة السؤال: "+error.message);return;}
    const {data:updatedExam}=await supabase.from("exams").select("total_points").eq("id",questionExam).maybeSingle();
    if(updatedExam)setExams(v=>v.map(e=>e.id===questionExam?{...e,total_points:updatedExam.total_points}:e));
    setQuestionBody("");setQuestionOptions(["","","",""]);setQuestionExplanation("");setNotice("تمت إضافة السؤال والإجابة الصحيحة بأمان.");
  };
  const logout=async()=>{if(supabase&&user){await supabase.from("student_presence").delete().eq("user_id",user.id);await supabase.auth.signOut();}setUser(null);setStudentAttempts([]);setAttemptCount(0);setView("home");};
  const authenticate=async()=>{
    const client=supabase;
    if(!client){setNotice("الاتصال بقاعدة البيانات غير مكتمل حاليًا.");return;}
    setBusy(true);setNotice("");
    const response=authMode==="signup"
      ? await client.auth.signUp({email,password,options:{data:{display_name:displayName,account_type:accountType,grade:accountType==="student"?selectedGrade:"",track:accountType==="student"?selectedTrack:"",language_track:accountType==="student"?selectedLanguageTrack:""}}})
      : await client.auth.signInWithPassword({email,password});
    setBusy(false);
    if(response.error){setNotice(response.error.message==="Invalid login credentials"?"البريد الإلكتروني أو كلمة المرور غير صحيحة.":response.error.message);return;}
    const authUser=response.data.user;
    setUser(response.data.session?authUser:null);
    if(authMode==="signup"&&!response.data.session){
      setNotice("تم إنشاء الحساب. راجع بريدك لتأكيد التسجيل ثم سجّل الدخول.");
      return;
    }
    setAuthOpen(false);
    let profileRole:string|null=null;
    if(authUser){
      const {data:profile}=await client.from("profiles").select("display_name,role,grade,track,language_track").eq("id",authUser.id).maybeSingle();
      if(profile){
        profileRole=profile.role;
        setProfileName(profile.display_name||"");
        setAdminMode(profile.role==="admin");
        setTeacherMode(profile.role==="teacher");
        setSelectedGrade(profile.grade||selectedGrade);
        setSelectedTrack(profile.track||"");
        setSelectedLanguageTrack(profile.language_track||"");
        if(!profile.grade&&selectedGrade&&accountType==="student"){
          void client.from("profiles").update({grade:selectedGrade,track:selectedTrack||null,language_track:selectedLanguageTrack||null}).eq("id",authUser.id);
        }
      }
      if(accountType==="teacher"&&profileRole!=="teacher"){
        const {error:requestError}=await client.rpc("request_teacher_access");
        if(requestError)setNotice("تم تسجيل الدخول، لكن تعذر إرسال طلب المعلم: "+requestError.message);
      }
      const {data:request}=await client.from("teacher_requests").select("id,status").eq("user_id",authUser.id).maybeSingle();
      setTeacherRequest(request||null);
    }
    if(window.location.pathname==="/control-room"){
      if(profileRole==="admin"){setView("admin");setNotice("أهلاً بيك في لوحة إدارة Quarks.");}
      else{setView("admin");setNotice("أدخل رمز التفعيل الخاص بك لإعداد مدير المنصة.");}
    }else if(window.location.pathname==="/teacher"){
      if(profileRole==="teacher"){setView("teacher");setNotice(`أهلاً بيك ${profileName||"في Quarks"}.`);}
      else{setView("dashboard");setNotice("تم تسجيل دخولك. طلب اعتماد المعلم قيد المراجعة، وستظهر لوحة المعلم بعد الموافقة.");}
    }else{
      if(profileRole==="teacher")nav("teacher");else if(selectedSubject)nav("exams");else nav("dashboard");
      setNotice(accountType==="teacher"?"تم إنشاء حسابك، وطلب المعلم قيد مراجعة الإدارة.":"أهلًا بيك في Quarks!");
    }
  };

  const chooseGrade=async(grade:string)=>{
    setSelectedGrade(grade);setSelectedSubject("");setSelectedTrack("");setSelectedLanguageTrack("");
    if(!user){setAccountType("student");setAuthMode("signin");setAuthOpen(true);setNotice("سجّل دخولك كطالب علشان تفتح مواد "+grade+".");return;}
    if(supabase) await supabase.from("profiles").update({grade,track:null,language_track:null}).eq("id",user.id);
    setSelectedTrack("");nav("dashboard");
  };
  const chooseSubject=(subject:string)=>{
    setSelectedSubject(subject);
    if(!user){setSelectedGrade(catalogGrade);setAccountType("student");setAuthMode("signin");setAuthStep(1);setAuthOpen(true);setNotice("سجّل دخولك كطالب علشان تشوف اختبارات "+subject+".");return;}
    nav("exams");
  };
  const startAccount=(type:"student"|"teacher")=>{
    setAccountType(type);setAuthMode("signin");setAuthStep(1);setAuthOpen(true);setNotice(type==="teacher"?"أنشئ حساب معلم، وسيصل طلبك للإدارة للمراجعة.":"أنشئ حساب طالب وابدأ رحلتك التعليمية.");
  };
  useEffect(()=>{
    const client=supabase;
    if(!client||!user)return;
    const report=(message:string,stack?:string)=>{
      void client.from("platform_error_logs").insert({user_id:user.id,message:message.slice(0,1000),stack:stack?.slice(0,3000)||null,page:window.location.pathname});
    };
    const onError=(event:ErrorEvent)=>report(event.message,event.error?.stack);
    const onRejection=(event:PromiseRejectionEvent)=>{
      const reason=event.reason as {message?:string;stack?:string}|undefined;
      report(reason?.message||String(event.reason),reason?.stack);
    };
    window.addEventListener("error",onError);
    window.addEventListener("unhandledrejection",onRejection);
    return ()=>{window.removeEventListener("error",onError);window.removeEventListener("unhandledrejection",onRejection);};
  },[user]);
  useEffect(()=>{
    const client=supabase;
    if(!client||!user)return;
    const beat=()=>{void client.from("student_presence").upsert({user_id:user.id,last_seen_at:new Date().toISOString(),page:view},{onConflict:"user_id"});};
    beat();const timer=window.setInterval(beat,30000);
    return ()=>window.clearInterval(timer);
  },[user,view]);
  useEffect(()=>{
    const client=supabase;
    if(!client||!adminMode)return;
    const refresh=async()=>{
      const [p,t,u,a,errs,allExams]=await Promise.all([
        client.from("student_presence").select("user_id,last_seen_at,page").gte("last_seen_at",new Date(Date.now()-90000).toISOString()).order("last_seen_at",{ascending:false}),
        client.from("teacher_requests").select("id,user_id,display_name,email,requested_at,status").order("requested_at",{ascending:false}),
        client.rpc("admin_list_users"),
        client.from("exam_attempts").select("*").order("created_at",{ascending:false}),
        client.from("platform_error_logs").select("id,user_id,message,page,created_at").order("created_at",{ascending:false}).limit(50),
        client.from("exams").select("id,title,description,grade,duration_minutes,total_points,subject_id,is_published,subjects(name)").order("created_at",{ascending:false})
      ]);
      if(p.data)setOnlineStudents(p.data);if(t.data)setTeacherRequests(t.data);if(u.data)setAdminUsers(u.data);if(a.data)setAdminAttempts(a.data);if(errs.data)setAdminErrors(errs.data);if(allExams.data)setExams(allExams.data as unknown as Exam[]);
    };
    void refresh();const timer=window.setInterval(()=>void refresh(),20000);
    return ()=>window.clearInterval(timer);
  },[adminMode,user]);
  const uploadSubjectIcon=async(file:File|null,slug:string)=>{
    if(!file||!supabase||!adminMode||!slug)return;
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)){setNotice("ارفع صورة PNG أو JPG أو WebP فقط.");return;}
    if(file.size>2*1024*1024){setNotice("حجم الأيقونة لازم يكون أقل من 2 ميجابايت.");return;}
    setIconUploadBusy(true);
    const extension=file.type==="image/png"?"png":file.type==="image/jpeg"?"jpg":"webp";
    const path=slug+"/icon-"+Date.now()+"."+extension;
    const {error:uploadError}=await supabase.storage.from("subject-icons").upload(path,file,{upsert:true,contentType:file.type,cacheControl:"31536000"});
    if(uploadError){setIconUploadBusy(false);setNotice("تعذر رفع الأيقونة: "+uploadError.message);return;}
    const {data}=supabase.storage.from("subject-icons").getPublicUrl(path);
    const {error:updateError}=await supabase.from("subjects").update({icon_url:data.publicUrl}).eq("slug",slug);
    setIconUploadBusy(false);
    if(updateError){setNotice("تم رفع الصورة لكن تعذر ربطها بالمادة: "+updateError.message);return;}
    setSubjects(items=>items.map(item=>item.slug===slug?{...item,icon_url:data.publicUrl}:item));
    setNotice("تم حفظ أيقونة المادة بنجاح، وستظهر للطلاب.");
  };
  const parseWordExam=async(file:File|null)=>{
    if(!file)return;
    if(!file.name.toLowerCase().endsWith(".docx")){setNotice("ارفع ملف Word بصيغة DOCX.");return;}
    if(file.size>10*1024*1024){setNotice("حجم ملف Word يجب ألا يتجاوز 10 ميجابايت.");return;}
    setImportBusy(true);setNotice("");
    try{
      const {default:mammoth}=await import("mammoth");
      const extracted=await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});
      const lines=extracted.value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
      const parsed:ImportedQuestion[]=[];
      let current:ImportedQuestion|null=null;
      const flush=()=>{if(current&&current.body.trim()){current.options=current.options.slice(0,4);while(current.options.length<4)current.options.push("");parsed.push(current);}current=null;};
      const letter=(value:string)=>{const v=value.trim().toUpperCase();if(["أ","ا","A"].includes(v))return "a";if(["ب","B"].includes(v))return "b";if(["ج","C"].includes(v))return "c";if(["د","D"].includes(v))return "d";return "";};
      for(const line of lines){
        const q=line.match(/^(?:س(?:ؤال)?\s*)?([0-9٠-٩]{1,3})\s*[.)\-ـ:：]\s*(.+)$/);
        const option=line.match(/^([أابجددA-Da-d])\s*[)\].\-:：]\s*(.+)$/i);
        const answer=line.match(/(?:الإجابة\s*(?:الصحيحة)?|الاجابة\s*(?:الصحيحة)?|Answer)\s*[:：\-]\s*([أابجددA-Da-d])/i);
        const explanation=line.match(/(?:شرح الإجابة|التفسير|Explanation)\s*[:：\-]\s*(.+)/i);
        if(q){flush();current={body:q[2].trim(),options:[],correct:"",explanation:""};continue;}
        if(!current)continue;
        if(option){current.options.push(option[2].trim());continue;}
        if(answer){current.correct=letter(answer[1]);continue;}
        if(explanation){current.explanation=explanation[1].trim();continue;}
        if(current.options.length===0)current.body+=" "+line;
      }
      flush();
      setImportedQuestions(parsed);setImportFileName(file.name);setImportSavedCount(0);setImportDraftExamId("");setImportTargetMode("new");
      setImportExamTitle(file.name.replace(/\.docx$/i,"").replace(/[_-]+/g," ").trim());
      if(selectedGrade)setImportExamGrade(selectedGrade);
      setNotice(parsed.length?("تم استخراج "+parsed.length+" سؤالًا. راجع الأسئلة والإجابات قبل الحفظ."): "لم أتعرف على أسئلة في الملف. استخدم ترقيمًا مثل 1- نص السؤال، ثم أ) ب) ج) د)، ثم الإجابة: أ.");
    }catch(error){setNotice("تعذر قراءة ملف Word. تأكد أنه ملف DOCX سليم.");}
    finally{setImportBusy(false);}
  };
  const saveImportedQuestions=async()=>{
    if(!supabase||!adminMode||!importedQuestions.length){setNotice("ارفع ملفًا وتأكد من وجود أسئلة مستوردة.");return;}
    if(importedQuestions.some(q=>!q.body.trim()||q.options.some(o=>!o.trim())||!q.correct)){setNotice("راجع كل سؤال: أكمل نصه والاختيارات وحدد الإجابة الصحيحة قبل الحفظ.");return;}
    setBusy(true);
    let targetExamId=questionExam;
    let draftExamId=importDraftExamId;
    if(importTargetMode==="new"){
      if(!importExamTitle.trim()||!importExamGrade||!importExamSubject||Number(importExamDuration)<5||Number(importExamDuration)>180){
        setBusy(false);setNotice("أكمل اسم الاختبار والصف والمادة والمدة (من 5 إلى 180 دقيقة).");return;
      }
      const {data:created,error:createError}=await supabase.from("exams").insert({
        title:importExamTitle.trim(),subject_id:importExamSubject,grade:importExamGrade,
        description:"امتحان مستورد من ملف Word: "+importFileName,
        duration_minutes:Number(importExamDuration),is_published:false,created_by:user?.id
      }).select("id,title,description,grade,duration_minutes,total_points,subject_id,is_published,subjects(name)").single();
      if(createError||!created){setBusy(false);setNotice("تعذر إنشاء الاختبار: "+(createError?.message||"خطأ غير معروف"));return;}
      targetExamId=created.id;draftExamId=created.id;setQuestionExam(created.id);setImportDraftExamId(created.id);setImportTargetMode("existing");
      setExams(items=>[created as unknown as Exam,...items.filter(item=>item.id!==created.id)]);
    }
    if(!targetExamId){setBusy(false);setNotice("اختار الاختبار الذي ستضاف إليه الأسئلة.");return;}
    for(let i=importSavedCount;i<importedQuestions.length;i++){
      const q=importedQuestions[i];
      const options=q.options.map((text,index)=>({id:["a","b","c","d"][index],text}));
      const {error}=await supabase.rpc("admin_create_question",{p_exam_id:targetExamId,p_body:q.body,p_options:options,p_correct_option_id:q.correct,p_points:1,p_explanation:q.explanation||""});
      if(error){setBusy(false);setNotice("تم حفظ "+i+" من "+importedQuestions.length+" سؤالًا. الاختبار محفوظ كمسودة، أصلح المشكلة واضغط الحفظ للمتابعة: "+error.message);return;}
      setImportSavedCount(i+1);
    }
    if(draftExamId===targetExamId){
      const {data:published,error:publishError}=await supabase.from("exams").update({is_published:true}).eq("id",targetExamId)
        .select("id,title,description,grade,duration_minutes,total_points,subject_id,is_published,subjects(name)").single();
      if(publishError||!published){setBusy(false);setNotice("تم حفظ الأسئلة كلها، لكن تعذر نشر الاختبار. سيظل مسودة ويمكنك إعادة المحاولة.");return;}
      setExams(items=>[published as unknown as Exam,...items.filter(item=>item.id!==targetExamId)]);
      setNotice("تم إنشاء الاختبار ونشره بعد حفظ "+importedQuestions.length+" سؤالًا بنجاح.");
    }else{
      const {data:updatedExam}=await supabase.from("exams").select("total_points").eq("id",targetExamId).maybeSingle();
      if(updatedExam)setExams(items=>items.map(e=>e.id===targetExamId?{...e,total_points:updatedExam.total_points}:e));
      setNotice("تم استيراد وحفظ "+importedQuestions.length+" سؤالًا في الاختبار.");
    }
    setBusy(false);setImportedQuestions([]);setImportFileName("");setImportSavedCount(0);setImportDraftExamId("");setImportTargetMode("new");setImportExamTitle("");setImportExamGrade("");setImportExamSubject("");
  };
  const claimAdmin=async()=>{
    if(!supabase||!adminBootstrapToken.trim())return;
    setBusy(true);
    const {error}=await supabase.rpc("claim_initial_admin",{p_token:adminBootstrapToken.trim()});
    setBusy(false);
    if(error){setNotice("تعذر تفعيل المدير: "+error.message);return;}
    setAdminMode(true);setTeacherMode(false);setAdminBootstrapToken("");setView("admin");setNotice("تم تفعيل حسابك كمدير المنصة.");
  };
  const reviewTeacher=async(id:string,decision:"approved"|"rejected")=>{
    if(!supabase)return;setBusy(true);
    const {error}=await supabase.rpc("admin_review_teacher_request",{p_request_id:id,p_decision:decision});
    setBusy(false);if(error){setNotice("تعذر تحديث طلب المعلم: "+error.message);return;}
    setTeacherRequests(v=>v.map(r=>r.id===id?{...r,status:decision}:r));
    setNotice(decision==="approved"?"تمت الموافقة على طلب المعلم.":"تم رفض طلب المعلم.");
  };

  const activeStudents=onlineStudents.filter(p=>adminUsers.some(u=>u.id===p.user_id&&u.role==="student"));
  const subjectForIcon=(name:string)=>subjects.find(item=>item.name===name&&Boolean(item.icon_url?.startsWith("http")))||subjects.find(item=>item.name===name)||name;
  const attemptedExamIds=new Set(studentAttempts.map((attempt:any)=>attempt.exam_id));
  const completedExamIds=new Set(studentAttempts.filter((attempt:any)=>attempt.status==="submitted").map((attempt:any)=>attempt.exam_id));
  const studentGradeExams=exams.filter(exam=>exam.is_published!==false&&(!selectedGrade||exam.grade===selectedGrade));
  const unattemptedStudentExams=studentGradeExams.filter(exam=>!attemptedExamIds.has(exam.id));
  const completedStudentExams=studentGradeExams.filter(exam=>completedExamIds.has(exam.id));
  const selectedSubjectExams=studentGradeExams.filter(exam=>!selectedSubject||exam.subjects?.name===selectedSubject);
  const studentPoints=studentAttempts.filter((attempt:any)=>attempt.status==="submitted").reduce((sum:number,attempt:any)=>sum+Number(attempt.score||0),0);
  const currentQuestion=questions[questionIndex];
  const nav=(v:View)=>{setView(v);setMobileMenu(false);setNotice("");};
  return <div className="app-shell">
    <header className="topbar"><div className="nav-wrap">
      <button className="brand" onClick={()=>nav("home")} aria-label="Quarks الرئيسية"><span className="brand-mark"><img src="/quarks-icon.svg" alt="" /></span><span>QUARKS</span></button>
      <nav className={"nav-links"+(mobileMenu?" open":"")} aria-label="التنقل">
        {view==="home"&&<><button onClick={()=>{setMobileMenu(false);document.getElementById("home-grades")?.scrollIntoView({behavior:"smooth"});}}>المراحل الدراسية</button><button onClick={()=>{setMobileMenu(false);document.getElementById("home-subjects")?.scrollIntoView({behavior:"smooth"});}}>المواد</button><button onClick={()=>{setMobileMenu(false);document.getElementById("home-exams")?.scrollIntoView({behavior:"smooth"});}}>الاختبارات</button><button onClick={()=>{setMobileMenu(false);document.getElementById("home-how")?.scrollIntoView({behavior:"smooth"});}}>كيف تعمل المنصة؟</button></>}
      </nav>
      <button className="mobile-toggle" type="button" aria-label={mobileMenu?"إغلاق القائمة":"فتح القائمة"} aria-expanded={mobileMenu} onClick={()=>setMobileMenu(v=>!v)}><Menu size={19}/></button>
      <div className="nav-actions">{user?<><button className="user-chip" onClick={()=>nav("dashboard")}><span className="avatar"><UserRound size={15}/></span><span>أهلاً، {profileName||"بك"}</span></button><button className="icon-btn" title="تسجيل الخروج" onClick={logout}><LogOut size={18}/></button></>:<button className="btn btn-primary btn-small" onClick={()=>startAccount("student")}>دخول الطلاب</button>}</div>
    </div></header>
    {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
    {activeExam?<main className="exam-stage"><div className="exam-top"><button className="text-btn" onClick={()=>{if(confirm("هل تريد الخروج من الاختبار؟ قد تفقد إجاباتك.")){setActiveExam(null);setResult(null);}}}><X size={18}/> خروج</button><div><b>{activeExam.title}</b><span>السؤال {questionIndex+1} من {questions.length}</span></div></div><div className="exam-progress"><span style={{width:((questionIndex+1)/questions.length*100)+"%"}}/></div><div className="exam-card"><div className="question-kicker">السؤال {String(questionIndex+1).padStart(2,"0")} <span>•</span> {currentQuestion?.points} درجة</div><h2>{currentQuestion?.body}</h2><div className="options-list">{currentQuestion?.options.map((o,i)=><button key={o.id} className={"option "+(answers[currentQuestion.id]===o.id?"option-selected":"")} onClick={()=>{setAnswers(a=>({...a,[currentQuestion.id]:o.id}));const attemptId=sessionStorage.getItem("quarks_attempt");const client=supabase;if(client&&attemptId&&attemptId!=="demo"){answerSaveQueue.current=answerSaveQueue.current.catch(()=>null).then(async()=>{const saved=await client.from("attempt_answers").upsert({attempt_id:attemptId,question_id:currentQuestion.id,selected_option_id:o.id},{onConflict:"attempt_id,question_id"});if(saved.error)failedAnswerIds.current.add(currentQuestion.id);else failedAnswerIds.current.delete(currentQuestion.id);return saved;});}}}><span className="option-letter">{["أ","ب","ج","د"][i]||i+1}</span>{o.text}{answers[currentQuestion.id]===o.id&&<CheckCircle2 className="option-check" size={19}/>}</button>)}</div><div className="question-nav"><button className="btn btn-ghost" disabled={questionIndex===0} onClick={()=>setQuestionIndex(v=>v-1)}>السابق</button><span>{Object.keys(answers).length} / {questions.length} تمت الإجابة</span>{questionIndex<questions.length-1?<button className="btn btn-primary" onClick={()=>setQuestionIndex(v=>v+1)}>التالي <ChevronLeft size={17}/></button>:<button className="btn btn-success" onClick={()=>{if(confirm("تأكيد تسليم الاختبار؟"))void submitExam();}}>تسليم الاختبار <CheckCircle2 size={17}/></button>}</div></div><div className="question-dots">{questions.map((q,i)=><button key={q.id} className={(i===questionIndex?"dot-current ":"")+(answers[q.id]?"dot-answered":"")} onClick={()=>setQuestionIndex(i)}>{i+1}</button>)}</div></main>
    :result?<main className="result-page"><div className="result-card"><div className="result-icon"><Trophy size={36}/></div><span className="eyebrow">اكتملت المحاولة</span><h1>أحسنت! خلصت الاختبار</h1><div className="score-circle"><strong>{Math.round(result.score)}</strong><span>من {result.max}</span></div><p>جاوبت صح على {result.correct} من {result.count} سؤال</p><div className="result-actions"><button className="btn btn-primary" onClick={()=>{setResult(null);setView("exams");}}>اختبار تاني</button><button className="btn btn-ghost" onClick={()=>{setResult(null);nav("dashboard");}}>لوحة الطالب</button></div></div></main>
    :<main>
      {view==="home"&&<main className="minimal-home">
        <div className="home-glow home-glow-a"/><div className="home-glow home-glow-b"/>
        <section className="minimal-hero">
          <div className="minimal-copy">
            <span className="minimal-kicker"><Sparkles size={16}/> QUARKS</span>
            <h1>كل سؤال<br/><span>يفتح لك طريق.</span></h1>
            <div className="minimal-actions">
              <button className="btn btn-primary btn-large" onClick={()=>startAccount("student")}>تسجيل دخول كطالب <ArrowLeft size={18}/></button>
              <button className="btn btn-outline btn-large" onClick={()=>startAccount("teacher")}>تسجيل دخول كمعلم <GraduationCap size={18}/></button>
            </div>
          </div>
          <div className="quarks-hero-art" aria-label="طالب سعيد يتعلم أمام أهرامات مصر" onMouseMove={e=>{const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;e.currentTarget.style.setProperty("--px",String(x*12)+"px");e.currentTarget.style.setProperty("--py",String(y*9)+"px");}} onMouseLeave={e=>{e.currentTarget.style.setProperty("--px","0px");e.currentTarget.style.setProperty("--py","0px");}}>
            <img className="quarks-hero-illustration" src="/quarks-hero.svg" alt="طالب مبتسم يحمل حقيبته وأمامه أهرامات مصر وكتب تعليمية"/>
            <span className="hero-floating-card hero-card-exam"><BookOpen size={17}/> اختبارات ممتعة <b>ابدأ التحدي</b></span>
            <span className="hero-floating-card hero-card-points"><Trophy size={17}/> نقاطك بتزيد <b>+25 نقطة</b></span>
            <span className="hero-star hero-star-one">✦</span><span className="hero-star hero-star-two">✧</span><span className="hero-star hero-star-three">✦</span>
          </div>
        </section>

        <div className="home-greeting"><span className="home-greeting-mark"><img src="/quarks-icon.svg" alt="Quarks"/></span><div><b>مرحباً {user?(profileName||"بك"):"بك"} 👋</b><p>{user?"سعيدون بعودتك إلى Quarks. واصل رحلتك التعليمية.":"أهلاً بك في Quarks، منصتك للاختبارات والتعلّم."}</p></div></div>
        <section className="quarks-stats" aria-label="إحصائيات المنصة"><div className="quarks-stat"><span>إجمالي الأسئلة</span><strong><CountUp value={totalQuestionCount}/></strong><small>سؤال تدريبي</small></div>{studentCount>100&&<div className="quarks-stat student-count-stat"><span><i className="online-indicator"/> مجتمع المتعلمين</span><strong><CountUp value={studentCount}/></strong><small>طالب نشط في المنصة</small></div>}</section>
        <section className="home-section home-grades-section" id="home-grades">
          <div className="home-section-heading">
            <span className="home-eyebrow">اختار مرحلتك</span>
            <h2>رحلتك الدراسية تبدأ من هنا</h2>
            <p>كل صف له مواده ومساره المناسب. اختار صفك واستكشف المواد قبل تسجيل الدخول.</p>
          </div>
          <div className="home-stage-grid">
            {gradeGroups.map((group,index)=><article className={`home-stage-card home-stage-${index}`} key={group.title}>
              <div className="home-stage-head"><span>{group.icon}</span><div><h3>{group.title}</h3><small>{group.grades.length} صفوف دراسية</small></div></div>
              <div className="home-grade-list">
                {group.grades.map((grade,i)=><button type="button" className={catalogGrade===grade?"home-grade-chip active":"home-grade-chip"} key={grade} onClick={()=>{setCatalogGrade(grade);void chooseGrade(grade);}}><span>{["١","٢","٣","٤","٥","٦"][i]||i+1}</span>{grade.replace("الصف ","")}</button>)}
              </div>
            </article>)}
          </div>
          <div className="home-selected-grade">
            <div><span className="home-eyebrow">الصف المختار</span><h3>{catalogGrade}</h3><p>المواد الدراسية المتاحة لهذا الصف</p></div>
            <div className="home-selected-subjects">
              {(gradeSubjects[catalogGrade]||[]).map((subject,i)=><button type="button" key={subject} onClick={()=>chooseSubject(subject)} className="home-subject-pill"><SubjectIcon subject={subjectForIcon(subject)}/>{subject}<ArrowLeft size={14}/></button>)}
            </div>
          </div>
        </section>

        <section className="home-section home-catalog-section" id="home-subjects">
          <div className="home-section-heading">
            <span className="home-eyebrow">مكتبة المواد</span>
            <h2>كل المواد في مكان واحد</h2>
            <p>استكشف المواد الأساسية والعلمية والأدبية، ثم اختار صفك لمعرفة المواد المقررة عليك.</p>
          </div>
          <div className="home-subject-grid">
            {[...new Set(Object.values(gradeSubjects).flat())].map((subject,i)=><button type="button" className="home-subject-card" key={subject} onClick={()=>chooseSubject(subject)}>
              <span className={`home-subject-icon subject-tone-${i%5}`}><SubjectIcon subject={subjectForIcon(subject)}/></span>
              <b>{subject}</b><small>{exams.filter(e=>e.is_published!==false&&e.subjects?.name===subject).length} اختبارات</small>
            </button>)}
          </div>
        </section>

        <section className="home-section home-exams-section" id="home-exams">
          <div className="home-section-heading home-heading-row">
            <div><span className="home-eyebrow">تدريب عملي</span><h2>اختبارات منشورة</h2><p>اختار الاختبار المناسب لصفك ومادتك وابدأ التدريب.</p></div>
            <span className="home-live-count"><BookOpen size={16}/> اختبارات متاحة</span>
          </div>
          <div className="home-exam-grid">
            {exams.filter(exam=>exam.is_published!==false).slice(0,5).map((exam,i)=><article className="home-exam-card" key={exam.id}>
              <div className={`home-exam-icon home-exam-tone-${i%3}`}><SubjectIcon subject={subjectForIcon(exam.subjects?.name||"مادة")}/></div>
              <span className="home-exam-subject">{exam.subjects?.name||"مادة دراسية"}</span>
              <h3>{exam.title}</h3><p>{exam.description}</p>
              <div className="home-exam-meta"><span>{exam.grade}</span></div>
              <button type="button" className="home-exam-action" onClick={()=>void startExam(exam)}>جرّب الاختبار <ArrowLeft size={16}/></button>
            </article>)}
          </div>
          <p className="home-demo-note">تقدر تسجل كطالب وتختار صفك لمشاهدة كل الاختبارات المنشورة المتاحة لموادك.</p>
        </section>

        <section className="quarks-leaderboard home-section" aria-labelledby="weekly-leaders-title"><div className="home-section-heading"><span className="home-eyebrow">إنجازات هذا الأسبوع</span><h2 id="weekly-leaders-title">أبطال Quarks</h2><p>أعلى ثلاثة طلاب جمعوا نقاطًا من اختباراتهم خلال الأسبوع الحالي.</p></div>{weeklyLeaders.length?<div className="leaderboard-grid">{weeklyLeaders.map((leader:any,index:number)=><article className={"leaderboard-card leaderboard-rank-"+(leader.rank_no||index+1)} key={(leader.rank_no||index)+leader.display_name}><span className="leaderboard-medal">{["🥇","🥈","🥉"][index]}</span><b>{leader.display_name}</b><small>{leader.grade||"الصف الدراسي غير محدد"}</small><strong>{Number(leader.points||0).toLocaleString("ar-EG")} نقطة</strong></article>)}</div>:<p className="leaderboard-empty">قائمة الصدارة هتظهر هنا أول ما الطلاب يسلّموا اختبارات خلال الأسبوع. كن أول بطل!</p>}</section>

        <section className="home-section home-how-section" id="home-how">
          <div className="home-section-heading"><span className="home-eyebrow">ببساطة ووضوح</span><h2>تجربتك على Quarks في 3 خطوات</h2><p>من اختيار الصف لحد ما تتابع مستواك ونتيجتك.</p></div>
          <div className="home-how-grid">
            <article><span>01</span><div className="home-how-icon">🎓</div><h3>اختار صفك</h3><p>حدد المرحلة والصف الدراسي عشان تظهر لك المواد المناسبة.</p></article>
            <article><span>02</span><div className="home-how-icon">📝</div><h3>تدرّب واختبر نفسك</h3><p>حل اختبارات متنوعة وراجع إجاباتك براحتك ومن غير عدّاد وقت.</p></article>
            <article><span>03</span><div className="home-how-icon">🏆</div><h3>تابع تقدمك</h3><p>ارجع لمحاولاتك ونتائجك واعرف إيه اللي محتاج تراجعه.</p></article>
          </div>
        </section>

        <section className="home-final-cta">
          <div><span className="home-eyebrow">جاهز تبدأ؟</span><h2>خطوتك الجاية تبدأ بسؤال.</h2><p>أنشئ حسابك كطالب أو ادخل كمعلم وابدأ رحلتك مع Quarks.</p></div>
          <div className="home-final-actions"><button className="btn btn-primary btn-large" onClick={()=>startAccount("student")}>ابدأ كطالب <ArrowLeft size={17}/></button><button className="btn btn-outline btn-large" onClick={()=>startAccount("teacher")}>مساحة المعلم <GraduationCap size={17}/></button></div>
        </section>
        <section className="daily-wisdom" aria-label="حكمة اليوم"><span>حكمة اليوم</span><p>“{wisdomToday}”</p><small>تتجدد كل 24 ساعة</small></section>
      </main>}
      {view==="exams"&&!activeExam&&<section className="section page-section"><button className="btn btn-ghost btn-small" onClick={()=>nav("dashboard")}>العودة إلى لوحة الطالب</button><span className="eyebrow">اختباراتك</span><h1>{selectedSubject||"كل اختبارات صفك"}</h1><p className="page-lead">{selectedSubjectExams.length} اختبار متاح — اختار الاختبار وابدأ الحل بدون وقت.</p><div className="student-exam-list">{selectedSubjectExams.length?selectedSubjectExams.map(exam=><article className={"home-exam-card"+(completedExamIds.has(exam.id)?" exam-card-completed":"")} key={exam.id}><div className="home-exam-icon"><SubjectIcon subject={subjectForIcon(exam.subjects?.name||"مادة")}/></div><span className="home-exam-subject">{exam.subjects?.name||"مادة"}</span><h3>{exam.title}</h3><p>{exam.description}</p><div className="home-exam-meta"><span>{exam.grade}</span></div>{completedExamIds.has(exam.id)?<span className="exam-complete-pill">تم التسليم</span>:<button className="home-exam-action" onClick={()=>void startExam(exam)}>ابدأ الاختبار <ArrowLeft size={16}/></button>}</article>):<p className="empty-history">لا توجد اختبارات منشورة لهذه المادة في صفك حاليًا.</p>}</div></section>}
      {view==="dashboard"&&<section className="section page-section"><span className="eyebrow">مساحتك التعليمية</span><button className="btn btn-outline btn-small" onClick={()=>nav("results")}>نتائجي</button><div className="home-greeting student-dashboard-greeting"><span className="home-greeting-mark"><img src="/quarks-icon.svg" alt="Quarks"/></span><div><b>أهلاً بيك {profileName||"في Quarks"} 👋</b><p>تابع رحلتك، وارجع اختبر نفسك في أي وقت.</p></div></div>{user&&<div className="student-context"><label>الصف الدراسي<select value={selectedGrade} onChange={e=>{setSelectedGrade(e.target.value);setSelectedTrack("");setSelectedLanguageTrack("");setSelectedSubject("");if(supabase)void supabase.from("profiles").update({grade:e.target.value,track:null,language_track:null}).eq("id",user.id);}}><option value="">اختار صفك</option>{gradeGroups.flatMap(g=>g.grades).map(g=><option key={g}>{g}</option>)}</select></label>{!selectedGrade.includes("الثانوي")&&selectedGrade&&<label>نوع التعليم<select value={selectedLanguageTrack||"عربي"} onChange={e=>{setSelectedLanguageTrack(e.target.value);setSelectedSubject("");if(supabase)void supabase.from("profiles").update({language_track:e.target.value}).eq("id",user.id);}}><option value="عربي">عربي</option><option value="لغات">لغات</option></select></label>}{selectedGrade.includes("الثانوي")&&(selectedGrade.includes("الثاني")||selectedGrade.includes("الثالث"))&&<label>الشعبة<select value={selectedTrack} onChange={e=>{setSelectedTrack(e.target.value);setSelectedSubject("");if(supabase)void supabase.from("profiles").update({track:e.target.value}).eq("id",user.id);}}><option value="">اختار الشعبة</option>{(selectedGrade.includes("الثاني")?["علمي","أدبي"]:["علمي علوم","علمي رياضة","أدبي"]).map(t=><option key={t}>{t}</option>)}</select></label>}</div>}{!user&&<div className="login-prompt"><UserRound size={25}/><div><b>سجّل دخولك علشان تحفظ تقدمك</b><span>حسابك بيجمع محاولاتك ونتائجك في مكان واحد.</span></div><button className="btn btn-primary" onClick={()=>setAuthOpen(true)}>تسجيل الدخول</button></div>}<div className="dashboard-stats student-progress-stats"><div><span>الاختبارات المتاحة</span><b>{studentGradeExams.length}</b><BookOpen/></div><div><span>اختبارات أنهيتها</span><b>{completedStudentExams.length}</b><CheckCircle2/></div><div><span>لم تبدأها بعد</span><b>{unattemptedStudentExams.length}</b><Target/></div><div><span>مواد صفك</span><b>{getStudentSubjects(selectedGrade,selectedTrack,selectedLanguageTrack||"عربي").length}</b><GraduationCap/></div><div><span>نقاطك</span><b>{studentPoints.toLocaleString("ar-EG")}</b><Trophy/></div></div><div className="section-heading compact"><div><h2>مواد صفك الدراسي</h2><p>المواد بتظهر حتى لو لسه مفيش عليها اختبارات.</p></div></div><div className="student-subject-grid">{getStudentSubjects(selectedGrade,selectedTrack,selectedLanguageTrack||"عربي").map((s,i)=><button className="student-subject-card" key={s} onClick={()=>{setSelectedSubject(s);nav("exams");}}><SubjectIcon subject={subjectForIcon(s)}/><b>{s}</b><small>{exams.filter(e=>e.grade===selectedGrade&&(e.subjects?.name===s)).length} اختبار</small></button>)}{(selectedGrade==="الصف الثاني الثانوي"||selectedGrade==="الصف الثالث الثانوي")&&!selectedTrack&&<div className="track-required">اختار الشعبة من القائمة بالأعلى علشان نعرض المواد المناسبة ليك.</div>}</div><div className="student-exam-columns"><div className="student-exam-column"><div className="section-heading compact"><div><h2>اختبارات لسه ما بدأتَهاش</h2><p>الاختبارات المتاحة في كل مواد صفك.</p></div></div>{unattemptedStudentExams.length?unattemptedStudentExams.map(exam=><div className="student-exam-status-row" key={exam.id}><SubjectIcon subject={subjectForIcon(exam.subjects?.name||"مادة")}/><div><b>{exam.title}</b><small>{exam.subjects?.name||"مادة"}</small></div><button className="btn btn-primary btn-small" onClick={()=>void startExam(exam)}>ابدأ</button></div>):<p className="empty-history">أحسنت! لا توجد اختبارات جديدة غير محلولة حاليًا.</p>}</div><div className="student-exam-column"><div className="section-heading compact"><div><h2>اختبارات أنهيتها</h2><p>الاختبارات التي سلّمتها بالفعل.</p></div></div>{completedStudentExams.length?completedStudentExams.map(exam=><div className="student-exam-status-row completed" key={exam.id}><SubjectIcon subject={subjectForIcon(exam.subjects?.name||"مادة")}/><div><b>{exam.title}</b><small>{exam.subjects?.name||"مادة"} · تم التسليم</small></div><span className="exam-complete-pill">مكتمل</span></div>):<p className="empty-history">لم تنه أي اختبار بعد. أول إنجاز قريب!</p>}</div></div><div className="student-history"><div className="section-heading compact"><div><h2>آخر محاولاتك</h2><p>نتائجك السابقة محفوظة في حسابك.</p></div></div>{studentAttempts.length?studentAttempts.map(a=><div className="history-row" key={a.id}><div><b>{exams.find(e=>e.id===a.exam_id)?.title||"اختبار"}</b><small>{new Date(a.started_at).toLocaleDateString("ar-EG")}</small></div><span className={a.status==="submitted"?"history-done":"history-pending"}>{a.status==="submitted"?"تم التسليم":"قيد التنفيذ"}</span><b>{a.score===null?"—":a.score+" / "+a.max_score}</b></div>):<p className="empty-history">لسه مفيش محاولات. أول اختبار ليك مستنيك.</p>}</div><div className="section-heading compact"><div><h2>{selectedSubject||"اختبارات صفك"}</h2><p>الاختبارات المنشورة في المادة المختارة.</p></div></div><div className="exam-grid">{exams.filter(e=>(!selectedGrade||e.grade===selectedGrade)&&(!selectedSubject||e.subjects?.name===selectedSubject)).slice(0,12).map((e,i)=><article className={"exam-card-item "+(completedExamIds.has(e.id)?"exam-card-completed":"")} key={e.id}><div className={"exam-card-icon icon-"+(i%3)}><SubjectIcon subject={subjectForIcon(e.subjects?.name||"مادة")}/></div><div className="exam-meta"><span>{e.subjects?.name||"مادة"}</span><span>{e.duration_minutes} دقيقة</span>{completedExamIds.has(e.id)&&<span className="exam-complete-pill">تم الحل</span>}</div><h3>{e.title}</h3><p>{e.description}</p><button className="btn btn-primary btn-block" onClick={()=>void startExam(e)}>ابدأ الاختبار <ArrowLeft size={16}/></button></article>)}</div><div className="dashboard-wisdom"><span className="eyebrow">حكمة اليوم</span><p>{wisdomToday}</p></div></section>}
      {view==="results"&&<section className="section page-section"><button className="btn btn-ghost btn-small" onClick={()=>nav("dashboard")}>العودة إلى لوحة الطالب</button><span className="eyebrow">إنجازاتك</span><h1>نتائجي</h1><p className="page-lead">كل اختبار سلّمته ودرجتك فيه محفوظين هنا.</p><div className="student-history results-history">{studentAttempts.filter((attempt:any)=>attempt.status==="submitted").length?studentAttempts.filter((attempt:any)=>attempt.status==="submitted").map((attempt:any)=>{const exam=exams.find(item=>item.id===attempt.exam_id);return <article className="history-row" key={attempt.id}><div><b>{exam?.title||"اختبار"}</b><small>{exam?.subjects?.name||"مادة"} · {exam?.grade||"الصف غير محدد"}</small></div><strong>{Number(attempt.score||0).toLocaleString("ar-EG")} / {Number(attempt.max_score||0).toLocaleString("ar-EG")}</strong><span className="exam-complete-pill">مكتمل</span></article>}):<p className="empty-history">لسه ما سلّمتش أي اختبار. أول نتيجة ليك هتظهر هنا.</p>}</div></section>}
      {view==="teacher"&&teacherMode&&<section className="section page-section"><span className="eyebrow">مساحة المعلم المعتمد</span><h1>أهلاً بيك {profileName||"يا بطل"} 👋</h1><p className="page-lead">دي مساحتك لإدارة محاضراتك واختباراتك ومتابعة طلابك.</p><div className="admin-grid"><div className="admin-form"><h2>إنشاء اختبار</h2><label>اسم الاختبار<input value={newExamTitle} onChange={e=>setNewExamTitle(e.target.value)}/></label><label>المادة<select value={newExamSubject} onChange={e=>setNewExamSubject(e.target.value)}><option value="">اختار المادة</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>الصف<input value={newExamGrade} onChange={e=>setNewExamGrade(e.target.value)} placeholder="الصف الأول الثانوي"/></label><label>المدة بالدقائق<input type="number" min="1" value={newExamDuration} onChange={e=>setNewExamDuration(e.target.value)}/></label><label>الوصف<textarea value={newExamDescription} onChange={e=>setNewExamDescription(e.target.value)}/></label><button className="btn btn-primary btn-block" disabled={busy} onClick={()=>void createExam()}>إنشاء الاختبار</button></div><div className="admin-form"><h2>إضافة سؤال لاختبارك</h2><label>الاختبار<select value={questionExam} onChange={e=>setQuestionExam(e.target.value)}><option value="">اختار اختبارك</option>{exams.filter(e=>e.id.startsWith("demo-")===false).map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label><label>السؤال<textarea value={questionBody} onChange={e=>setQuestionBody(e.target.value)}/></label>{questionOptions.map((v,i)=><label key={i}>الاختيار {["أ","ب","ج","د"][i]}<input value={v} onChange={e=>setQuestionOptions(old=>old.map((x,j)=>j===i?e.target.value:x))}/></label>)}<label>الإجابة الصحيحة<select value={correctOption} onChange={e=>setCorrectOption(e.target.value)}>{["a","b","c","d"].map((x,i)=><option key={x} value={x}>{["أ","ب","ج","د"][i]}</option>)}</select></label><label>شرح الإجابة<textarea value={questionExplanation} onChange={e=>setQuestionExplanation(e.target.value)}/></label><button className="btn btn-primary btn-block" disabled={busy} onClick={()=>void createQuestion()}>حفظ السؤال</button></div></div><div className="section-heading compact"><div><h2>اختباراتي</h2><p>الاختبارات التي أنشأتها.</p></div></div><div className="exam-grid">{exams.filter(e=>!e.id.startsWith("demo-")&&e.grade).map(e=><article className="exam-card-item" key={e.id}><h3>{e.title}</h3><p>{e.grade} · {e.subjects?.name}</p><span>{e.duration_minutes} دقيقة</span></article>)}</div></section>}
      {view==="profile"&&<section className="section page-section"><span className="eyebrow">حسابك الشخصي</span><h1>الملف الشخصي</h1><div className="profile-card"><div className="profile-avatar">{(profileName||user?.email||"ط").slice(0,1).toUpperCase()}</div><div><h2>{profileName||"طالب Quarks"}</h2><p>{user?.email}</p><span className="role-pill">{adminMode?"مدير المنصة":teacherRequest?.status==="pending"?"طلب معلم قيد المراجعة":teacherRequest?.status==="approved"?"معلم معتمد":"حساب طالب"}</span></div></div><button className="btn btn-outline" onClick={logout}><LogOut size={17}/> تسجيل الخروج</button></section>}
      {view==="admin"&&!adminMode&&user&&<section className="section page-section admin-claim-page"><div className="admin-form"><span className="eyebrow">إعداد المالك الأول</span><h1>تفعيل مدير Quarks</h1><p>هذه خطوة لمرة واحدة لتحديد حسابك كمدير أساسي. لا يمكن استخدام الرمز بعد تفعيل أول مدير.</p><label>رمز التفعيل<input type="password" value={adminBootstrapToken} onChange={e=>setAdminBootstrapToken(e.target.value)} placeholder="أدخل رمز التفعيل الخاص بك"/></label><button className="btn btn-primary" disabled={busy||!adminBootstrapToken.trim()} onClick={()=>void claimAdmin()}>{busy?"جارٍ التحقق...":"تفعيل حساب المدير"}</button></div></section>}
      {view==="admin"&&adminMode&&<section className="section page-section admin-control-room"><span className="eyebrow">مساحة خاصة — صلاحية المدير فقط</span><h1>مركز إدارة Quarks</h1><p className="page-lead">إدارة الطلاب والمعلمين والاختبارات ومتابعة النشاط المباشر.</p><div className="dashboard-stats"><div><span>إجمالي الأسئلة</span><b>{totalQuestionCount===null?"—":totalQuestionCount.toLocaleString("ar-EG")}</b><BookOpen/></div><div><span>الطلاب المتصلون الآن</span><b>{activeStudents.length}</b><i className="online-indicator"/></div><div><span>إجمالي الحسابات الظاهرة</span><b>{adminUsers.length}</b></div><div><span>طلبات المعلمين المعلقة</span><b>{teacherRequests.filter(r=>r.status==="pending").length}</b></div><div><span>الاختبارات المنشورة</span><b>{exams.length}</b></div></div><div className="admin-grid"><div className="admin-form"><h2>الطلاب المتصلون الآن <span className="online-indicator"/></h2>{activeStudents.length?activeStudents.map(p=><div className="admin-list-row" key={p.user_id}><span className="online-indicator"/><b>{adminUsers.find(u=>u.id===p.user_id)?.display_name||"طالب"}</b><small>{adminUsers.find(u=>u.id===p.user_id)?.grade||"لم يحدد الصف"}</small><small>{new Date(p.last_seen_at).toLocaleTimeString("ar-EG")}</small></div>):<p>لا يوجد طلاب متصلون حاليًا.</p>}</div><div className="admin-form"><h2>طلبات تسجيل المعلمين</h2>{teacherRequests.filter(r=>r.status==="pending").length?teacherRequests.filter(r=>r.status==="pending").map(r=><div className="admin-list-row teacher-row" key={r.id}><div><b>{r.display_name}</b><small>{r.email}</small></div><button className="btn btn-success btn-small" disabled={busy} onClick={()=>void reviewTeacher(r.id,"approved")}>موافقة</button><button className="btn btn-ghost btn-small" disabled={busy} onClick={()=>void reviewTeacher(r.id,"rejected")}>رفض</button></div>):<p>لا توجد طلبات معلقة.</p>}</div></div><div className="admin-form admin-roster"><h2>آخر محاولات الاختبارات</h2><div className="admin-list-row admin-list-head"><b>الطالب</b><b>الاختبار</b><b>الحالة</b><b>النتيجة</b></div>{adminAttempts.map(a=><div className="admin-list-row" key={a.id}><b>{adminUsers.find(u=>u.id===a.student_id)?.display_name||"طالب"}</b><small>{exams.find(e=>e.id===a.exam_id)?.title||"اختبار"}</small><small>{a.status==="submitted"?"تم التسليم":"قيد التنفيذ"}</small><small>{a.score===null?"—":a.score+" / "+a.max_score}</small></div>)}</div><div className="admin-form admin-roster"><h2>سجل أخطاء المنصة</h2>{adminErrors.length?adminErrors.map(err=><div className="admin-list-row" key={err.id}><b>{err.message}</b><small>{err.page}</small><small>{new Date(err.created_at).toLocaleString("ar-EG")}</small></div>):<p>لا توجد أخطاء مسجلة.</p>}</div><div className="admin-form admin-roster"><h2>الاختبارات والمواد المسجلة</h2><p className="admin-roster-note">كل الاختبارات التي يديرها حسابك، سواء منشورة أو غير منشورة.</p>{exams.filter(e=>!e.id.startsWith("demo-")).map(e=><div className="admin-list-row admin-exam-row" key={e.id}><b>{e.title}</b><small>{e.grade||"كل الصفوف"}</small><small>{e.subjects?.name||subjects.find(s=>s.id===e.subject_id)?.name||"مادة"}</small><small>{e.duration_minutes} دقيقة</small><span className={e.is_published===false?"history-pending":"history-done"}>{e.is_published===false?"مسودة":"منشور"}</span></div>)}{subjects.map(s=><span className="admin-subject-chip" key={s.id}>{s.name}</span>)}</div><div className="admin-form admin-roster"><h2>سجل المستخدمين</h2><div className="admin-list-row admin-list-head"><b>الاسم</b><b>الدور</b><b>الصف</b><b>الشعبة</b></div>{adminUsers.map(u=><div className="admin-list-row admin-user-row" key={u.id}><b>{u.display_name||"بدون اسم"}</b><small>{u.email||"—"}</small><span>{u.role==="admin"?"مدير":u.role==="teacher"?"معلم":"طالب"}</span><small>{u.grade||"—"}</small><small>{u.track||u.language_track||"—"}</small></div>)}</div><div className="admin-grid"><div className="admin-form"><h2>إنشاء اختبار جديد</h2><label>اسم الاختبار<input value={newExamTitle} onChange={e=>setNewExamTitle(e.target.value)} placeholder="مثال: مراجعة الوحدة الأولى"/></label><label>المادة<select value={newExamSubject} onChange={e=>setNewExamSubject(e.target.value)}><option value="">اختار المادة</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>الصف الدراسي<input value={newExamGrade} onChange={e=>setNewExamGrade(e.target.value)} placeholder="الصف الأول الثانوي"/></label><label>مدة الاختبار بالدقائق<input type="number" min="1" max="600" value={newExamDuration} onChange={e=>setNewExamDuration(e.target.value)}/></label><label>وصف الاختبار<textarea value={newExamDescription} onChange={e=>setNewExamDescription(e.target.value)}/></label><button className="btn btn-primary btn-block" disabled={busy} onClick={()=>void createExam()}>إنشاء ونشر الاختبار</button></div><div className="admin-form"><h2>إضافة سؤال</h2><label>الاختبار<select value={questionExam} onChange={e=>setQuestionExam(e.target.value)}><option value="">اختار الاختبار</option>{exams.filter(e=>!e.id.startsWith("demo-")).map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label><label>نص السؤال<textarea value={questionBody} onChange={e=>setQuestionBody(e.target.value)}/></label>{questionOptions.map((v,i)=><label key={i}>الاختيار {["أ","ب","ج","د"][i]}<input value={v} onChange={e=>setQuestionOptions(old=>old.map((x,j)=>j===i?e.target.value:x))}/></label>)}<label>الإجابة الصحيحة<select value={correctOption} onChange={e=>setCorrectOption(e.target.value)}>{["a","b","c","d"].map((x,i)=><option key={x} value={x}>{["أ","ب","ج","د"][i]}</option>)}</select></label><label>شرح الإجابة<textarea value={questionExplanation} onChange={e=>setQuestionExplanation(e.target.value)}/></label><button className="btn btn-primary btn-block" disabled={busy} onClick={()=>void createQuestion()}>حفظ السؤال</button></div></div><div className="admin-form admin-roster"><h2>أيقونات المواد</h2><p className="admin-roster-note">ارفع صورة المادة من هنا. الصورة تُحفظ على التخزين الدائم وتظهر للطلاب تلقائيًا. الصيغ المدعومة PNG وJPG وWebP، بحد أقصى 2 ميجابايت.</p><div className="admin-icon-upload"><label>اختار المادة<select value={iconSubjectSlug} onChange={e=>setIconSubjectSlug(e.target.value)}><option value="">اختار المادة</option>{subjects.map(subject=><option key={subject.id} value={subject.slug}>{subject.name}</option>)}</select></label><label>ارفع الأيقونة<input type="file" accept="image/png,image/jpeg,image/webp" disabled={!iconSubjectSlug||iconUploadBusy} onChange={e=>{void uploadSubjectIcon(e.target.files?.[0]||null,iconSubjectSlug);e.currentTarget.value="";}}/></label><span>{iconUploadBusy?"جارٍ رفع الصورة...":"بعد الرفع هتثبت على المادة وتظهر في المنصة."}</span></div><div className="admin-icon-grid">{subjects.map(subject=><div key={subject.id}><SubjectIcon subject={subject}/><b>{subject.name}</b><small>{subject.icon_url?"تم تخصيص صورة":"صورة افتراضية / فارغة"}</small></div>)}</div></div><div className="admin-form admin-roster"><h2>استيراد امتحان من ملف Word</h2><p className="admin-roster-note">ارفع ملف DOCX منسقًا: 1- نص السؤال، ثم أ) اختيار، ب) اختيار، ج) اختيار، د) اختيار، ثم الإجابة: أ. يمكن إضافة شرح الإجابة: ... . Quarks يستخرج الأسئلة والاختيارات والإجابات، وبعدها راجعها وعدّل الإجابة الصحيحة قبل الحفظ.</p><div className="import-target-switch"><button type="button" className={importTargetMode==="new"?"active":""} onClick={()=>setImportTargetMode("new")}>إنشاء اختبار جديد من الملف</button><button type="button" className={importTargetMode==="existing"?"active":""} onClick={()=>setImportTargetMode("existing")}>إضافة لاختبار موجود</button></div>{importTargetMode==="new"?<div className="import-new-exam-fields"><label>اسم الاختبار<input type="text" value={importExamTitle} onChange={e=>setImportExamTitle(e.target.value)} placeholder="اسم الاختبار"/></label><label>الصف الدراسي<select value={importExamGrade} onChange={e=>setImportExamGrade(e.target.value)}><option value="">اختار الصف</option>{gradeGroups.flatMap(g=>g.grades).map(grade=><option key={grade} value={grade}>{grade}</option>)}</select></label><label>المادة<select value={importExamSubject} onChange={e=>setImportExamSubject(e.target.value)}><option value="">اختار المادة</option>{subjects.map(subject=><option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label><label>مدة الاختبار بالدقائق<input type="number" min="5" max="180" value={importExamDuration} onChange={e=>setImportExamDuration(e.target.value)}/></label></div>:<label>الاختبار الذي ستضاف إليه الأسئلة<select value={questionExam} onChange={e=>setQuestionExam(e.target.value)}><option value="">اختار الاختبار</option>{exams.filter(e=>!e.id.startsWith("demo-")).map(e=><option key={e.id} value={e.id}>{e.title}{e.is_published===false?" (مسودة)":""}</option>)}</select></label>}<label className="word-upload-label">ملف Word (.docx)<input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={importBusy} onChange={e=>{void parseWordExam(e.target.files?.[0]||null);e.currentTarget.value="";}}/></label>{importBusy&&<p>جارٍ قراءة ملف Word...</p>}{importFileName&&<p className="import-file-name">الملف: {importFileName} — {importedQuestions.length} سؤالًا {importSavedCount>0&&`(تم حفظ ${importSavedCount})`}</p> }{importedQuestions.map((question,index)=><div className="import-question-row" key={index}><b>السؤال {index+1}</b><textarea value={question.body} onChange={e=>setImportedQuestions(old=>old.map((q,i)=>i===index?{...q,body:e.target.value}:q))}/><div className="import-options">{question.options.map((option,optionIndex)=><label key={optionIndex}>{["أ","ب","ج","د"][optionIndex]}<input value={option} onChange={e=>setImportedQuestions(old=>old.map((q,i)=>i===index?{...q,options:q.options.map((v,j)=>j===optionIndex?e.target.value:v)}:q))}/></label>)}</div><label>الإجابة الصحيحة<select value={question.correct} onChange={e=>setImportedQuestions(old=>old.map((q,i)=>i===index?{...q,correct:e.target.value}:q))}><option value="">حدد الإجابة</option>{["a","b","c","d"].map((letter,i)=><option key={letter} value={letter}>{["أ","ب","ج","د"][i]}</option>)}</select></label><label>شرح الإجابة<textarea value={question.explanation} onChange={e=>setImportedQuestions(old=>old.map((q,i)=>i===index?{...q,explanation:e.target.value}:q))}/></label></div>)}{importedQuestions.length>0&&<div className="import-actions"><button className="btn btn-primary" disabled={busy||importedQuestions.some(q=>!q.correct||q.options.some(o=>!o.trim()))||(importTargetMode==="new"&&(!importExamTitle.trim()||!importExamGrade||!importExamSubject||Number(importExamDuration)<5||Number(importExamDuration)>180))||(importTargetMode==="existing"&&!questionExam)} onClick={()=>void saveImportedQuestions()}>{busy?"جارٍ الحفظ...":importTargetMode==="new"?"إنشاء الاختبار وحفظ الأسئلة":`حفظ الأسئلة في الاختبار (${importSavedCount}/${importedQuestions.length})`}</button><button className="btn btn-ghost" onClick={()=>{setImportedQuestions([]);setImportFileName("");setImportSavedCount(0);setImportDraftExamId("");setImportTargetMode("new");setImportExamTitle("");setImportExamGrade("");setImportExamSubject("");}}>إلغاء الاستيراد</button></div>}</div></section>}
    </main>}
    <footer className="footer"><div className="footer-main"><button className="brand footer-brand" onClick={()=>nav("home")}><span className="brand-mark"><img src="/quarks-icon.svg" alt="" /></span><span>QUARKS</span></button><p>مساحتك الآمنة للتعلم والتجربة والتفوق.<br/>كل سؤال هو بداية لإنجاز جديد.</p><div className="footer-links"><button onClick={()=>nav("home")}>الرئيسية</button><button onClick={()=>nav("exams")}>الاختبارات</button><button onClick={()=>nav("dashboard")}>لوحة الطالب</button></div></div><div className="footer-bottom"><span>© 2026 Quarks. جميع الحقوق محفوظة.</span><span>صُمم بشغف للتعلم <span className="heart">♥</span></span></div></footer>
    {authOpen&&<div className="modal-backdrop auth-page-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAuthOpen(false);}}><div className="auth-modal auth-modal-page"><button className="modal-close" onClick={()=>setAuthOpen(false)}><X/></button><div className="auth-mark"><img src="/quarks-icon.svg" alt="Quarks" /></div><span className="eyebrow">{accountType==="admin"?"منطقة إدارة المنصة":accountType==="teacher"?(authMode==="signup"?"التسجيل كمعلم":"مساحة المعلم"):(authMode==="signup"?"التسجيل كطالب":"مساحة الطالب")}</span><h2>{authMode==="signin"?(accountType==="admin"?"تسجيل دخول مدير المنصة":accountType==="teacher"?"تسجيل دخول المعلم":"تسجيل دخول الطالب"):authStep===1?(accountType==="teacher"?"التسجيل كمعلم":"التسجيل كطالب"):"بيانات حسابك"}</h2><p>{authMode==="signin"?(accountType==="admin"?"استخدم حسابك الإداري المعتمد لفتح لوحة الإدارة.":accountType==="teacher"?"سجّل دخولك أو أنشئ حساب معلم لإرسال طلب الاعتماد.":"سجّل دخولك أو أنشئ حساب طالب لمتابعة اختباراتك."):authStep===1?"هنحدد الصف والمسار المناسبين لحسابك.":"اكتب بياناتك لإنشاء حسابك على Quarks."}</p>{accountType==="admin"?<div className="auth-role-label">دخول مخصص لمدير المنصة</div>:<div className="auth-tabs"><button className={authMode==="signin"?"tab-on":""} onClick={()=>setAuthMode("signin")}>تسجيل الدخول</button><button className={authMode==="signup"?"tab-on":""} onClick={()=>{setAuthMode("signup");setAuthStep(1);}}>حساب جديد</button></div>}
      {authMode==="signin"&&<><label>البريد الإلكتروني<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>كلمة المرور<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></label><button className="btn btn-primary btn-block auth-submit" disabled={busy||!email||password.length<6} onClick={()=>void authenticate()}>{busy?"لحظة واحدة...":"دخول"} <ArrowLeft size={17}/></button><small className="auth-note">بياناتك محمية، ولا نشاركها مع أي طرف.</small></>}
      {authMode==="signup"&&authStep===1&&<><div className="wizard-progress"><span className="wizard-on"/><span/><span/></div><label>اسمك بالكامل<input value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="اكتب اسمك هنا"/></label>{accountType==="student"?<label>المرحلة الدراسية<select value={selectedStage} onChange={e=>{setSelectedStage(e.target.value);setSelectedGrade("");setSelectedTrack("");setSelectedLanguageTrack("");}}><option value="">اختار ابتدائي أو إعدادي أو ثانوي</option>{gradeGroups.map(group=><option key={group.title} value={group.title}>{group.title}</option>)}</select></label>:<div className="teacher-note">بعد إنشاء الحساب، طلب اعتماد المعلم هيتبعت للإدارة للمراجعة.</div>}<button className="btn btn-primary btn-block auth-submit" disabled={!displayName.trim()||(accountType==="student"&&!selectedStage)} onClick={()=>setAuthStep(2)}>التالي <ArrowLeft size={17}/></button></>}
      {authMode==="signup"&&authStep===2&&<><div className="wizard-progress"><span className="wizard-on"/><span className="wizard-on"/><span/></div>{accountType==="student"?<><label>أنت في سنة كام؟<select value={selectedGrade} onChange={e=>{setSelectedGrade(e.target.value);setSelectedTrack("");setSelectedLanguageTrack("");}}><option value="">اختار صفك الدراسي</option>{(gradeGroups.find(group=>group.title===selectedStage)?.grades||[]).map(grade=><option key={grade}>{grade}</option>)}</select></label>{selectedGrade&&!selectedGrade.includes("الثانوي")&&<label>نوع التعليم<select value={selectedLanguageTrack} onChange={e=>setSelectedLanguageTrack(e.target.value)}><option value="">عربي ولا لغات؟</option><option value="عربي">عربي</option><option value="لغات">لغات</option></select></label>}{(selectedGrade==="الصف الثاني الثانوي"||selectedGrade==="الصف الثالث الثانوي")&&<label>الشعبة<select value={selectedTrack} onChange={e=>setSelectedTrack(e.target.value)}><option value="">اختار الشعبة</option>{(selectedGrade==="الصف الثاني الثانوي"?["علمي","أدبي"]:["علمي علوم","علمي رياضة","أدبي"]).map(track=><option key={track}>{track}</option>)}</select></label>}</>:<div className="teacher-note">بيانات المعلم الأساسية جاهزة. أكمل البريد الإلكتروني وكلمة المرور في الخطوة التالية.</div>}<div className="wizard-actions"><button className="btn btn-ghost" onClick={()=>setAuthStep(1)}>رجوع</button><button className="btn btn-primary auth-submit" disabled={accountType==="student"&&(!selectedGrade||(!selectedGrade.includes("الثانوي")&&!selectedLanguageTrack)||((selectedGrade==="الصف الثاني الثانوي"||selectedGrade==="الصف الثالث الثانوي")&&!selectedTrack))} onClick={()=>setAuthStep(3)}>التالي <ArrowLeft size={17}/></button></div></>}
      {authMode==="signup"&&authStep===3&&<><div className="wizard-progress"><span className="wizard-on"/><span className="wizard-on"/><span className="wizard-on"/></div><label>البريد الإلكتروني<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>كلمة المرور<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="6 أحرف على الأقل"/></label><div className="wizard-actions"><button className="btn btn-ghost" onClick={()=>setAuthStep(2)}>رجوع</button><button className="btn btn-primary auth-submit" disabled={busy||!email||password.length<6} onClick={()=>void authenticate()}>{busy?"لحظة واحدة...":"إنشاء الحساب"} <ArrowLeft size={17}/></button></div><small className="auth-note">بعد إنشاء الحساب هيوصلك بريد تأكيد التسجيل، وبعدها تقدر تسجّل دخولك.</small></>}
    </div></div>}
    
  </div>;
}