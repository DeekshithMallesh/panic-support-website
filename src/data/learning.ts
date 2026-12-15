/**
 * Learning library content.
 *
 * Summaries and key takeaways are written in our own words — we do NOT copy
 * full copyrighted books or workbooks. Each resource links to its official
 * source where the full material lives.
 */

export interface LearningResource {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  tagline: string;
  summary: string[];
  /** Bangla (Bengali script) version of `summary`, in our own words (#129). */
  summaryBn: string[];
  keyPoints: string[];
  reflectionPrompt: string;
  sourceChecked: string;
}

export const LEARNING_RESOURCES: LearningResource[] = [
  {
    id: 'cci-panic',
    title: 'When Panic Attacks',
    source: 'Centre for Clinical Interventions (CCI), Western Australia',
    sourceUrl: 'https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself/Panic',
    tagline: 'A free CBT workbook: how panic develops and how to dismantle it.',
    summary: [
      'This free workbook explains panic as a misfiring of the body\u2019s alarm system: harmless physical sensations get interpreted as catastrophic threats ("I\u2019m dying", "I\u2019m losing control"), which spikes fear, which intensifies the sensations — the panic cycle.',
      'It walks you through identifying your own catastrophic interpretations, testing them against evidence, dropping "safety behaviours" (things you do to prevent the feared catastrophe, which secretly keep the fear alive), and gradually facing avoided situations.',
    ],
    summaryBn: [
      'এই বিনামূল্যের ওয়ার্কবুকটি প্যানিককে শরীরের অ্যালার্ম ব্যবস্থার ভুল সংকেত হিসেবে ব্যাখ্যা করে: ক্ষতিহীন শারীরিক অনুভূতিকে আমরা ভয়ংকর বিপদ ভেবে বসি (“আমি মারা যাচ্ছি”, “আমি নিয়ন্ত্রণ হারাচ্ছি”), তাতে ভয় বাড়ে, আর ভয় বাড়লে অনুভূতিগুলোও আরও তীব্র হয় — এটাই প্যানিক চক্র।',
      'এতে নিজের ভয়ংকর ব্যাখ্যাগুলো চেনা, প্রমাণ দিয়ে সেগুলো যাচাই করা, “নিরাপত্তা আচরণ” (ভয়ের ঘটনা ঠেকাতে করা কাজ, যা গোপনে ভয়টাকে বাঁচিয়ে রাখে) ছাড়া, আর ধীরে ধীরে এড়িয়ে চলা পরিস্থিতির মুখোমুখি হওয়ার ধাপগুলো দেখানো হয়েছে।',
    ],
    keyPoints: [
      'Panic is the alarm system firing without real danger — uncomfortable but not dangerous.',
      'Catastrophic misinterpretation of body sensations is the engine of the panic cycle.',
      'Safety behaviours (always carrying water, never being alone, distraction rituals) maintain panic long-term.',
      'Thought challenging: collect evidence for and against the feared outcome, then write a balanced alternative.',
      'Gradual exposure to avoided situations, done step by step, rebuilds confidence.',
      'Setbacks are part of recovery — have a maintenance plan for them.',
    ],
    reflectionPrompt: 'Which body sensation do you most often read as danger, and what is a calmer explanation for it?',
    sourceChecked: '2026-12-14',
  },
  {
    id: 'cci-worry',
    title: 'What? Me Worry?!',
    source: 'Centre for Clinical Interventions (CCI), Western Australia',
    sourceUrl: 'https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself/Worry-and-Rumination',
    tagline: 'A free workbook for persistent worry and intolerance of uncertainty.',
    summary: [
      'Many people with panic disorder also live with a background hum of worry — about health, the future, and "what if" scenarios. This workbook targets the worry process itself rather than each individual worry.',
      'It introduces attention training, the difference between productive problem-solving and unproductive rumination, and experiments for responding differently when the mind demands certainty.',
    ],
    summaryBn: [
      'প্যানিক ডিসঅর্ডারে ভোগা অনেকের জীবনেই পেছনে একটা দুশ্চিন্তার গুঞ্জন থাকে — স্বাস্থ্য, ভবিষ্যৎ আর “যদি এমন হয়” জাতীয় ভাবনা নিয়ে। এই ওয়ার্কবুকটি প্রতিটি দুশ্চিন্তা নয়, বরং দুশ্চিন্তা করার প্রক্রিয়াটাকেই লক্ষ্য করে।',
      'এতে মনোযোগের প্রশিক্ষণ, কাজের সমস্যা-সমাধান আর অকাজের বারবার ভাবার (রুমিনেশন) পার্থক্য, আর মন যখন নিশ্চয়তা দাবি করে তখন অন্যভাবে সাড়া দেওয়ার পরীক্ষাগুলো পরিচিত করানো হয়েছে।',
    ],
    keyPoints: [
      'Worry feels useful but mostly functions as avoidance of uncertainty.',
      'Separate solvable problems (make a plan) from unsolvable hypotheticals (let go).',
      'Attention training: deliberately shifting focus weakens worry\u2019s grip.',
      'Challenge positive beliefs about worry ("worrying keeps me prepared").',
      'Postpone worry to a scheduled "worry time" instead of engaging on demand.',
    ],
    reflectionPrompt: 'Is the worry on your mind today a solvable problem, or a hypothetical you could practise letting go?',
    sourceChecked: '2026-12-14',
  },
  {
    id: 'cci-health-anxiety',
    title: 'Health Anxiety',
    source: 'Centre for Clinical Interventions (CCI), Western Australia',
    sourceUrl: 'https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself/Health-Anxiety',
    tagline: 'For when body sensations trigger frightening health interpretations.',
    summary: [
      'Health anxiety and panic overlap heavily: a skipped heartbeat or dizzy spell gets read as evidence of serious illness, prompting checking, reassurance-seeking, and doctor visits that calm things briefly but reinforce the cycle.',
      'The workbook maps your own vicious cycle — triggers, misinterpretations, checking behaviours — and replaces them with tolerance of uncertainty and attention redirected outward.',
    ],
    summaryBn: [
      'স্বাস্থ্য-উদ্বেগ আর প্যানিক অনেকটাই মিলে যায়: হৃৎস্পন্দন একবার থেমে যাওয়া বা মাথা ঘোরাকে গুরুতর অসুখের প্রমাণ ভেবে বসা হয়, তারপর বারবার পরীক্ষা করা, আশ্বাস খোঁজা আর ডাক্তারের কাছে যাওয়া — যা কিছুক্ষণ শান্ত করলেও চক্রটাকে আরও শক্ত করে।',
      'ওয়ার্কবুকটি আপনার নিজের দুষ্টচক্রের মানচিত্র আঁকে — কোন ঘটনা থেকে শুরু, ভুল ব্যাখ্যা, পরীক্ষা করার আচরণ — আর সেগুলোর বদলে অনিশ্চয়তা সহ্য করা ও মনোযোগ বাইরের দিকে ফেরানোর অভ্যাস গড়ে।',
    ],
    keyPoints: [
      'Body vigilance (scanning for symptoms) manufactures the sensations it fears.',
      'Reassurance-seeking gives short relief and long-term maintenance of anxiety.',
      'Learn the difference between a sensation and its catastrophic meaning.',
      'Reduce checking gradually; track urges without automatically obeying them.',
      'Tolerating "I can\u2019t be 100% sure" is the core skill.',
    ],
    reflectionPrompt: 'What checking or reassurance habit could you gently delay by ten minutes today?',
    sourceChecked: '2026-12-14',
  },
  {
    id: 'who-stress',
    title: 'Doing What Matters in Times of Stress',
    source: 'World Health Organization (WHO)',
    sourceUrl: 'https://www.who.int/publications/i/item/9789240003927',
    tagline: 'An illustrated, practical guide to grounding and living by your values.',
    summary: [
      'This free 132-page illustrated guide from the WHO teaches five core skills: grounding yourself in the present, unhooking from difficult thoughts, making room for painful feelings instead of fighting them, treating yourself with kindness, and acting on your values even while discomfort is present.',
      'It is not panic-specific, which is its strength — it trains the general capacity to carry difficult inner experiences while living a meaningful life.',
    ],
    summaryBn: [
      'বিশ্ব স্বাস্থ্য সংস্থার (WHO) এই বিনামূল্যের ১৩২ পৃষ্ঠার ছবিসহ গাইডটি পাঁচটি মূল দক্ষতা শেখায়: বর্তমানে নিজেকে স্থির করা (গ্রাউন্ডিং), কঠিন ভাবনা থেকে নিজেকে আলাদা করা, কষ্টের অনুভূতির সঙ্গে লড়াই না করে জায়গা দেওয়া, নিজের প্রতি সদয় হওয়া, আর অস্বস্তি থাকলেও নিজের মূল্যবোধ অনুযায়ী কাজ করা।',
      'এটি শুধু প্যানিকের জন্য নয়, সেটাই এর শক্তি — এটি কঠিন ভেতরের অভিজ্ঞতা বয়ে নিয়েও অর্থপূর্ণ জীবন যাপনের সাধারণ সক্ষমতা গড়ে তোলে।',
    ],
    keyPoints: [
      'Grounding: slow down and connect with the present through your senses.',
      'Unhooking: notice difficult thoughts as passing mental events, not commands.',
      'Make room: allow painful feelings to be present without struggling against them.',
      'Self-kindness: respond to yourself as you would to a struggling friend.',
      'Values: choose small actions guided by what matters to you, even with anxiety present.',
    ],
    reflectionPrompt: 'What is one small action today that fits something you value, even if discomfort comes along?',
    sourceChecked: '2026-12-14',
  },
  {
    id: 'nhs-panic',
    title: 'Panic — Self-Help Guide',
    source: 'NHS (UK National Health Service)',
    sourceUrl: 'https://www.nhs.uk/mental-health/conditions/panic-disorder/',
    tagline: 'A clear explainer of the panic cycle plus CBT-based self-help steps.',
    summary: [
      'The NHS guide explains panic attacks plainly: why they happen, the role of adrenaline, and how thoughts and avoidance behaviours keep them going.',
      'It offers practical CBT-based methods — understanding the panic cycle, breathing and relaxation, challenging anxious thoughts, and facing feared situations gradually — plus guidance on when to seek professional help.',
    ],
    summaryBn: [
      'NHS-এর গাইডটি প্যানিক আক্রমণ সহজ ভাষায় ব্যাখ্যা করে: কেন এগুলো হয়, অ্যাড্রেনালিনের ভূমিকা কী, আর ভাবনা ও এড়িয়ে চলার আচরণ কীভাবে এগুলো চালিয়ে যায়।',
      'এতে CBT-ভিত্তিক ব্যবহারিক পদ্ধতি দেওয়া আছে — প্যানিক চক্র বোঝা, শ্বাস ও শিথিলকরণ, উদ্বেগের ভাবনাকে প্রশ্ন করা, আর ধীরে ধীরে ভয়ের পরিস্থিতির মুখোমুখি হওয়া — পাশাপাশি কখন পেশাদার সাহায্য নিতে হবে তার নির্দেশনাও আছে।',
    ],
    keyPoints: [
      'Panic attacks are adrenaline surges; they peak and pass, usually within minutes.',
      'Understanding the fight-or-flight response demystifies the symptoms.',
      'Avoidance shrinks your world; gradual facing expands it again.',
      'Keep a simple record of attacks to spot patterns and progress.',
      'Seek professional help if panic is frequent, or if avoidance is growing.',
    ],
    reflectionPrompt: 'Which avoided situation feels like a kind, small next step to face gradually?',
    sourceChecked: '2026-12-14',
  },
];

