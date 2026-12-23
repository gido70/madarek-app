/* Madarek core: i18n, data layer, helpers, PWA. Data is stored in this browser (prototype).
   Replace the DB functions (load/save) with Supabase calls in phase 2. */
'use strict';
/* App version: bump on every release and add an entry to CHANGELOG.md */
const APP_VERSION='1.11.1';
const KEY='madarek_db_v2';

/* ================= i18n ================= */
const I18N={
ar:{
 brand:'مدارك',tagline:'منصة الدروس عن بعد',lang:'English',home:'الرئيسية',logout:'خروج',install:'تثبيت التطبيق',installHint:'ثبّت مدارك على جهازك ليفتح كتطبيق',later:'لاحقاً',
 demoMode:'نسخة تجريبية: البيانات محفوظة في هذا المتصفح فقط',
 login:'تسجيل الدخول',username:'اسم المستخدم',password:'كلمة المرور',code:'الكود',pin:'الرمز السري',enter:'دخول',badLogin:'بيانات الدخول غير صحيحة',
 demoCreds:'بيانات التجربة',
 adminPortal:'لوحة الإدارة',teacherPortal:'بوابة المعلم',studentPortal:'بوابة الطالب وولي الأمر',
 manager:'المدير',assistant:'المساعد (متابعة)',teacher:'المعلم',student:'الطالب',viewerNote:'صلاحية المتابعة: يمكنك الاطلاع على كل شيء دون تعديل.',
 dash:'لوحة التحكم',week:'الجدول الأسبوعي',sessions:'الحصص والحضور',teachers:'المعلمون',students:'الطلاب',reports:'التقارير',settings:'الإعدادات',
 activeTeachers:'معلم نشط',activeStudents:'طالب نشط',doneMonth:'حصة منفّذة هذا الشهر',hoursMonth:'ساعات هذا الشهر',attRate:'نسبة الحضور',
 todaySessions:'حصص اليوم',noToday:'لا توجد حصص اليوم.',newSession:'+ حصة جديدة',alerts:'تنبيهات',noAlerts:'لا توجد تنبيهات.',
 aNoPermit:'بلا رقم تصريح مدرس خاص مسجّل',aPermitExpired:'انتهى تصريحه في',aPermitSoon:'ينتهي تصريحه في',aLowBal:'رصيده المتبقي',aOverdue:'حصة انتهى وقتها ولم يُسجَّل حضورها',aNoConsent:'بلا موافقة ولي أمر موثّقة',recordNow:'سجّلها الآن',
 codeH:'الكود',date:'التاريخ',time:'الوقت',dur:'المدة',min:'د',hr:'س',subject:'المادة',topic:'الموضوع',status:'الحالة',tIn:'حضور المعلم',sIn:'حضور الطالب',actions:'إجراءات',
 markDone:'تمت',markSA:'غاب الطالب',markTA:'غاب المعلم',attendance:'الحضور',edit:'تعديل',del:'حذف',save:'حفظ',cancel:'إلغاء',close:'إغلاق',print:'طباعة',link:'الرابط',join:'دخول الحصة',
 scheduled:'مجدولة',done:'تمت',student_absent:'غاب الطالب',teacher_absent:'غاب المعلم',cancelled:'ملغاة',pendingRec:'بانتظار التسجيل',
 from:'من',to:'إلى',all:'الكل',clear:'مسح التصفية',exportCsv:'تصدير Excel',count:'حصة',counted:'الساعات المحتسبة',none:'لا توجد بيانات.',
 teacherL:'المعلم',studentL:'الطالب',repeat:'تكرار أسبوعي (عدد الأسابيع)',notes:'ملاحظات',linkL:'رابط الحصة (Zoom / Teams / Meet)',startTime:'وقت البداية',durMin:'المدة (دقيقة)',
 conflict:'تعارض في المواعيد مع',saveAnyway:'اضغط «حفظ» مرة أخرى للحفظ رغم التعارض.',needTS:'أضف معلماً وطالباً واحداً على الأقل أولاً.',reqDT:'التاريخ والوقت مطلوبان',
 recAtt:'تسجيل حضور الحصة',actualMin:'المدة الفعلية (دقيقة)',tAttended:'حضر المعلم',sAttended:'حضر الطالب',taught:'ما تم شرحه',noteParent:'ملاحظات لولي الأمر',
 prevWeek:'الأسبوع السابق',thisWeek:'هذا الأسبوع',nextWeek:'الأسبوع التالي',allTeachers:'كل المعلمين',clickSlot:'اضغط على أي حصة لعرضها أو تسجيل حضورها',
 newTeacher:'+ معلم جديد',newStudent:'+ طالب جديد',name:'الاسم',phone:'الهاتف',email:'البريد',subjects:'المواد',curricula:'المناهج والبوردات',rate:'أجر الساعة (درهم)',permitNo:'رقم تصريح المدرس الخاص',permitExp:'انتهاء التصريح',active:'نشط',stopped:'موقوف',notRegistered:'غير مسجّل',
 doneCount:'منفّذة',hours:'الساعات',statement:'كشف',grade:'الصف',curriculum:'المنهج',school:'المدرسة',guardian:'ولي الأمر',guardianPhone:'هاتف ولي الأمر',bought:'الساعات المشتراة',used:'المستهلك',left:'المتبقي',topUp:'+ ساعات',parentReport:'تقرير ولي الأمر',
 consent:'موافقة ولي الأمر موثّقة (الاسم والتاريخ)',consentDate:'تاريخ الموافقة',dob:'تاريخ الميلاد',goodConduct:'شهادة حسن السيرة (تاريخ الإصدار)',
 hasSessions:'لديه حصص مسجلة. أوقفه بإلغاء «نشط» بدل الحذف حتى لا تضيع السجلات.',confirmDel:'تأكيد الحذف؟',hoursToAdd:'عدد الساعات المضافة',
 month:'الشهر',recorded:'حصة مسجلة',teachHours:'ساعات تدريس',payouts:'مستحقات المعلمين (درهم)',tAbs:'غياب معلمين',sAbs:'غياب طلاب',due:'المستحق',attended:'حضر',absent:'غاب',balNow:'الرصيد الآن',
 payNote:'المستحق = الساعات الفعلية للحصص المنفّذة × أجر الساعة.',
 backup:'النسخ الاحتياطي',backupWarn:'البيانات محفوظة في هذا المتصفح فقط. خذ نسخة احتياطية أسبوعياً على الأقل.',download:'تنزيل نسخة احتياطية',restore:'استرجاع نسخة',lastSave:'آخر حفظ',
 policy:'السياسات',chargeAbsent:'خصم الحصة من رصيد الطالب عند الغياب دون اعتذار',payOnSA:'دفع أجر المعلم عند غياب الطالب',accounts:'حسابات الإدارة',demoData:'بيانات تجريبية',loadDemo:'تحميل بيانات تجريبية',wipe:'حذف كل البيانات',wipeQ:'سيتم حذف كل البيانات نهائياً. هل أخذت نسخة احتياطية؟',invalidFile:'الملف غير صالح',replaceQ:'استبدال البيانات الحالية بالنسخة المختارة؟',
 myToday:'حصصي اليوم',myUpcoming:'الحصص القادمة',myHistory:'سجل الحصص',myStudents:'طلابي',myMonth:'هذا الشهر',myEarn:'مستحقاتي هذا الشهر (درهم)',myPermit:'تصريح المدرس الخاص',validUntil:'ساري حتى',
 welcome:'مرحباً',balance:'رصيد الساعات',upcoming:'الحصص القادمة',history:'الحصص السابقة',teacherNotes:'ملاحظات المعلم',noUpcoming:'لا توجد حصص قادمة.',lowBalWarn:'رصيدك منخفض. تواصل مع الإدارة لتجديد الباقة.',
 privacy:'الخصوصية',terms:'الشروط',compliance:'الامتثال',legal:'الخصوصية والشروط والامتثال',
 safeguard:'لا تتم أي حصة إلا عبر رابط المنصة الرسمي. للإبلاغ عن أي سلوك غير لائق تواصل مع الإدارة فوراً.',
 pinChange:'الرمز السري',saved:'تم الحفظ',readOnly:'صلاحية الاطلاع فقط',
 findTeacher:'ابحث عن معلم',findSub:'اختر المنهج والمادة، وشاهد المعلمين المتخصصين وتقييماتهم، ثم اطلب حصة تجريبية.',anyCurr:'كل المناهج',anySubj:'كل المواد',searchPh:'ابحث بالاسم أو المادة…',
 bookTrial:'اطلب حصة تجريبية',trialFree:'حصة تجريبية 20 دقيقة',trialTitle:'طلب حصة تجريبية',yourName:'اسم ولي الأمر',studentName:'اسم الطالب',prefTime:'الوقت المناسب',sendReq:'إرسال الطلب',viaWA:'تواصل عبر واتساب',reqSent:'تم استلام طلبك، وستتواصل معك الإدارة لتأكيد الموعد.',
 yearsExp:'سنوات الخبرة',languages:'لغات التدريس',bio:'نبذة',video:'رابط فيديو تعريفي',reviews:'تقييم',noRating:'جديد',lessonsDone:'حصة منفّذة',matchGuarantee:'إن لم يناسبك المعلم بعد الحصة التجريبية نغيّره مجاناً.',
 nextSession:'حصتك القادمة',joinNow:'ادخل الحصة الآن',startsIn:'تبدأ بعد',opensAt:'يُفتح زر الدخول قبل الحصة بـ10 دقائق',days:'يوم',hours:'ساعة',minutes:'دقيقة',live:'الحصة جارية الآن',
 rateLesson:'قيّم الحصة',rateQ:'كيف كانت حصة',thanksRate:'شكراً لتقييمك',comment:'تعليق (اختياري)',yourRating:'تقييمك',
 homework:'الواجب / الخطوة التالية',lastSummary:'ملخص آخر حصة',
 resched:'طلب تأجيل',reschedQ:'سبب التأجيل والوقت البديل المقترح',reschedSent:'تم إرسال طلب التأجيل للإدارة.',cancelPolicy:'التأجيل مجاني إذا طُلب قبل 12 ساعة من الحصة.',
 requests:'الطلبات',leads:'طلبات الحصص التجريبية',reschedReqs:'طلبات التأجيل',handled:'تمت المعالجة',markHandled:'تمت',newReq:'جديد',noReqs:'لا توجد طلبات.',
 waNumber:'رقم واتساب الإدارة (بالصيغة الدولية بدون +)',contact:'التواصل',avgRating:'متوسط التقييم',demoLocal:'في النسخة التجريبية يُحفظ الطلب على هذا الجهاز فقط؛ استخدم زر واتساب للتواصل الفعلي.'
},
en:{
 brand:'Madarek',tagline:'Online tutoring platform',lang:'العربية',home:'Home',logout:'Log out',install:'Install app',installHint:'Install Madarek to open it like an app',later:'Later',
 demoMode:'Demo version: data is stored in this browser only',
 login:'Sign in',username:'Username',password:'Password',code:'Code',pin:'PIN',enter:'Sign in',badLogin:'Incorrect sign-in details',
 demoCreds:'Demo credentials',
 adminPortal:'Admin console',teacherPortal:'Teacher portal',studentPortal:'Student & parent portal',
 manager:'Manager',assistant:'Assistant (view only)',teacher:'Teacher',student:'Student',viewerNote:'View-only access: you can see everything but cannot edit.',
 dash:'Dashboard',week:'Weekly schedule',sessions:'Sessions & attendance',teachers:'Teachers',students:'Students',reports:'Reports',settings:'Settings',
 activeTeachers:'Active teachers',activeStudents:'Active students',doneMonth:'Sessions delivered this month',hoursMonth:'Hours this month',attRate:'Attendance rate',
 todaySessions:'Today\'s sessions',noToday:'No sessions today.',newSession:'+ New session',alerts:'Alerts',noAlerts:'No alerts.',
 aNoPermit:'has no private-tutor permit number on file',aPermitExpired:'permit expired on',aPermitSoon:'permit expires on',aLowBal:'remaining balance',aOverdue:'session(s) ended without attendance recorded',aNoConsent:'has no documented parental consent',recordNow:'Record now',
 codeH:'Code',date:'Date',time:'Time',dur:'Duration',min:'min',hr:'h',subject:'Subject',topic:'Topic',status:'Status',tIn:'Teacher present',sIn:'Student present',actions:'Actions',
 markDone:'Done',markSA:'Student absent',markTA:'Teacher absent',attendance:'Attendance',edit:'Edit',del:'Delete',save:'Save',cancel:'Cancel',close:'Close',print:'Print',link:'Link',join:'Join session',
 scheduled:'Scheduled',done:'Done',student_absent:'Student absent',teacher_absent:'Teacher absent',cancelled:'Cancelled',pendingRec:'Awaiting record',
 from:'From',to:'To',all:'All',clear:'Clear filters',exportCsv:'Export to Excel',count:'sessions',counted:'Billable hours',none:'No data.',
 teacherL:'Teacher',studentL:'Student',repeat:'Repeat weekly (number of weeks)',notes:'Notes',linkL:'Session link (Zoom / Teams / Meet)',startTime:'Start time',durMin:'Duration (minutes)',
 conflict:'Schedule conflict with',saveAnyway:'Press “Save” again to save anyway.',needTS:'Add at least one teacher and one student first.',reqDT:'Date and time are required',
 recAtt:'Record attendance for',actualMin:'Actual duration (minutes)',tAttended:'Teacher attended',sAttended:'Student attended',taught:'What was covered',noteParent:'Notes for parent',
 prevWeek:'Previous week',thisWeek:'This week',nextWeek:'Next week',allTeachers:'All teachers',clickSlot:'Click any session to view it or record attendance',
 newTeacher:'+ New teacher',newStudent:'+ New student',name:'Name',phone:'Phone',email:'Email',subjects:'Subjects',curricula:'Curricula & boards',rate:'Hourly rate (AED)',permitNo:'Private tutor permit no.',permitExp:'Permit expiry',active:'Active',stopped:'Inactive',notRegistered:'Not on file',
 doneCount:'Delivered',hours:'Hours',statement:'Statement',grade:'Grade',curriculum:'Curriculum',school:'School',guardian:'Parent / guardian',guardianPhone:'Guardian phone',bought:'Hours purchased',used:'Used',left:'Remaining',topUp:'+ Hours',parentReport:'Parent report',
 consent:'Parental consent on file (name & date)',consentDate:'Consent date',dob:'Date of birth',goodConduct:'Good-conduct certificate (issue date)',
 hasSessions:'has recorded sessions. Mark as inactive instead of deleting to keep the records.',confirmDel:'Confirm delete?',hoursToAdd:'Hours to add',
 month:'Month',recorded:'Sessions recorded',teachHours:'Teaching hours',payouts:'Teacher payouts (AED)',tAbs:'Teacher absences',sAbs:'Student absences',due:'Due',attended:'Attended',absent:'Absent',balNow:'Balance now',
 payNote:'Due = actual hours of delivered sessions × hourly rate.',
 backup:'Backup',backupWarn:'Data is stored in this browser only. Download a backup at least weekly.',download:'Download backup',restore:'Restore backup',lastSave:'Last saved',
 policy:'Policies',chargeAbsent:'Deduct the session from the student balance on unexcused absence',payOnSA:'Pay the teacher when the student is absent',accounts:'Admin accounts',demoData:'Demo data',loadDemo:'Load demo data',wipe:'Delete all data',wipeQ:'All data will be permanently deleted. Have you downloaded a backup?',invalidFile:'Invalid file',replaceQ:'Replace current data with the selected backup?',
 myToday:'My sessions today',myUpcoming:'Upcoming sessions',myHistory:'Session history',myStudents:'My students',myMonth:'This month',myEarn:'My earnings this month (AED)',myPermit:'Private tutor permit',validUntil:'valid until',
 welcome:'Welcome',balance:'Hours balance',upcoming:'Upcoming sessions',history:'Past sessions',teacherNotes:'Teacher notes',noUpcoming:'No upcoming sessions.',lowBalWarn:'Your balance is low. Contact the admin to renew your package.',
 privacy:'Privacy',terms:'Terms',compliance:'Compliance',legal:'Privacy, terms & compliance',
 safeguard:'Sessions take place only through the official platform link. Report any inappropriate behaviour to the admin immediately.',
 pinChange:'PIN',saved:'Saved',readOnly:'View-only access',
 findTeacher:'Find a tutor',findSub:'Pick your curriculum and subject, see specialised tutors and their ratings, then request a trial lesson.',anyCurr:'All curricula',anySubj:'All subjects',searchPh:'Search by name or subject…',
 bookTrial:'Request a trial lesson',trialFree:'20-minute trial lesson',trialTitle:'Trial lesson request',yourName:'Parent name',studentName:'Student name',prefTime:'Preferred time',sendReq:'Send request',viaWA:'Contact on WhatsApp',reqSent:'Request received. The admin team will contact you to confirm the time.',
 yearsExp:'Years of experience',languages:'Teaching languages',bio:'About',video:'Intro video link',reviews:'ratings',noRating:'New',lessonsDone:'lessons taught',matchGuarantee:'Not the right fit after the trial? We switch tutors for free.',
 nextSession:'Your next session',joinNow:'Join the session now',startsIn:'Starts in',opensAt:'The join button opens 10 minutes before the session',days:'d',hours:'h',minutes:'min',live:'Session is live now',
 rateLesson:'Rate this lesson',rateQ:'How was the lesson',thanksRate:'Thanks for your rating',comment:'Comment (optional)',yourRating:'Your rating',
 homework:'Homework / next step',lastSummary:'Last lesson summary',
 resched:'Reschedule',reschedQ:'Reason and suggested new time',reschedSent:'Your reschedule request was sent to the admin.',cancelPolicy:'Rescheduling is free if requested at least 12 hours before the lesson.',
 requests:'Requests',leads:'Trial lesson requests',reschedReqs:'Reschedule requests',handled:'Handled',markHandled:'Done',newReq:'New',noReqs:'No requests.',
 waNumber:'Admin WhatsApp number (international format, no +)',contact:'Contact',avgRating:'Average rating',demoLocal:'In the demo the request is saved on this device only; use the WhatsApp button for real contact.'
}};

