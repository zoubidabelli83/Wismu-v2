import type { PresenceModule } from '../types/presence.ts';
import { TEACHING_MODULES } from './presenceTeachingModules.ts';

export const PUBLIC_SPEAKING_MODULES: PresenceModule[] = [
  {
    id: 'p-01',
    pathway: 'public-speaking',
    number: 1,
    title: 'Speech Structure',
    subtitle: 'Organizing talks into memorable, listener-friendly sequences',
    learningObjectives: [
      'Build talks around a clear opening thesis, logically sequenced core points, and memorable closing.',
      'Use explicit verbal signposts so listeners can track progress effortlessly.',
    ],
    explanation:
      'Listeners cannot rewind a live talk the way readers re-scan a page. Strong speech structure reduces cognitive strain: state why the topic matters quickly, organize substance into two to four distinct pillars, signal every transition aloud, and close by restating the central takeaway.',
    demonstrationCue: {
      setting: 'Keynote, academic briefing, or formal address',
      observablePattern: 'Hook → Central Thesis → 3 Signposted Pillars → Synthesis & Call to Action.',
      timingNote: 'Aim to state your core message clearly within the opening 60 seconds.',
      focusPoints: ['One-sentence central thesis', 'Audible transition phrases', 'Distinct closing recap'],
      visualMode: 'structure',
    },
    appropriateUse: [
      'Previewing the road map briefly: "We will look at two challenges and one tested approach."',
      'Echoing a key phrase from the opening inside your final concluding line.',
    ],
    inappropriateUse: [
      'Opening with five minutes of apology or administrative housekeeping before the core message.',
      'Ending abruptly with "So… yeah, that’s pretty much all my slides."',
    ],
    practiceActivity: {
      title: 'One-Minute Skeleton',
      durationMinutes: 6,
      instructions:
        'Map a talk onto four index lines: Opening Hook, Core Thesis, Three Pillar Titles, and Closing Line. Deliver only that skeleton aloud cleanly in under 60 seconds.',
      observablePrompt: 'Check whether a listener could repeat your central thesis after hearing those 60 seconds.',
    },
    selfAssessment: [
      'My central thesis was clearly stated within the opening minute.',
      'Transitions between core sections were audibly signposted.',
      'My ending delivered a deliberate takeaway rather than trailing off.',
    ],
  },
  {
    id: 'p-02',
    pathway: 'public-speaking',
    number: 2,
    title: 'Speaker Confidence',
    subtitle: 'Projecting grounded composure through observable posture and pacing',
    learningObjectives: [
      'Demonstrate physical steadiness and deliberate pacing during opening moments.',
      'Eliminate self-undermining verbal habits such as hurried apologies or minimizing disclaimers.',
    ],
    explanation:
      'Audiences observe behaviour, not inner self-talk. Grounded speaker presence comes from controllable physical anchors: arriving calmly at the lectern, planting feet evenly, breathing deeply before speaking, and using plain, direct phrasing instead of apologetic caveats.',
    demonstrationCue: {
      setting: 'Approaching the lectern or turning on camera before a presentation',
      observablePattern: 'Walk deliberately → plant feet → pause briefly facing audience → open cleanly.',
      timingNote: 'Use a steady, slightly slower pace for the first 30 seconds.',
      focusPoints: ['Still grounded stance', 'Direct opening phrasing', 'Controlled exhale before speaking'],
      visualMode: 'spatial',
    },
    appropriateUse: [
      'Replacing "Sorry I’m nervous" with a calm opening question or crisp fact.',
      'Taking a quiet pause to reset if you momentarily lose your place.',
    ],
    inappropriateUse: [
      'Rocking back and forth, shifting weight rapidly, or starting speaking while walking in.',
      'Minimizing your expertise before presenting well-researched work.',
    ],
    practiceActivity: {
      title: 'Grounded Opening Rehearsal',
      durationMinutes: 5,
      instructions:
        'Record or rehearse only your walk-up and first three sentences. Repeat twice, focusing on keeping feet planted, shoulders level, and zero apologetic disclaimers.',
      observablePrompt: 'Verify your opening sentence is complete, direct, and slightly slower than casual chat.',
    },
    selfAssessment: [
      'I planted my stance cleanly before delivering my first word.',
      'I avoided unnecessary apologies or self-diminishing caveats.',
      'My opening pace felt steady and unhurried.',
    ],
  },
  {
    id: 'p-03',
    pathway: 'public-speaking',
    number: 3,
    title: 'Effective Body Language',
    subtitle: 'Aligning posture, orientation, and stillness with audience clarity',
    learningObjectives: [
      'Maintain an open, balanced posture facing the audience across speaking turns.',
      'Notice and reduce repetitive self-soothing movements such as pacing or cuff-pulling.',
    ],
    explanation:
      'Effective body language supports communication by removing distractions—not by claiming to broadcast secret personality traits or emotions. Open shoulders, grounded balance, and purposeful orientation keep attention on your message and make transitions visually clear.',
    demonstrationCue: {
      setting: 'Standing on stage, in a boardroom, or seated at a panel table',
      observablePattern: 'Face audience with relaxed spine; rotate torso slightly when referencing slides or co-panelists.',
      timingNote: 'Hold stillness for key statements; reserve movement for major structural transitions.',
      focusPoints: ['Open shoulders, uncrossed arms', 'Even balance on feet', 'Purposeful turns toward audience'],
      visualMode: 'spatial',
    },
    appropriateUse: [
      'Turning your torso cleanly toward a co-speaker while they respond on a panel.',
      'Standing calmly beside a lectern during a high-stakes conclusion.',
    ],
    inappropriateUse: [
      'Pacing aimlessly back and forth in a narrow groove regardless of content.',
      'Locking your arms rigidly in one frozen position or gripping the lectern edges tightly.',
    ],
    practiceActivity: {
      title: 'Stillness vs. Transition Check',
      durationMinutes: 6,
      instructions:
        'Deliver two core points aloud: stand completely still on Point 1, take two deliberate steps to a fresh spot during the transition sentence, and stop cleanly for Point 2.',
      observablePrompt: 'Notice how moving strictly between thoughts feels clearer than wandering continuously.',
    },
    selfAssessment: [
      'My posture remained open and balanced rather than rigidly tense or closed.',
      'I stayed grounded during core claims instead of pacing continuously.',
      'My torso stayed oriented toward the audience for key statements.',
    ],
  },
  {
    id: 'p-04',
    pathway: 'public-speaking',
    number: 4,
    title: 'Persuasive Gestures',
    subtitle: 'Reinforcing contrast, emphasis, and commitment with deliberate motion',
    learningObjectives: [
      'Use clean, well-scaled gestures matched to room size (compact on video, wider on stage).',
      'Synchronize gesture peaks precisely with stressed words rather than after the phrase.',
    ],
    explanation:
      'Persuasive gestures add clear visual punctuation to arguments. An open palm invites consideration; contrasting left/right positions highlight trade-offs; a measured downward hand mark emphasizes a core commitment. Gesture scale should always fit the distance to your audience.',
    demonstrationCue: {
      setting: 'Pitching a proposal, keynote argument, or persuasive briefing',
      observablePattern: 'Prepare movement on the phrase lead-in → hit clear mark on key word → release cleanly.',
      timingNote: 'Match gesture radius to venue: chest-width on camera, shoulder-plus in large halls.',
      focusPoints: ['Open non-threatening palms', 'No repetitive chopping', 'Clean return to neutral'],
      visualMode: 'gesture',
    },
    appropriateUse: [
      'Separating "status quo" and "proposed change" cleanly in opposing visual spaces.',
      'Scaling gestures gently within the camera frame during a virtual briefing.',
    ],
    inappropriateUse: [
      'Pointing directly at audience members repeatedly in a confrontational rhythm.',
      'Repeating the identical hand chop on every single clause regardless of emphasis.',
    ],
    practiceActivity: {
      title: 'Contrast & Emphasis Trio',
      durationMinutes: 5,
      instructions:
        'Pick one persuasive claim with a contrast ("Not X, but Y"). Rehearse placing X gently on one side, Y on the other, and releasing both hands cleanly as you pause.',
      observablePrompt: 'Verify gestures peak *with* the key nouns rather than repeating mechanically.',
    },
    selfAssessment: [
      'My gesture size matched the physical hall or camera framing.',
      'Key contrasts or commitments aligned naturally with purposeful hand placement.',
      'I avoided repetitive chopping or pointing toward the audience.',
    ],
  },
  {
    id: 'p-05',
    pathway: 'public-speaking',
    number: 5,
    title: 'Audience Engagement',
    subtitle: 'Turning passive listening into active mental and verbal participation',
    learningObjectives: [
      'Integrate purposeful audience checkpoints such as rhetorical prompts, polls, or show-of-hands.',
      'Tailor opening relevance directly to the audience’s context and priorities.',
    ],
    explanation:
      'Engagement does not require theatrical gimmicks. Audiences stay attentive when they recognize their own stakes early and are invited to think actively every few minutes—through a sharp question, a brief reflection pause, a live poll, or a relatable scenario.',
    demonstrationCue: {
      setting: 'Live conference hall, executive workshop, or online webinar',
      observablePattern: 'Relevance hook → brief active prompt every 5–7 minutes → synthesize what the room signalled.',
      timingNote: 'Give audiences 3 seconds to raise hands or type before interpreting the response.',
      focusPoints: ['Audience-first framing ("You")', 'Low-friction prompts', 'Acknowledge visible responses'],
      visualMode: 'interaction',
    },
    appropriateUse: [
      'Asking a quick show-of-hands poll at minute two to calibrate your examples.',
      'Inviting listeners to think silently of one recent example before revealing your framework.',
    ],
    inappropriateUse: [
      'Forcing awkward role-plays or shouting hype slogans that feel disconnected from audience goals.',
      'Ignoring chat responses or raised hands after explicitly inviting them.',
    ],
    practiceActivity: {
      title: 'Two-Minute Engagement Redesign',
      durationMinutes: 6,
      instructions:
        'Rewrite the opening two minutes of a presentation so it names one concrete challenge facing the audience and includes one effortless reflection or poll question.',
      observablePrompt: 'Check that your prompt connects directly to your main message.',
    },
    selfAssessment: [
      'My opening clearly addressed why the topic matters to this specific audience.',
      'I included meaningful low-friction checkpoints rather than lecturing uninterrupted.',
      'I visibly acknowledged audience responses when invited.',
    ],
  },
  {
    id: 'p-06',
    pathway: 'public-speaking',
    number: 6,
    title: 'Voice Projection',
    subtitle: 'Reaching the room cleanly with resonant breath support and clarity',
    learningObjectives: [
      'Use steady diaphragmatic breath support so sound carries effortlessly without throat strain.',
      'Check microphone placement and room acoustics before presenting.',
    ],
    explanation:
      'Projection is controlled resonance and articulation, not shouting. When you support speech with calm lower-rib breathing and clean consonant endings, your voice stays clear, audible, and sustainable across an entire keynote or full-day event.',
    demonstrationCue: {
      setting: 'Large hall with or without microphone, or open briefing room',
      observablePattern: 'Stand tall without locking knees → inhale quietly → direct sound calmly toward the back third.',
      timingNote: 'Do a brief acoustic or mic check prior to audience arrival when possible.',
      focusPoints: ['Uncompressed neck/jaw', 'Crisp final consonants', 'Consistent mic distance'],
      visualMode: 'vocal',
    },
    appropriateUse: [
      'Testing a handheld or lapel mic position before your talk to avoid volume spikes when turning your head.',
      'Projecting effortlessly to the back row of an unamplified room by slowing slightly and articulating clearly.',
    ],
    inappropriateUse: [
      'Swinging a handheld microphone away from your mouth mid-sentence.',
      'Forcing loud volume from a tight throat instead of breathing low and opening articulation.',
    ],
    practiceActivity: {
      title: 'Back-Row Articulation Test',
      durationMinutes: 5,
      instructions:
        'Stand at least three meters from a wall or empty chair row. Speak three crisp sentences aimed at that distance without shouting—focus purely on breath support and clear word endings.',
      observablePrompt: 'Notice whether your throat remains relaxed while clarity improves.',
    },
    selfAssessment: [
      'I maintained steady breath support without rushing or raising pitch from strain.',
      'Final syllables and technical words stayed crisp and audible.',
      'My microphone distance or room projection stayed consistent throughout.',
    ],
  },
  {
    id: 'p-07',
    pathway: 'public-speaking',
    number: 7,
    title: 'Storytelling',
    subtitle: 'Crafting focused narratives that illuminate evidence and inspire action',
    learningObjectives: [
      'Structure persuasive stories around a relatable protagonist, obstacle, shift, and insight.',
      'Balance narrative vividness with factual accuracy and concise runtime.',
    ],
    explanation:
      'Data informs analysis; stories make stakes memorable. Effective public-speaking stories stay disciplined: drop listeners straight into a concrete moment, let the tension breathe with a short pause, show the turning decision, and link cleanly to the broader argument.',
    demonstrationCue: {
      setting: 'Opening keynote hook, pitch proof point, or closing inspiration',
      observablePattern: 'Moment in time → Challenge → Turning Decision → Universal Takeaway.',
      timingNote: 'Pause softly right after the turning line to let the insight land.',
      focusPoints: ['Drop unnecessary backstory', 'Present concrete details', 'Bridge explicitly to your thesis'],
      visualMode: 'rhythm',
    },
    appropriateUse: [
      'Opening a conference talk with a sharp 75-second field incident before introducing research findings.',
      'Pairing one human example directly alongside a key aggregate statistic.',
    ],
    inappropriateUse: [
      'Stretching a minor anecdote past four minutes until the audience loses sight of the talk’s thesis.',
      'Dramatizing or inventing details that misrepresent factual outcomes.',
    ],
    practiceActivity: {
      title: 'Cut Half the Backstory',
      durationMinutes: 8,
      instructions:
        'Write a short story you might use in a talk. Delete the first two setup sentences and open directly on the moment of tension. Time your spoken delivery to stay under 90 seconds.',
      observablePrompt: 'Verify your final sentence ties straight back to your core persuasive claim.',
    },
    selfAssessment: [
      'The story entered the action quickly without excess preamble.',
      'Vocal pace and pauses underscored the turning point cleanly.',
      'The ending connected explicitly to my talk’s main message.',
    ],
  },
  {
    id: 'p-08',
    pathway: 'public-speaking',
    number: 8,
    title: 'Conference Presentations',
    subtitle: 'Translating rigorous work into clear, timed visual briefings',
    learningObjectives: [
      'Keep slide visuals uncluttered so spoken delivery carries the narrative.',
      'Respect strict conference time limits with planned checkpoint markers.',
    ],
    explanation:
      'Conference audiences absorb dozens of talks in a day. The strongest presenters treat slides as visual anchors—one clear takeaway headline and a clean graphic per slide—while delivering tight spoken narration anchored by exact minute markers.',
    demonstrationCue: {
      setting: 'Academic symposium, industry summit, or panel talk',
      observablePattern: 'Time-budgeted deck: Context (15%) → Core Method/Work (30%) → Findings (40%) → Implications (15%).',
      timingNote: 'Prepare one "cut slide" strategy if the moderator shortens your slot unexpectedly.',
      focusPoints: ['Minimal text per slide', 'Explicit chart read-through', 'Calm adherence to time signals'],
      visualMode: 'structure',
    },
    appropriateUse: [
      'Naming the axes and key trend directly when showing a complex research chart.',
      'Reserving time gracefully for moderator Q&A rather than rushing 12 slides at the buzzer.',
    ],
    inappropriateUse: [
      'Reading dense paragraphs word-for-word off text-heavy slides.',
      'Overrunning the moderator’s "1 minute remaining" signal by continuing into new sections.',
    ],
    practiceActivity: {
      title: 'Checkpoint Time Map',
      durationMinutes: 7,
      instructions:
        'Divide a 10-minute presentation into three time checkpoints (Minute 2, Minute 6, Minute 8.5). Identify one optional detail you can trim instantly if running 60 seconds behind.',
      observablePrompt: 'Practise narrating one complex chart in two concise sentences without reading labels verbatim.',
    },
    selfAssessment: [
      'My slides served as visual anchors rather than full reading scripts.',
      'I narrated charts clearly before stating conclusions.',
      'I built realistic time checkpoints and honoured the session boundary.',
    ],
  },
  {
    id: 'p-09',
    pathway: 'public-speaking',
    number: 9,
    title: 'Business Pitches',
    subtitle: 'Communicating problem, value, proof, and ask with crisp precision',
    learningObjectives: [
      'Frame a clear problem-solution-evidence-ask arc tailored to decision-makers.',
      'Differentiate headline value from detailed backup information reserved for Q&A.',
    ],
    explanation:
      'Decision-makers listen for relevance, credibility, and a concrete next step. Strong pitches avoid hype adjectives and instead deliver plain specifics: what problem costs time or value, how your solution works, credible early proof, and exactly what you are asking for today.',
    demonstrationCue: {
      setting: 'Executive committee, investor meeting, or client proposal',
      observablePattern: 'Problem → Solution → Evidence/Traction → Feasibility → Specific Next Step.',
      timingNote: 'Lead with the core outcome before explaining technical mechanics.',
      focusPoints: ['Plain concrete nouns', 'No exaggerated claims', 'Single unmistakable ask'],
      visualMode: 'structure',
    },
    appropriateUse: [
      'Quantifying a verified baseline metric honestly and distinguishing projections from actuals.',
      'Ending with one concrete, time-bound decision request.',
    ],
    inappropriateUse: [
      'Burying the value proposition under jargon or a ten-minute company history.',
      'Presenting unrealistic claims without transparent assumptions or risks.',
    ],
    practiceActivity: {
      title: '90-Second Executive Pitch',
      durationMinutes: 8,
      instructions:
        'Deliver a concise pitch strictly in five sentences: (1) Problem, (2) Who experiences it, (3) Your approach, (4) Current proof/basis, (5) Concrete ask.',
      observablePrompt: 'Check that every adjective could be backed by verifiable evidence if challenged.',
    },
    selfAssessment: [
      'The problem and audience stakes were unmistakable in the first 20 seconds.',
      'Evidence and assumptions were stated plainly without exaggeration.',
      'My closing request was specific and actionable.',
    ],
  },
  {
    id: 'p-10',
    pathway: 'public-speaking',
    number: 10,
    title: 'Negotiation',
    subtitle: 'Using measured tone, active listening, and silence constructively',
    learningObjectives: [
      'Communicate priorities and boundaries calmly using clear, non-reactive phrasing.',
      'Use brief post-proposal silence to invite thoughtful response instead of over-explaining.',
    ],
    explanation:
      'Persuasive negotiation depends on visible steadiness and disciplined listening. Paraphrasing the other party’s constraints before stating your proposal signals clarity and builds workable ground; leaving brief silence after stating terms prevents anxious self-concession.',
    demonstrationCue: {
      setting: 'Contract discussion, budget approval, or collaborative partnership meeting',
      observablePattern: 'Listen fully → summarize their priority accurately → state clear proposal → pause silently.',
      timingNote: 'Hold 3–4 seconds of calm silence after naming a key term or trade-off.',
      focusPoints: ['Even unhurried vocal tempo', 'Objective "we / options" phrasing', 'Pause after key proposals'],
      visualMode: 'rhythm',
    },
    appropriateUse: [
      'Confirming understanding aloud: "If I heard you right, timeline certainty matters most to your team."',
      'Offering two structured options tied to explicit trade-offs rather than one rigid ultimatum.',
    ],
    inappropriateUse: [
      'Speaking rapidly to fill silence right after putting forward your proposal.',
      'Interrupting or reacting sharply with defensiveness when another constraint is raised.',
    ],
    practiceActivity: {
      title: 'State & Hold Exercise',
      durationMinutes: 6,
      instructions:
        'Practise stating one clear boundary or proposal sentence aloud ("Given the scope, delivery requires six weeks at this quality standard"), then hold complete silence for five full seconds.',
      observablePrompt: 'Avoid softening the sentence with nervous filler right afterward.',
    },
    selfAssessment: [
      'I restated the other party’s key priority accurately before proposing.',
      'My tone stayed steady and collaborative when discussing trade-offs.',
      'I paused calmly after presenting key proposals instead of over-talking.',
    ],
  },
  {
    id: 'p-11',
    pathway: 'public-speaking',
    number: 11,
    title: 'Handling Objections',
    subtitle: 'Acknowledging concerns calmly and responding with evidence and options',
    learningObjectives: [
      'Apply a calm Acknowledge → Clarify → Address → Confirm sequence when hearing objections.',
      'Separate factual misconceptions from legitimate priority or risk concerns.',
    ],
    explanation:
      'Objections often carry useful diagnostic information about risk, timing, or scope. Dismissing them prematurely triggers resistance; walking through a composed four-step response turns friction into constructive problem-solving.',
    demonstrationCue: {
      setting: 'Board review, client meeting, or stakeholder consultation',
      observablePattern: 'Pause → Acknowledge concern plainly → Clarify root issue → Respond factually → Check alignment.',
      timingNote: 'Avoid interrupting even if you recognize the objection halfway through.',
      focusPoints: ['Steady listening posture', 'No defensive rebuttal tone', 'Direct answer with clear scope'],
      visualMode: 'interaction',
    },
    appropriateUse: [
      'Asking "Is the main concern upfront cost or ongoing maintenance time?" before answering.',
      'Thanking the speaker neutrally for flagging a legitimate operational constraint.',
    ],
    inappropriateUse: [
      'Jumping straight into "Actually, you’re mistaken…" before finishing listening.',
      'Dodging the concern entirely with generic optimism.',
    ],
    practiceActivity: {
      title: 'Four-Step Objection Drill',
      durationMinutes: 7,
      instructions:
        'Pick one real objection you face often. Draft and speak one short line for each step: Acknowledge, Clarify, Address with fact, Confirm next step.',
      observablePrompt: 'Check that your voice remains calm and matter-of-fact on every line.',
    },
    selfAssessment: [
      'I allowed the speaker to finish fully before answering.',
      'I clarified the specific underlying concern before giving a solution.',
      'My answer stayed factual, calm, and respectful.',
    ],
  },
  {
    id: 'p-12',
    pathway: 'public-speaking',
    number: 12,
    title: 'Answering Difficult Questions',
    subtitle: 'Responding concisely under pressure with composure and intellectual honesty',
    learningObjectives: [
      'Use a brief framing pause and lead with a direct answer before adding supporting detail.',
      'Handle hostile, loaded, or unknown questions transparently without rambling.',
    ],
    explanation:
      'Live Q&A reveals poise clearly. When faced with a tough question, pause for two seconds, optionally paraphrase it briefly for the room, deliver your clearest direct answer first, give one supporting reason, and stop cleanly—no defensive circling.',
    demonstrationCue: {
      setting: 'Open conference Q&A, thesis defense, or press briefing',
      observablePattern: 'Pause → Reframe neutrally (if needed) → Direct Answer → 1 Proof Point → Stop.',
      timingNote: 'Target 30–60 seconds per answer so Q&A remains crisp and fair.',
      focusPoints: ['Orient answers to the full room', 'Neutral reframe of loaded wording', 'Honest "I will verify" option'],
      visualMode: 'interaction',
    },
    appropriateUse: [
      'Bridging from a loaded premise back to the verifiable evidence cleanly.',
      'Stating honestly what falls outside current data rather than guessing.',
    ],
    inappropriateUse: [
      'Talking for four meandering minutes to avoid stating a direct "yes," "no," or "not yet."',
      'Addressing only the questioner in a tense stare while ignoring the rest of the room.',
    ],
    practiceActivity: {
      title: 'The 45-Second Direct Answer',
      durationMinutes: 6,
      instructions:
        'Write down the hardest question an audience could ask about your work. Practise pausing two silent seconds, stating the direct answer in sentence one, supporting it in two sentences, and stopping cleanly.',
      observablePrompt: 'Notice whether your final sentence lands firmly with downward intonation.',
    },
    selfAssessment: [
      'I paused briefly to compose my response before speaking.',
      'I gave a clear direct answer early instead of burying it.',
      'I addressed the whole room calmly and closed concisely.',
    ],
  },
  {
    id: 'p-13',
    pathway: 'public-speaking',
    number: 13,
    title: 'Managing Stage Anxiety',
    subtitle: 'Using controllable physical and preparation routines to steady delivery',
    learningObjectives: [
      'Apply practical pre-talk grounding routines (breathing cadence, opening rehearsal, physical reset).',
      'Maintain steady observable pacing even when experiencing heightened adrenaline.',
    ],
    explanation:
      'Elevated adrenaline before high-stakes speaking is ordinary—it accelerates heart rate and speaking tempo. Because you cannot switch adrenaline off by willpower, reliable speakers lean on observable physical regulators: slower exhalations, deliberate stance, and thoroughly rehearsed opening lines.',
    demonstrationCue: {
      setting: 'Final 5 minutes backstage or immediately before starting a talk',
      observablePattern: 'Box or extended exhale (4 sec in / 6 sec out) → relax shoulders → rehearse opening line silently.',
      timingNote: 'Deliberately cut your opening speaking speed by ~15% for the first minute.',
      focusPoints: ['Long steady exhales', 'Grounded feet before speaking', 'Over-learned opening 30 seconds'],
      visualMode: 'rhythm',
    },
    appropriateUse: [
      'Taking a sip of room-temperature water and a calm silent pause before beginning.',
      'Focusing outward on what the audience needs to understand rather than self-monitoring perfection.',
    ],
    inappropriateUse: [
      'Reading an entire script frantically word-for-word backstage right up until walking on.',
      'Rushing straight into your slides while short of breath.',
    ],
    practiceActivity: {
      title: 'Pre-Talk Reset Routine',
      durationMinutes: 5,
      instructions:
        'Run three cycles of slow extended exhalations (inhale 4 seconds, exhale 6 seconds), drop your shoulders, plant your feet, and speak your opening 20 seconds at a deliberately calm pace.',
      observablePrompt: 'Track whether your breath remained steady through the entire opening sentence.',
    },
    selfAssessment: [
      'I used a physical breathing and stance reset before beginning.',
      'My opening 30 seconds were thoroughly rehearsed so I could start calmly.',
      'I regulated speaking speed consciously rather than accelerating.',
    ],
  },
  {
    id: 'p-14',
    pathway: 'public-speaking',
    number: 14,
    title: 'Professional Communication',
    subtitle: 'Adapting tone, structure, and respect across multicultural and formal contexts',
    learningObjectives: [
      'Match formality, directness, terminology, and pacing to audience culture and purpose.',
      'Communicate clearly and concisely across live rooms, panels, and remote video meetings.',
    ],
    explanation:
      'Professional credibility grows from consistent clarity and contextual respect: honoring time limits, choosing inclusive language free of insider exclusions, adapting pace for multilingual audiences, and pairing spoken messages with clean written follow-ups.',
    demonstrationCue: {
      setting: 'Cross-functional meetings, international panels, or remote executive calls',
      observablePattern: 'State purpose early → define acronyms on first use → verify shared next steps at close.',
      timingNote: 'End meetings 2 minutes early when possible to confirm owners and deadlines.',
      focusPoints: ['Plain global vocabulary', 'Respect shared speaking turns', 'Clear camera framing remotely'],
      visualMode: 'vocal',
    },
    appropriateUse: [
      'Defining discipline-specific acronyms briefly when speaking to interdisciplinary audiences.',
      'Framing your webcam cleanly at eye level with uncluttered lighting during remote calls.',
    ],
    inappropriateUse: [
      'Relying heavily on untranslatable idioms or rapid slang with multilingual audiences.',
      'Monopolizing a panel slot or cutting off colleagues mid-sentence.',
    ],
    practiceActivity: {
      title: 'Audience-Adaptation Pass',
      durationMinutes: 6,
      instructions:
        'Take one technical briefing summary. Remove all unexplained acronyms and idioms, then add a single closing sentence naming who does what next and by when.',
      observablePrompt: 'Check that the message reads clearly for an international colleague hearing it once.',
    },
    selfAssessment: [
      'I avoided unexplained jargon or idioms that could exclude parts of the audience.',
      'I honoured time boundaries and shared speaking space respectfully.',
      'My closing summarized concrete next steps clearly.',
    ],
  },
];

export const ALL_PRESENCE_MODULES: Record<'teaching' | 'public-speaking', PresenceModule[]> = {
  teaching: TEACHING_MODULES,
  'public-speaking': PUBLIC_SPEAKING_MODULES,
};