export interface BookRec {
  id: string;
  title: string;
  author: string;
  why: string;
}

export const BOOK_RECS: BookRec[] = [
  {
    id: 'mastery-anxiety-panic',
    title: 'Mastery of Your Anxiety and Panic',
    author: 'David H. Barlow & Michelle G. Craske',
    why: 'The structured, treatment-oriented workbook behind the most researched panic program — best if you want a rigorous, step-by-step clinical approach.',
  },
  {
    id: 'overcoming-panic-agoraphobia',
    title: 'Overcoming Panic and Agoraphobia',
    author: 'Vijaya Manicavasagar & Derrick Silove',
    why: 'Practical CBT strategies specifically for panic and the places or situations you have started to fear and avoid.',
  },
  {
    id: 'panic-attacks-workbook',
    title: 'The Panic Attacks Workbook',
    author: 'David Carbonell',
    why: 'A compassionate, plain-spoken guide to understanding panic and practicing coping skills at your own pace.',
  },
  {
    id: 'mind-over-mood',
    title: 'Mind Over Mood',
    author: 'Dennis Greenberger & Christine A. Padesky',
    why: 'The classic workbook for thought records and cognitive restructuring — pairs perfectly with this app\u2019s Notes.',
  },
  {
    id: 'anxiety-phobia-workbook',
    title: 'The Anxiety and Phobia Workbook',
    author: 'Edmund J. Bourne',
    why: 'A broad, encyclopedic collection of anxiety-management and relaxation exercises to explore beyond panic-specific tools.',
  },
];