/* ---- payments (v1.6.0) ---- */
Object.assign(I18N.ar,{payments:'المدفوعات',buyHours:'اشترك أو اشترِ ساعات',packages:'الباقات',pkgName:'اسم الباقة',price:'السعر (درهم)',validWeeks:'الصلاحية (أسابيع)',subscription:'اشتراك شهري',hourPack:'باقة ساعات',
 payCard:'ادفع بالبطاقة / Apple Pay / Google Pay',payBank:'تحويل بنكي',bankDetails:'بيانات الحساب البنكي',bankName:'البنك',accHolder:'اسم صاحب الحساب',iban:'IBAN',payLink:'رابط الدفع (Ziina / Stripe / Telr)',
 transferRef:'رقم العملية أو المرجع',sendReceiptWA:'أرسل صورة الإيصال على واتساب',payPending:'تم تسجيل طلب الدفع. يُضاف الرصيد بعد تأكيد الإدارة.',pending:'بانتظار التأكيد',confirmed:'مؤكد',rejected:'مرفوض',
 confirm:'تأكيد',reject:'رفض',method:'الطريقة',amount:'المبلغ',ref:'المرجع',card:'بطاقة',bank:'تحويل',cash:'نقدي',recordPayment:'تسجيل دفعة',pendingPays:'مدفوعات بانتظار التأكيد',payLog:'سجل المدفوعات',
 weeklyStatement:'الكشف الأسبوعي للمعلمين',weekOf:'أسبوع يبدأ',markPaid:'تم التحويل',paidOn:'حُوّل في',unpaid:'غير محوّل',totalDue:'إجمالي المستحق',totalIn:'إجمالي المحصّل',
 saTeacherPct:'نسبة أجر المعلم عند غياب الطالب أو إلغائه المتأخر (%)',payPolicy:'الدفع مقدّماً. لا تُجدول حصة بلا رصيد. التأجيل مجاني قبل 12 ساعة، وبعدها تُخصم الحصة.',noPayLink:'لم تضف الإدارة رابط الدفع بعد. استخدم التحويل البنكي.',
 myWeek:'مستحقاتي هذا الأسبوع',perHour:'للساعة',hoursWord:'ساعات',weeksWord:'أسابيع',noBalanceBlock:'رصيد الطالب لا يكفي لهذه الحصة. سجّل دفعة أولاً.',payNoteW:'تُحوّل المستحقات كل أحد عن الأسبوع السابق، بعد مهلة 48 ساعة للاعتراضات.',choosePkg:'اختر الباقة',rooms:'غرف Zoom',roomT:'الغرفة',autoRoom:'تلقائي (أول غرفة فارغة)',roomName:'اسم الغرفة',roomLink:'رابط Zoom الثابت للغرفة',addRoom:'+ غرفة',noRoomFree:'لا توجد غرفة فارغة في هذا الوقت. أضف غرفة أو غيّر الوقت.',peakWeek:'ذروة الحصص المتزامنة هذا الأسبوع',ofRooms:'من',roomsNote:'كل غرفة = حساب Zoom مرخّص واحد يستضيف حصة واحدة في الوقت نفسه. عدد الغرف = أقصى حصص متزامنة.',control:'غرفة التحكم — الآن وخلال ساعة',live:'جارية',soon:'تبدأ قريباً',late:'المعلم لم يسجّل دخوله',tIn:'دخل المعلم',sIn:'دخل الطالب',nothingNow:'لا حصص جارية أو قريبة.',stagesT:'المراحل التي يدرّسها',anyGrade:'كل الصفوف',gradeT:'الصف',sentTransfer:'حوّلت المبلغ — أرسل',single:'حصة مفردة',pack:'باقة',sub:'اشتراك شهري',course:'خطة مقرر كاملة',type:'النوع',installments:'عدد الدفعات',instOf:'دفعات ×',payFirst:'تدفع الآن الدفعة الأولى',bestValue:'الأوفر',
 coursePlan:'خطة المقرر',newPlan:'+ خطة مقرر',planSubject:'المادة / المقرر',planTotal:'عدد الحصص اللازمة',units:'الوحدات (وحدة في كل سطر، ويمكن كتابة عدد حصصها بعد |)',sessionsDone:'حصة منفّذة من',unitsDone:'وحدات منتهية',remainingS:'حصص متبقية لإنهاء المقرر',balanceCovers:'الرصيد يغطي',sessionsWord:'حصص',needMore:'يلزم شراء',toFinish:'لإنهاء المقرر',covered:'الرصيد يكفي لإنهاء المقرر ✓',noPlan:'لا توجد خطة مقرر بعد.'});
Object.assign(I18N.en,{payments:'Payments',buyHours:'Subscribe or buy hours',packages:'Packages',pkgName:'Package name',price:'Price (AED)',validWeeks:'Valid (weeks)',subscription:'Monthly subscription',hourPack:'Hours pack',
 payCard:'Pay by card / Apple Pay / Google Pay',payBank:'Bank transfer',bankDetails:'Bank details',bankName:'Bank',accHolder:'Account holder',iban:'IBAN',payLink:'Payment link (Ziina / Stripe / Telr)',
 transferRef:'Transaction or reference number',sendReceiptWA:'Send the receipt photo on WhatsApp',payPending:'Payment recorded. Hours are added once the admin confirms it.',pending:'Pending',confirmed:'Confirmed',rejected:'Rejected',
 confirm:'Confirm',reject:'Reject',method:'Method',amount:'Amount',ref:'Reference',card:'Card',bank:'Transfer',cash:'Cash',recordPayment:'Record payment',pendingPays:'Payments awaiting confirmation',payLog:'Payments log',
 weeklyStatement:'Weekly tutor statement',weekOf:'Week starting',markPaid:'Mark paid',paidOn:'Paid on',unpaid:'Not paid',totalDue:'Total due',totalIn:'Total collected',
 saTeacherPct:'Tutor pay on student absence or late cancellation (%)',payPolicy:'Payment in advance. No session is booked without balance. Rescheduling is free up to 12 hours before; after that the session is charged.',noPayLink:'The admin has not added a payment link yet. Please use bank transfer.',
 myWeek:'My earnings this week',perHour:'per hour',hoursWord:'hours',weeksWord:'weeks',noBalanceBlock:'The student balance does not cover this session. Record a payment first.',payNoteW:'Earnings are transferred every Sunday for the previous week, after a 48-hour window for corrections.',choosePkg:'Choose a package',rooms:'Zoom rooms',roomT:'Room',autoRoom:'Automatic (first free room)',roomName:'Room name',roomLink:'Fixed Zoom link of the room',addRoom:'+ Room',noRoomFree:'No free room at this time. Add a room or change the time.',peakWeek:'Peak concurrent sessions this week',ofRooms:'of',roomsNote:'Each room = one licensed Zoom account hosting one session at a time. Number of rooms = maximum concurrent sessions.',control:'Control room — now and next hour',live:'Live',soon:'Starting soon',late:'Tutor has not joined',tIn:'Tutor in',sIn:'Student in',nothingNow:'No live or upcoming sessions.',stagesT:'Grade levels taught',anyGrade:'All grades',gradeT:'Grade',sentTransfer:'I have transferred — send',single:'Single session',pack:'Pack',sub:'Monthly subscription',course:'Full course plan',type:'Type',installments:'Instalments',instOf:'payments ×',payFirst:'You pay the first instalment now',bestValue:'Best value',
 coursePlan:'Course plan',newPlan:'+ Course plan',planSubject:'Subject / course',planTotal:'Sessions needed',units:'Units (one per line; add | and its number of sessions)',sessionsDone:'sessions done of',unitsDone:'units completed',remainingS:'sessions left to finish the course',balanceCovers:'The balance covers',sessionsWord:'sessions',needMore:'Buy',toFinish:'more to finish the course',covered:'The balance covers the rest of the course ✓',noPlan:'No course plan yet.'});