/** Plain-language glossary (our own words), linked to the closest resource. */
export interface GlossaryTerm { term: string; meaning: string; resourceId: string; }
export const GLOSSARY: GlossaryTerm[] = [
  { term: 'Panic cycle', meaning: 'A loop where a body sensation is read as danger, fear rises, sensations get stronger, and the danger reading feels more true.', resourceId: 'cci-panic' },
  { term: 'Grounding', meaning: 'Deliberately noticing the present through your senses to steady yourself when anxiety pulls you into feared futures.', resourceId: 'who-stress' },
  { term: 'Exposure', meaning: 'Facing a feared situation gradually, in small chosen steps, so your brain learns it can cope.', resourceId: 'nhs-panic' },
  { term: 'Safety behaviour', meaning: 'Something you do to prevent a feared catastrophe (always carrying water, never being alone) that quietly keeps the fear alive.', resourceId: 'cci-panic' },
  { term: 'Thought record', meaning: 'Writing down a situation, the automatic thought, evidence for and against it, and a balanced alternative.', resourceId: 'cci-panic' },
  { term: 'Rumination', meaning: 'Going over worries again and again without solving them, which keeps anxiety switched on.', resourceId: 'cci-worry' },
  { term: 'Catastrophic misinterpretation', meaning: 'Reading a harmless sensation (racing heart, dizziness) as a sign of disaster, which fuels panic.', resourceId: 'cci-health-anxiety' },
];