let LANG=localStorage.getItem('madarek_lang')||((navigator.language||'').startsWith('ar')?'ar':'ar');
{const q=new URLSearchParams(location.search).get('lang');if(q==='ar'||q==='en'){LANG=q;localStorage.setItem('madarek_lang',q)}}
const t=k=>(I18N[LANG]&&I18N[LANG][k])??(I18N.ar[k]??k);
function applyLang(){
  document.documentElement.lang=LANG;document.documentElement.dir=LANG==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
  document.querySelectorAll('[data-ar]').forEach(e=>e.innerHTML=LANG==='ar'?e.dataset.ar:e.dataset.en);
  document.querySelectorAll('[data-i18n-ph]').forEach(e=>e.placeholder=t(e.dataset.i18nPh));
  document.querySelectorAll('[data-lang-block]').forEach(e=>e.classList.toggle('hide',e.dataset.langBlock!==LANG));
}
function toggleLang(){LANG=LANG==='ar'?'en':'ar';localStorage.setItem('madarek_lang',LANG);applyLang();if(typeof render==='function')render()}

/* ================= data ================= */
const DEFAULT_PKGS=()=>[{id:'K1',type:'single',name:'حصة مفردة',hours:1,price:180,weeks:2,inst:1},{id:'K2',type:'pack',name:'باقة 4 حصص',hours:4,price:640,weeks:4,inst:1},{id:'K3',type:'sub',name:'اشتراك 8 حصص / 4 أسابيع',hours:8,price:1120,weeks:4,inst:1},{id:'K4',type:'sub',name:'اشتراك 12 حصة / 4 أسابيع',hours:12,price:1560,weeks:4,inst:1},{id:'K5',type:'course',name:'خطة مقرر كاملة — 24 حصة',hours:24,price:2880,weeks:16,inst:3},{id:'K6',type:'pack',name:'باقة IELTS / SAT — 10 ساعات',hours:10,price:1700,weeks:6,inst:1}];
function blank(){return{teachers:[],students:[],sessions:[],leads:[],requests:[],payments:[],payouts:[],seq:{T:0,S:0,L:0},
  settings:{chargeAbsent:true,payOnSA:false,saTeacherPct:50,payLink:'',bank:{name:'',holder:'',iban:''},packages:DEFAULT_PKGS(),whatsapp:'',users:[{user:'admin',pass:'admin123',role:'manager',name:'المدير / Manager'},{user:'partner',pass:'view123',role:'assistant',name:'المساعد / Assistant'}]}}}
let db=load();
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(!d)return null;const b=blank();d.settings=Object.assign(b.settings,d.settings||{});return Object.assign(b,d)}catch(e){return null}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));localStorage.setItem(KEY+'_saved',new Date().toISOString())}
function nextId(p){db.seq[p]=(db.seq[p]||0)+1;return p+'-'+String(db.seq[p]).padStart(p==='L'?4:3,'0')}
const T=id=>db.teachers.find(x=>x.id===id),S=id=>db.students.find(x=>x.id===id);

/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayISO=()=>iso(new Date());
const DAYS={ar:['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
const dayName=s=>DAYS[LANG][new Date(s+'T00:00').getDay()];
const toMin=x=>{const[a,b]=(x||'0:0').split(':');return +a*60+ +b};
const fmtH=m=>(Math.round(m/6)/10).toLocaleString('en-US')+' '+t('hr');
const num=n=>Math.round(n).toLocaleString('en-US');
const gF=s=>s.gkey?(+db.settings.groupHourFactor||0.5):1; // group lesson costs a fraction of a private hour
const usedMin=s=>(s.status==='done'?(+s.actualMin||+s.duration):(s.status==='student_absent'&&db.settings.chargeAbsent?+s.duration:0))*gF(s);
const payMin=s=>s.gkey?groupPayMin(s):s.status==='done'?(+s.actualMin||+s.duration):(s.status==='student_absent'?+s.duration*(+(db.settings.saTeacherPct??0))/100:0);
const weekStart=d=>{const x=new Date(d+'T00:00');x.setDate(x.getDate()-x.getDay());return iso(x)}; // Sunday
const inWeek=(s,ws)=>{const e=new Date(ws+'T00:00');e.setDate(e.getDate()+7);return s.date>=ws&&s.date<iso(e)};
const teacherDue=(id,ws)=>{const x=T(id);const m=db.sessions.filter(s=>s.teacherId===id&&inWeek(s,ws)).reduce((a,s)=>a+payMin(s),0);return{m,amt:m/60*(+x.rate||0)}};
const endTime=s=>{const m=toMin(s.time)+ +s.duration;return pad(Math.floor(m/60)%24)+':'+pad(m%60)};
const stBadge=s=>`<span class="st st-${s}">${t(s)}</span>`;
const code=c=>`<span class="code">${esc(c)}</span>`;
const ltr=x=>`<span class="ltr">${esc(x)}</span>`;
function studentBalance(id){const st=S(id);const used=db.sessions.filter(x=>x.studentId===id).reduce((a,x)=>a+usedMin(x),0);const bought=(+st.hoursPurchased||0)*60;return{bought,used,left:bought-used}}
function teacherRating(id){const r=db.sessions.filter(s=>s.teacherId===id&&s.rating);return{avg:r.length?r.reduce((a,s)=>a+ +s.rating,0)/r.length:0,count:r.length}}
const stars=v=>'★'.repeat(Math.round(v))+'☆'.repeat(5-Math.round(v));
const startAt=s=>new Date(s.date+'T'+s.time),endAt=s=>new Date(startAt(s).getTime()+ +s.duration*60000);
const canJoin=s=>s.status==='scheduled'&&Date.now()>=startAt(s)-10*60000&&Date.now()<=endAt(s);
function nextOf(list){return list.filter(s=>s.status==='scheduled'&&endAt(s)>new Date()).sort((a,b)=>startAt(a)-startAt(b))[0]}
function countdown(s){let m=Math.max(0,Math.round((startAt(s)-Date.now())/60000));const d=Math.floor(m/1440),h=Math.floor(m%1440/60);m=m%60;return (d?d+' '+t('days')+' ':'')+(h?h+' '+t('hours')+' ':'')+m+' '+t('minutes')}
function isOverdue(s){return s.status==='scheduled'&&new Date(s.date+'T'+endTime(s))<new Date()}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
function csv(rows){return '\ufeff'+rows.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\n')}
function opts(list,sel){return list.map(x=>`<option value="${esc(x.id)}" ${x.id===sel?'selected':''}>${esc(x.id)} — ${esc(x.name)}</option>`).join('')}
const val=id=>{const e=document.getElementById(id);return e?(e.type==='checkbox'?e.checked:e.value.trim()):''};

/* ================= dialog ================= */
function ensureDlg(){if(!$('#dlg'))document.body.insertAdjacentHTML('beforeend','<dialog id="dlg"><div class="hd" id="dlgT"></div><div class="bd" id="dlgB"></div><div class="ft" id="dlgF"></div></dialog>')}
function openDlg(title,body,buttons){ensureDlg();$('#dlgT').textContent=title;$('#dlgB').innerHTML=body;$('#dlgF').innerHTML='';buttons.forEach(([tx,cls,fn])=>{const b=document.createElement('button');b.className='btn '+(cls||'');b.textContent=tx;b.onclick=fn;$('#dlgF').appendChild(b)});$('#dlg').showModal()}
const closeDlg=()=>$('#dlg').close();

/* ================= auth (demo only — not secure) ================= */
const AUTH_KEY='madarek_auth';
const getAuth=()=>{try{return JSON.parse(sessionStorage.getItem(AUTH_KEY))}catch(e){return null}};
const setAuth=a=>a?sessionStorage.setItem(AUTH_KEY,JSON.stringify(a)):sessionStorage.removeItem(AUTH_KEY);

/* ================= topbar ================= */
function topbar(extra){
  return `<header class="topbar"><div class="wrap">
  <div class="tb-start">${extra||''}${/guide\.html$/.test(location.pathname)?'':`<a class="pill" href="guide.html" data-ar="📖 الدليل" data-en="📖 Guide"></a>`}<button class="pill" id="installBtn" hidden data-i18n="install"></button></div>
  <a class="logo-badge" href="index.html" aria-label="Madarek"><img src="assets/logo.png" alt="مدارك Madarek"></a>
  <div class="tb-end"><button class="pill gold lang" onclick="toggleLang()" data-i18n="lang"></button></div></div></header>`+updBar()+backBar();
}

/* ================= back navigation + update check (v1.8.0) ================= */
const isHome=()=>/\/(index\.html)?$/.test(location.pathname);
function backBar(){if(isHome())return'';return`<div class="backbar"><div class="wrap"><button class="backbtn" onclick="goBack()" data-ar="→ رجوع" data-en="← Back"></button><a class="homebtn" href="index.html" data-ar="الرئيسية" data-en="Home"></a><span class="ver">v${APP_VERSION}</span></div></div>`}
function goBack(){const sameOrigin=document.referrer&&new URL(document.referrer).origin===location.origin;
  if((history.state&&history.state.v&&history.state.v!=='dash')||(sameOrigin&&history.length>1))history.back();else location.href='index.html'}
let NEW_VER=null;
function updBar(){return NEW_VER?`<div class="updbar"><div class="wrap"><span>🔄 ${LANG==='ar'?'نسخة جديدة متاحة':'A new version is available'}: <b class="ltr">v${NEW_VER}</b> (${LANG==='ar'?'لديك':'you have'} <span class="ltr">v${APP_VERSION}</span>)</span><button class="btn gold" onclick="doUpdate()">${LANG==='ar'?'تحديث الآن':'Update now'}</button></div></div>`:''}
async function doUpdate(){try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}location.reload()}
async function checkVersion(auto){if(!location.protocol.startsWith('http'))return;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).version;
  if(v&&v!==APP_VERSION){const busy=document.querySelector('dialog[open]')||['INPUT','TEXTAREA','SELECT'].includes((document.activeElement||{}).tagName);
    if(auto&&!busy&&sessionStorage.getItem('madarek_upd')!==v){sessionStorage.setItem('madarek_upd',v);return doUpdate()}
    if(NEW_VER!==v){NEW_VER=v;const h=document.querySelector('header.topbar');if(h&&!document.querySelector('.updbar')){h.insertAdjacentHTML('afterend',updBar())}}}}catch(e){}}
setTimeout(()=>checkVersion(true),800); // do not wait for fonts/images
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkVersion(true)});
setInterval(()=>checkVersion(false),10*60*1000);

/* ================= PWA ================= */
let deferredPrompt=null;
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;const b=$('#installBtn');if(b){b.hidden=false;b.onclick=async()=>{deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;b.hidden=true}}});

/* ================= demo seed ================= */
function seed(){
  const tt=[['أ. محمد العلي','رياضيات، فيزياء','وزارة - متقدم، أمريكي',90],['أ. سارة حسن','كيمياء، أحياء','بريطاني Edexcel',100],['أ. خالد يوسف','رياضيات، SAT Math','أمريكي',110],['أ. ريم سالم','لغة عربية، تربية إسلامية','كل المناهج',70]];
  const tIds=tt.map((x,i)=>{const id=nextId('T');const d=new Date();d.setMonth(d.getMonth()+(i===1?0:14));d.setDate(d.getDate()+(i===1?20:0));
    db.teachers.push({id,name:x[0],subjects:x[1],curricula:x[2],rate:x[3],phone:'+97150000000'+i,email:'',permitNo:i===3?'':'PT-'+(48210+i),permitExpiry:i===3?'':iso(d),goodConduct:i===3?'':'2026-09-01',pin:String(1111*(i+1)).slice(0,4),active:true,experience:[8,6,10,12][i],languages:['العربية، English','English، العربية','English، العربية','العربية'][i],bio:['معلم رياضيات وفيزياء للمسار المتقدم وSAT، يركّز على فهم الفكرة قبل الحل.','معلمة كيمياء وأحياء لمنهج Edexcel IGCSE وA Level، خبرة في التحضير للامتحانات.','متخصص في رياضيات المنهج الأمريكي والتحضير لـSAT Math وAP Calculus.','معلمة لغة عربية وتربية إسلامية لطلاب المدارس الدولية، بأسلوب مبسط وممتع.'][i]});return id});
  const ss=[['عبدالله أحمد','الصف 10','وزارة - متقدم',20,'2010-05-02'],['مريم خالد','Year 11','بريطاني',12,'2010-01-15'],['يوسف عمر','Grade 11','أمريكي',16,'2009-11-20'],['نورة سعيد','الصف 9','وزارة - متقدم',8,'2011-03-08'],['ليان محمد','Grade 8','أمريكي',10,'2012-07-30']];
  const sIds=ss.map((x,i)=>{const id=nextId('S');db.students.push({id,name:x[0],grade:x[1],curriculum:x[2],school:'',dob:x[4],guardian:'ولي أمر '+x[0].split(' ')[0],guardianPhone:'+9715',email:'',hoursPurchased:x[3],consent:i===4?'':'ولي الأمر — '+todayISO(),pin:String(1000+i+1),active:true});return id});
  const plan=[[0,0,'فيزياء - متقدم',1,'17:00'],[0,3,'رياضيات - متقدم',3,'18:00'],[1,1,'كيمياء IGCSE',2,'16:00'],[2,2,'SAT Math',0,'19:00'],[2,4,'رياضيات',4,'17:00'],[3,4,'لغة عربية',2,'18:30'],[3,2,'لغة عربية',5,'16:00']];
  const base=new Date();base.setDate(base.getDate()-((base.getDay()+6)%7)-14);
  for(let w=0;w<4;w++)plan.forEach(([ti,si,sub,dow,time],k)=>{const d=new Date(base);d.setDate(d.getDate()+w*7+dow);const date=iso(d);
    const past=new Date(date+'T'+time)<new Date(Date.now()-86400000);let st='scheduled';if(past)st=(w*7+k)%11===0?'student_absent':(w*7+k)%17===0?'teacher_absent':'done';
    db.sessions.push({id:nextId('L'),teacherId:tIds[ti],studentId:sIds[si],subject:sub,date,time,duration:60,status:st,teacherIn:st!=='teacher_absent'&&st!=='scheduled',studentIn:st==='done',actualMin:st==='done'?60:'',topic:st==='done'?'مراجعة وحل تمارين':'',notes:st==='done'&&k%2?'مستوى جيد، يحتاج مزيداً من التدريب على المسائل':'',link:'https://zoom.us/j/0000000000',homework:st==='done'?'حل تمارين الوحدة صفحة 45':'',rating:st==='done'&&k%3!==1?(k%4?5:4):'',createdAt:new Date().toISOString()})});
  db.leads.push({id:'R-'+Date.now(),date:todayISO(),parent:'ولي أمر تجريبي',student:'سلمى',phone:'+97150',grade:'الصف 10',curriculum:'وزارة - متقدم',subject:'رياضيات',teacherId:tIds[0],time:'بعد العصر',status:'new'});
  save();
}
if(!db){db=blank();seed()}
db.leads=db.leads||[];db.requests=db.requests||[];db.payments=db.payments||[];db.payouts=db.payouts||[];
if(!db.settings.packages||!db.settings.pkgV){db.settings.packages=DEFAULT_PKGS();db.settings.pkgV=2;save()}if(db.settings.saTeacherPct==null)db.settings.saTeacherPct=db.settings.payOnSA?100:50;if(!db.settings.bank)db.settings.bank={name:'',holder:'',iban:''};
/* demo: give existing students an opening payment record once */
if(!db.settings.payDemo){db.students.forEach((x,i)=>{if(+x.hoursPurchased&&!db.payments.some(p=>p.studentId===x.id))db.payments.push({id:'P-'+String(db.payments.length+1).padStart(4,'0'),studentId:x.id,pkg:'',hours:+x.hoursPurchased,amount:+x.hoursPurchased*130,method:i%2?'bank':'card',ref:'DEMO',status:'confirmed',date:todayISO(),by:'demo',applied:true})});
 if(db.students[1])db.payments.push({id:'P-'+String(db.payments.length+1).padStart(4,'0'),studentId:db.students[1].id,pkg:'K2',hours:8,amount:1080,method:'bank',ref:'FT2612218841',status:'pending',date:todayISO(),by:'parent'});db.settings.payDemo=true;save()}
/* ---- course plan (v1.7.0) ---- */
if(!db.settings.planDemo){const st=db.students[0];if(st&&!st.plans){const f=db.sessions.filter(x=>x.studentId===st.id).sort((a,b)=>a.date.localeCompare(b.date))[0];st.plans=[{id:'C'+Date.now(),subject:'فيزياء — المسار المتقدم، الفصل الثاني',teacherId:f?f.teacherId:'T-001',start:f?f.date:todayISO(),total:24,units:[['الحركة في بعدين',4,0],['قوانين نيوتن',4,0],['الشغل والطاقة',4,0],['الزخم والتصادمات',4,0],['الحركة الدائرية',4,0],['مراجعة وامتحانات سابقة',4,0]].map(([n,c,d])=>({n,c,done:!!d}))}]}db.settings.planDemo=true;save()}
function planStats(st,p){const done=db.sessions.filter(x=>x.studentId===st.id&&x.teacherId===p.teacherId&&x.date>=p.start&&x.status==='done').length;const b=studentBalance(st.id);
  const fut=db.sessions.filter(x=>x.studentId===st.id&&x.status==='scheduled').length;const left=Math.max(0,p.total-done);const cover=Math.floor(Math.max(0,b.left)/60);return{done,left,cover,pct:Math.min(100,Math.round(done/p.total*100)),ud:p.units.filter(u=>u.done).length}}
function planHTML(st,canEdit){const ps=st.plans||[];if(!ps.length)return canEdit?`<p class="muted">${t('noPlan')}</p>`:'';
  return ps.map(p=>{const k=planStats(st,p);return`<div class="plan"><div class="plan-h"><b>📘 ${esc(p.subject)}</b>${canEdit?` <button class="btn sm lt" onclick="editPlan('${st.id}','${p.id}')">${t('edit')}</button>`:''}</div>
  <div class="bal"><i style="width:${k.pct}%"></i></div><p><b>${k.done}</b> ${t('sessionsDone')} <b>${p.total}</b> · <b>${k.ud}/${p.units.length}</b> ${t('unitsDone')}</p>
  <ol class="units">${p.units.map((u,i)=>`<li class="${u.done?'ok':''}">${canEdit?`<label class="chk"><input type="checkbox" ${u.done?'checked':''} onchange="toggleUnit('${st.id}','${p.id}',${i},this.checked)"> `:''}${u.done?'✓ ':''}${esc(u.n)}${u.c?` <span class="muted">(${u.c})</span>`:''}${canEdit?'</label>':''}</li>`).join('')}</ol>
  <div class="alert ${k.cover>=k.left?'ok':'am'}">${k.left} ${t('remainingS')} · ${k.cover>=k.left?t('covered'):`${t('balanceCovers')} ${k.cover} ${t('sessionsWord')} — ${t('needMore')} ${k.left-k.cover} ${t('sessionsWord')} ${t('toFinish')}`}</div></div>`}).join('')}
function toggleUnit(sid,pid,i,v){const p=(S(sid).plans||[]).find(x=>x.id===pid);p.units[i].done=v;save();render()}
function editPlan(sid,pid,tid){const st=S(sid);st.plans=st.plans||[];const p=pid?st.plans.find(x=>x.id===pid):{subject:'',teacherId:tid||'',start:todayISO(),total:24,units:[]};
  openDlg(t('coursePlan')+' — '+st.name,`<div class="grid2"><label class="full">${t('planSubject')}<input id="pl_s" value="${esc(p.subject)}"></label>
  ${tid?'':`<label>${t('teacherL')}<select id="pl_t">${opts(db.teachers,p.teacherId)}</select></label>`}<label>${t('planTotal')}<input type="number" id="pl_n" value="${p.total}"></label><label>${t('date')}<input type="date" id="pl_d" value="${p.start}"></label>
  <label class="full">${t('units')}<textarea id="pl_u" rows="7">${esc(p.units.map(u=>u.n+(u.c?' | '+u.c:'')).join('\n'))}</textarea></label></div>`,
  [[t('save'),'',()=>{const old=p.units;const n={subject:val('pl_s'),teacherId:tid||val('pl_t'),total:+val('pl_n')||1,start:val('pl_d')||todayISO(),units:val('pl_u').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const[a,b]=x.split('|');const nm=a.trim();const o=old.find(u=>u.n===nm);return{n:nm,c:+(b||0)||0,done:o?o.done:false}})};if(!n.subject)return;
     if(pid)Object.assign(p,n);else st.plans.push({id:'C'+Date.now(),...n});save();closeDlg();render()}],
   ...(pid?[[t('del'),'red',()=>{if(confirm(t('confirmDel'))){st.plans=st.plans.filter(x=>x.id!==pid);save();closeDlg();render()}}]]:[]),[t('cancel'),'lt',closeDlg]]);
}
/* ---- grades & stages (v1.9.0): UAE MoE cycles ---- */
const STAGES={c1:{ar:'الحلقة الأولى (1–4)',en:'Cycle 1 (G1–4)',from:1,to:4},c2:{ar:'الحلقة الثانية (5–8)',en:'Cycle 2 (G5–8)',from:5,to:8},c3:{ar:'الحلقة الثالثة (9–12)',en:'Cycle 3 (G9–12)',from:9,to:12}};
const stageOf=g=>Object.keys(STAGES).find(k=>g>=STAGES[k].from&&g<=STAGES[k].to);
const gradeLabel=g=>g?(LANG==='ar'?'الصف '+g:'Grade '+g):'';
const gradeNoOf=txt=>{const m=String(txt||'').match(/(\d{1,2})/);if(!m)return 0;let n=+m[1];if(/year/i.test(txt))n=n-1;return n>=1&&n<=12?n:0};
const gradeOpts=sel=>`<option value="">—</option>`+Array.from({length:12},(_,i)=>i+1).map(g=>`<option value="${g}" ${+sel===g?'selected':''}>${gradeLabel(g)}</option>`).join('');
const stageTags=x=>(x.stages||[]).map(k=>STAGES[k]?STAGES[k][LANG]:'').filter(Boolean);
if(!db.settings.gradeV){const def={'T-001':['c3'],'T-002':['c3'],'T-003':['c2','c3'],'T-004':['c1','c2','c3'],'T-005':['c3']};db.teachers.forEach(x=>{if(!x.stages)x.stages=def[x.id]||['c3']});db.students.forEach(x=>{if(!x.gradeNo)x.gradeNo=gradeNoOf(x.grade)});db.settings.gradeV=1;save()}
/* ---- Zoom rooms & control room (v1.10.0) ---- */
if(!db.settings.rooms){db.settings.rooms=[1,2,3].map(i=>({id:'R'+i,name:(LANG==='ar'?'غرفة ':'Room ')+i,link:''}));save()}
const roomOf=s=>db.settings.rooms.find(r=>r.id===s.roomId);
const sessLink=s=>s.link||((roomOf(s)||{}).link)||'';
const overlap=(a,b)=>a.date===b.date&&toMin(a.time)<toMin(b.time)+ +b.duration&&toMin(b.time)<toMin(a.time)+ +a.duration;
function freeRoom(s,ign){const busy=db.sessions.filter(x=>x.id!==ign&&x.status!=='cancelled'&&x.roomId&&overlap(x,s)).map(x=>x.roomId);return db.settings.rooms.find(r=>!busy.includes(r.id))}
function peakOf(list){let pk=0;const by={},seen=new Set();list.filter(x=>x.status!=='cancelled'&&(!x.gkey||!seen.has(x.gkey)&&seen.add(x.gkey))).forEach(x=>(by[x.date]=by[x.date]||[]).push(x));Object.values(by).forEach(d=>{const ev=[];d.forEach(x=>{ev.push([toMin(x.time),1]);ev.push([toMin(x.time)+ +x.duration,-1])});ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let c=0;ev.forEach(e=>{c+=e[1];pk=Math.max(pk,c)})});return pk}
if(!db.settings.roomsAssigned){db.sessions.filter(x=>x.status==='scheduled').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).forEach(x=>{if(!x.roomId){const r=freeRoom(x,x.id);if(r)x.roomId=r.id}});db.settings.roomsAssigned=true;save()}
const nextPay=()=>'P-'+String(db.payments.length+1).padStart(4,'0');
function applyPayment(p){if(p.applied)return;const x=S(p.studentId);if(!x)return;x.hoursPurchased=(+x.hoursPurchased||0)+ +p.hours;p.applied=true}
/* demo: add a test-prep (IELTS / SAT) tutor once, so the new track has a profile */
if(!db.settings.examDemo&&!db.teachers.some(x=>/IELTS/i.test(x.subjects))){db.teachers.push({id:nextId('T'),name:'أ. هدى إبراهيم',subjects:'IELTS Academic، SAT Reading & Writing، لغة إنجليزية',curricula:'اختبارات IELTS / SAT، كل المناهج',rate:120,phone:'',email:'',permitNo:'PT-48215',permitExpiry:'2028-06-30',goodConduct:'2026-09-01',pin:'5555',active:true,experience:9,languages:'English، العربية',bio:'متخصصة في التحضير لاختبار IELTS Academic (الكتابة والمحادثة) وقسم القراءة والكتابة في SAT، مع اختبار تجريبي كامل كل أسبوعين.'});db.settings.examDemo=true;save()}

/* ---- v1.11.0: MoE streams, tutor availability, group classes, excellence awards ---- */
Object.assign(I18N.ar,{ideas:'📒 الأفكار والنسخ',stream:'المسار',anyStream:'كل المسارات',gen:'عام',adv:'متقدم',streamNote:'منهج الوزارة — الصفوف 9 إلى 12',
 availT:'أوقات التوفر الأسبوعية',from:'من',to:'إلى',nextFree:'أقرب موعد متاح',noFree:'لا مواعيد متاحة خلال أسبوعين — يمكنك طلب قائمة انتظار',
 anyDay:'أي يوم',anyPeriod:'أي وقت',morning:'صباحاً (8–12)',afternoon:'بعد الظهر (12–17)',evening:'مساءً (17–22)',
 pickDate:'اختر اليوم من التقويم',modeT:'كيف نحدد الموعد؟',modeTeacher:'من الأوقات المتاحة للمعلم (مؤكد)',modeMine:'وقت يناسبني (يحتاج تنسيق)',
 freeSlots:'الأوقات المتاحة في هذا اليوم',noSlots:'المعلم غير متاح في هذا اليوم. جرّب يوماً آخر أو اختر «وقت يناسبني».',myTime:'الوقت المناسب لي',
 busyWarn:'هذا المعلم غير متاح في الوقت الذي اخترته. سيُرسل طلبك كقائمة انتظار، أو اختر أحد المعلمين المتاحين:',altT:'معلمون متاحون في وقتك',
 waitlist:'قائمة انتظار',confirmedSlot:'موعد من أوقات المعلم',needsCoord:'يحتاج تنسيق',pickSlot:'اختر وقتاً',
 lessonType:'نوع الحصص',private1:'حصص فردية',groupK:'فصول جماعية',groups:'الفصول الجماعية',groupName:'اسم الفصل',cap:'السعة',seats:'المقاعد',seatsLeft:'مقاعد متبقية',full:'مكتمل',
 joinGroup:'احجز مقعداً',newGroup:'+ فصل جماعي',schedGroup:'جدولة حصة للفصل',members:'الطلاب المسجلون',weekly:'الموعد الأسبوعي',groupNote:'الحصة الجماعية تُخصم من رصيد الطالب بنسبة من الساعة الخاصة، والمعلم يأخذ أجراً أعلى للحصة.',
 groupHourFactor:'الحصة الجماعية تُخصم من رصيد الطالب بنسبة (من الساعة)',groupPayFactor:'أجر المعلم للحصة الجماعية (مضاعف أجره)',groupSet:'الفصول الجماعية',
 overCap:'عدد الطلاب أكبر من سعة الفصل',groupTag:'👥 جماعي',
 award:'منحة تفوق',awardBtn:'🏅 منحة',awardT:'منح حصص مجانية لطالب متفوق',awardReason:'سبب المنحة (مثلاً: 98% في الرياضيات)',awardCap:'الحد الشهري لساعات المنح (للمنصة كلها)',awardUsed:'المستخدم هذا الشهر',awardOver:'تجاوز الحد الشهري للمنح',awardsSet:'منح التفوق'});
Object.assign(I18N.en,{ideas:'📒 Ideas & versions',stream:'Stream',anyStream:'Any stream',gen:'General',adv:'Advanced',streamNote:'MoE curriculum — grades 9 to 12',
 availT:'Weekly availability',from:'From',to:'To',nextFree:'Next free slot',noFree:'No free slots in the next two weeks — you can join a waitlist',
 anyDay:'Any day',anyPeriod:'Any time',morning:'Morning (8–12)',afternoon:'Afternoon (12–17)',evening:'Evening (17–22)',
 pickDate:'Pick a day on the calendar',modeT:'How should we set the time?',modeTeacher:"From the tutor's free slots (confirmed)",modeMine:'A time that suits me (needs coordination)',
 freeSlots:'Free slots on this day',noSlots:'The tutor is not available on this day. Try another day or choose “A time that suits me”.',myTime:'My preferred time',
 busyWarn:'This tutor is not free at the time you chose. Your request will go on a waitlist, or pick an available tutor:',altT:'Tutors free at your time',
 waitlist:'Waitlist',confirmedSlot:"Tutor's free slot",needsCoord:'Needs coordination',pickSlot:'Pick a time',
 lessonType:'Lesson type',private1:'One-to-one',groupK:'Group classes',groups:'Group classes',groupName:'Class name',cap:'Capacity',seats:'Seats',seatsLeft:'seats left',full:'Full',
 joinGroup:'Book a seat',newGroup:'+ Group class',schedGroup:'Schedule a class session',members:'Enrolled students',weekly:'Weekly slot',groupNote:'A group lesson uses a fraction of a private hour from the balance; the tutor earns a higher rate for it.',
 groupHourFactor:'A group lesson uses this fraction of an hour from the balance',groupPayFactor:"Tutor pay for a group lesson (× their rate)",groupSet:'Group classes',
 overCap:'More students than the class capacity',groupTag:'👥 Group',
 award:'Excellence award',awardBtn:'🏅 Award',awardT:'Grant free lessons to a top student',awardReason:'Reason (e.g. 98% in maths)',awardCap:'Monthly cap of award hours (whole platform)',awardUsed:'Used this month',awardOver:'Monthly award cap exceeded',awardsSet:'Excellence awards'});
const STREAMS=['gen','adv'];
const hasG912=g=>!g||g>=9;
function streamsOf(x){if(x.streams)return x.streams;const c=String(x.curricula||x.curriculum||'');if(/متقدم|advanced/i.test(c))return['adv'];if(/عام|general/i.test(c))return['gen'];if(/وزارة|كل/.test(c))return['gen','adv'];return[]}
const streamTag=k=>k?(LANG==='ar'?'مسار ':'')+t(k):'';
function groupPayMin(s){if(!s.glead)return 0;const g=db.sessions.filter(x=>x.gkey===s.gkey);const held=g.some(x=>x.status==='done'||x.status==='student_absent');return held?+s.duration*(+db.settings.groupPayFactor||1.5):0}
/* availability: [{d:0..6,from:'16:00',to:'21:00'}] */
const PERIODS={morning:[480,720],afternoon:[720,1020],evening:[1020,1320]};
function freeSlots(tid,date,dur){dur=dur||60;const x=T(tid);if(!x)return[];const wd=new Date(date+'T00:00').getDay(),now=Date.now();const out=[];
  (x.avail||[]).filter(a=>+a.d===wd).forEach(a=>{for(let m=toMin(a.from);m+dur<=toMin(a.to);m+=60){const time=pad(Math.floor(m/60))+':'+pad(m%60);const s={date,time,duration:dur};
    if(new Date(date+'T'+time).getTime()<now+3600000)continue;if(db.sessions.some(y=>y.teacherId===tid&&y.status!=='cancelled'&&overlap(y,s)))continue;out.push(time)}});return out}
function nextFree(tid){for(let i=0;i<14;i++){const d=new Date();d.setDate(d.getDate()+i);const ds=iso(d),f=freeSlots(tid,ds);if(f.length)return{date:ds,time:f[0]}}return null}
function freeAt(tid,date,time,dur){const x=T(tid);if(!x||!date||!time)return false;const wd=new Date(date+'T00:00').getDay(),m=toMin(time),e=m+(dur||60);
  if(!(x.avail||[]).some(a=>+a.d===wd&&toMin(a.from)<=m&&e<=toMin(a.to)))return false;return!db.sessions.some(y=>y.teacherId===tid&&y.status!=='cancelled'&&overlap(y,{date,time,duration:dur||60}))}
function availMatch(x,day,per){const av=x.avail||[];return av.some(a=>(day===''||+a.d===+day)&&(!per||(toMin(a.from)<PERIODS[per][1]&&toMin(a.to)>PERIODS[per][0])))}
const fmtSlot=(d,tm)=>dayName(d)+' '+d.slice(5).split('-').reverse().join('/')+' · '+tm;
const awardHoursMonth=m=>db.payments.filter(p=>p.method==='award'&&p.date.startsWith(m)).reduce((a,p)=>a+ +p.hours,0);
if(!db.settings.v11){
  const AV={'T-001':[0,1,2,3,4].map(d=>({d,from:'16:00',to:'21:00'})),'T-002':[1,3].map(d=>({d,from:'15:00',to:'19:00'})),'T-003':[0,2,4].map(d=>({d,from:'17:00',to:'22:00'})).concat([{d:6,from:'10:00',to:'14:00'}]),'T-004':[0,1,2,3,4,6].map(d=>({d,from:'09:00',to:'13:00'})),'T-005':[5,6].map(d=>({d,from:'10:00',to:'18:00'}))};
  db.teachers.forEach(x=>{if(!x.avail)x.avail=AV[x.id]||[0,2,4].map(d=>({d,from:'16:00',to:'20:00'}));if(!x.streams)x.streams=streamsOf(x)});
  db.students.forEach(x=>{if(x.stream==null){const k=streamsOf(x);x.stream=/وزارة/.test(x.curriculum||'')&&k.length===1?k[0]:''}});
  Object.assign(db.settings,{groupHourFactor:0.5,groupPayFactor:1.5,awardCap:8});
  db.groups=db.groups||[];if(!db.groups.length&&db.teachers[0]){const sids=db.students.filter(x=>x.gradeNo>=9&&/وزارة/.test(x.curriculum||'')).map(x=>x.id);
    db.groups.push({id:'G-001',name:'رياضيات الصف 10 متقدم — مراجعة الفصل الثاني',teacherId:'T-001',subject:'رياضيات - متقدم',curriculum:'وزارة',gradeNo:10,stream:'adv',cap:6,day:6,time:'11:00',duration:90,studentIds:sids.slice(0,2),open:true},
      {id:'G-002',name:'IELTS Writing — مجموعة مسائية',teacherId:db.teachers.find(x=>/IELTS/.test(x.subjects))?.id||'T-005',subject:'IELTS Writing',curriculum:'exam',gradeNo:12,stream:'',cap:5,day:2,time:'19:00',duration:60,studentIds:[],open:true})}
  db.settings.v11=true;save()}
db.groups=db.groups||[];
const G=id=>db.groups.find(x=>x.id===id);
const groupTaken=g=>(g.studentIds||[]).length;
