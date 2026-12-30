import type { PresenceModule } from '../types/presence.ts';

export const TEACHING_MODULES: PresenceModule[] = [
  {
    id: 't-01',
    pathway: 'teaching',
    number: 1,
    title: 'Classroom Presence',
    subtitle: 'Establishing calm, attentive readiness from the opening minute',
    learningObjectives: [
      'Adopt a balanced standing posture and unhurried opening routine before speaking.',
      'Signal focus and psychological readiness through steady stillness and clear orientation.',
    ],
    explanation:
      'Classroom presence is the observable alignment of posture, spatial orientation, stillness, and attentiveness before and during instruction. Learners decide within the first minute whether the room feels organized and purposeful. Arriving centered—weight evenly distributed, shoulders relaxed, materials ready—anchors attention without raising your voice.',
    demonstrationCue: {
      setting: 'Front of seminar room or studio before greeting learners',
      observablePattern: 'Step into the teaching zone, pause for two full seconds facing the room, then begin speaking.',
      timingNote: 'Hold 2–3 seconds of composed stillness before your first sentence.',
      focusPoints: ['Even weight on both feet', 'Notes placed calmly within reach', 'Open orientation toward the full group'],
      visualMode: 'spatial',
    },
    appropriateUse: [
      'Pausing quietly at the front center to gather attention instead of talking over side conversations.',
      'Resetting posture cleanly when transitioning from whiteboard work back to whole-group explanation.',
    ],
    inappropriateUse: [
      'Speaking immediately while still unpacking slides, shuffling papers, or turning away toward a screen.',
      'Pacing continuously during key definitions when stillness would clarify importance.',
    ],
    practiceActivity: {
      title: 'The Quiet Three-Second Entry',
      durationMinutes: 5,
      instructions:
        'Stand at your teaching mark, place your materials down, take one silent breath, scan the room calmly across three zones, and deliver your opening welcome sentence.',
      observablePrompt: 'Notice whether your feet remain still and your first sentence starts at an unhurried pace.',
    },
    selfAssessment: [
      'I paused visibly before beginning my first sentence.',
      'My materials were ready so I did not speak while looking down or unpacking.',
      'My shoulders and stance appeared balanced and relaxed during the opening.',
    ],
  },
  {
    id: 't-02',
    pathway: 'teaching',
    number: 2,
    title: 'Trainer Positioning',
    subtitle: 'Using room geometry purposefully to support attention and participation',
    learningObjectives: [
      'Match physical position in the room to the instructional mode (explaining, listening, facilitating).',
      'Move deliberately between zones without blocking visuals or leaving corners unaddressed.',
    ],
    explanation:
      'Where you stand shapes what learners look at and who feels invited to contribute. Remaining fixed behind a lectern creates distance during discussion, while unpredictable wandering distracts from visual explanations. Intentional positioning pairs clear "anchor spots" (for instructions or key ideas) with proximity during group work.',
    demonstrationCue: {
      setting: 'Rectangular or semi-circular room with board/screen at front',
      observablePattern: 'Use three defined zones: presentation side, central instruction mark, and perimeter circulation path.',
      timingNote: 'Change position during transitions, not mid-sentence during complex explanations.',
      focusPoints: ['Stand to the side of the board when pointing', 'Avoid blocking sightlines', 'Rotate evenly across room halves'],
      visualMode: 'spatial',
    },
    appropriateUse: [
      'Stepping out from behind a podium to facilitate an open-floor seminar discussion.',
      'Standing slightly closer to quiet groups while remaining outside their personal comfort zone.',
    ],
    inappropriateUse: [
      'Standing directly in front of projected text or diagrams during an explanation.',
      'Addressing only the nearest table while keeping your back turned to the opposite row.',
    ],
    practiceActivity: {
      title: 'Three-Zone Teaching Map',
      durationMinutes: 8,
      instructions:
        'Sketch your actual teaching room. Mark Zone A (key instructions), Zone B (visual explanation), and Zone C (facilitated discussion). Rehearse moving calmly between zones only between ideas.',
      observablePrompt: 'Confirm you stay stationary while delivering core statements and walk only on transitions.',
    },
    selfAssessment: [
      'My position kept all visual slides and board work fully visible.',
      'I paused in one clear anchor spot when delivering key instructions.',
      'All seating zones received balanced proximity over the session.',
    ],
  },
  {
    id: 't-03',
    pathway: 'teaching',
    number: 3,
    title: 'Eye Contact',
    subtitle: 'Distributing visual attention across every section of the learning space',
    learningObjectives: [
      'Maintain steady, inclusive gaze distribution across left, center, and right seating zones.',
      'Complete key phrases while looking toward learners rather than slides or notes.',
    ],
    explanation:
      'In teaching, eye contact functions as an instructional feedback loop: it signals inclusion and lets you observe comprehension cues such as note-taking pace or raised hands. Rather than staring intently at a single individual, hold natural, brief gaze connections while moving smoothly across room sectors.',
    demonstrationCue: {
      setting: 'Whole-group lecture or interactive workshop',
      observablePattern: 'Divide the room into three or four visual zones and complete one thought per zone before shifting smoothly.',
      timingNote: 'Brief 2–4 second gaze connections per phrase prevent scanning nervously.',
      focusPoints: ['Look up before finishing key sentences', 'Include back rows and outer edges', 'Limit screen glances to quick checks'],
      visualMode: 'interaction',
    },
    appropriateUse: [
      'Glancing toward the back row periodically when asking if an example makes sense.',
      'Turning eyes toward a learner speaking from the side of the room and acknowledging them clearly.',
    ],
    inappropriateUse: [
      'Reading entire paragraphs aloud while staring continuously at your laptop or projected slides.',
      'Sweeping your eyes rapidly side to side without resting briefly on any section.',
    ],
    practiceActivity: {
      title: 'One Phrase, One Zone',
      durationMinutes: 6,
      instructions:
        'Deliver a two-minute explanation of a familiar concept. Assign each complete sentence to a different room zone (left, center, right, back), lifting your gaze before the final three words of each sentence.',
      observablePrompt: 'Check whether you avoided looking at your notes during transition phrases.',
    },
    selfAssessment: [
      'I addressed left, center, right, and back zones evenly.',
      'I spoke key conclusions facing learners rather than the board or screen.',
      'My gaze shifts were steady and matched sentence boundaries.',
    ],
  },
  {
    id: 't-04',
    pathway: 'teaching',
    number: 4,
    title: 'Facial Expression',
    subtitle: 'Aligning visible expression with clarity, warmth, and subject seriousness',
    learningObjectives: [
      'Match visible facial cues to the instructional tone of the moment (welcoming, analytical, reflective).',
      'Reduce unintended tension cues such as prolonged brow furrowing during routine explanations.',
    ],
    explanation:
      'Facial cues are visible signals that reinforce or contradict verbal messages. An approachable, neutral-to-warm resting expression encourages questions during check-ins, while calm focus fits complex or serious topics. This skill focuses strictly on visible congruence—not inferring learners’ inner emotions or honesty.',
    demonstrationCue: {
      setting: 'Greeting learners, checking comprehension, and discussing nuanced topics',
      observablePattern: 'Soften brow and open gaze slightly when inviting questions; hold neutral composure when presenting sensitive material.',
      timingNote: 'Allow brief natural expressions to mark transitions (curiosity on questions, calm focus on core rules).',
      focusPoints: ['Relaxed jaw during pauses', 'Attentive listening nod when learners speak', 'Congruent tone on serious topics'],
      visualMode: 'interaction',
    },
    appropriateUse: [
      'Offering a calm nod while listening fully to a learner’s tentative answer before responding.',
      'Shifting to a composed, steady expression when introducing academic integrity or safety rules.',
    ],
    inappropriateUse: [
      'Smiling broadly while giving critical safety warnings or announcing a serious error.',
      'Holding a tense, closed frown unintentionally while concentrating on a slide or listening to a question.',
    ],
    practiceActivity: {
      title: 'Tone-Expression Congruence Check',
      durationMinutes: 5,
      instructions:
        'Practise delivering three contrasting lines: (1) a welcoming opening, (2) a provocative analytical question, and (3) a clear safety/policy guideline. Observe how your brow and posture shift intentionally.',
      observablePrompt: 'Check that your expression supports each message rather than defaulting to tension.',
    },
    selfAssessment: [
      'My expression appeared approachable when inviting learner questions.',
      'I maintained visible attentiveness while learners were speaking.',
      'My facial tone matched the seriousness of policy or safety points.',
    ],
  },
  {
    id: 't-05',
    pathway: 'teaching',
    number: 5,
    title: 'Explanatory Gestures',
    subtitle: 'Making structure, scale, and sequence visible with purposeful hand movement',
    learningObjectives: [
      'Use open, clearly defined gestures to illustrate sequence, contrast, hierarchy, and proportion.',
      'Return hands calmly to a neutral resting zone between explanatory points.',
    ],
    explanation:
      'Explanatory gestures act as live visual annotations in space. When you enumerate steps on your fingers, compare two concepts using left and right space, or indicate upward/downward trends, you help learners map abstract relationships. Unrelated fidgeting or constant waving adds visual noise without meaning.',
    demonstrationCue: {
      setting: 'Explaining a process, contrast, timeline, or layered model',
      observablePattern: 'Frame gestures cleanly between waist and shoulder height inside the width of your torso.',
      timingNote: 'Hold each structural gesture momentarily on the key noun, then relax hands to neutral.',
      focusPoints: ['Consistent left-right spatial mapping', 'Visible open palms', 'Intentional stillness between points'],
      visualMode: 'gesture',
    },
    appropriateUse: [
      'Placing "Option A" on your left side and "Option B" on your right consistently during a comparison.',
      'Counting off three concise steps visibly while giving instructions.',
    ],
    inappropriateUse: [
      'Clicking a pen, adjusting cuffs, or gesturing continuously without tying movement to ideas.',
      'Keeping hands hidden in pockets or crossed tightly throughout an active explanation.',
    ],
    practiceActivity: {
      title: 'Three-Step Spatial Map',
      durationMinutes: 6,
      instructions:
        'Explain a three-part framework using one consistent gesture per part: step one on the left, step two centered, step three on the right. Return hands to neutral between segments.',
      observablePrompt: 'Confirm every movement clarified structure rather than repeating aimlessly.',
    },
    selfAssessment: [
      'My gestures reinforced sequence, comparison, or proportion.',
      'I returned my hands to a relaxed resting position between points.',
      'I avoided distracting fidgeting with pens, papers, or devices.',
    ],
  },
  {
    id: 't-06',
    pathway: 'teaching',
    number: 6,
    title: 'Voice and Intonation',
    subtitle: 'Using pitch variation, articulation, and volume control to clarify meaning',
    learningObjectives: [
      'Vary pitch, stress, and volume intentionally to highlight definitions, transitions, and examples.',
      'Articulate key technical terms distinctly at a comfortable listening volume.',
    ],
    explanation:
      'A monotone delivery flattens hierarchy so important conclusions sound identical to side remarks. Strategic vocal variation—slight downward cadence on decisive points, lifted curiosity on open questions, clear enunciation of unfamiliar terms—guides learner attention like typographic formatting guides a reader.',
    demonstrationCue: {
      setting: 'Explaining a core principle followed by an illustrative example',
      observablePattern: 'Emphasize the single key verb or noun in each sentence, then lower energy slightly for supporting details.',
      timingNote: 'Deliver unfamiliar terminology slightly slower with clean consonant endings.',
      focusPoints: ['Breath support from low ribs', 'Clear downward endings on statements', 'Audible back-row volume without shouting'],
      visualMode: 'vocal',
    },
    appropriateUse: [
      'Slowing down and articulating syllables cleanly when introducing a new academic term.',
      'Lowering volume slightly after a loud activity to draw quiet focus back to a key insight.',
    ],
    inappropriateUse: [
      'Ending declarative facts with rising pitch ("uptalk") so instructions sound uncertain.',
      'Maintaining maximum volume continuously until learners tune out vocal contrast.',
    ],
    practiceActivity: {
      title: 'Stress & Contrast Drill',
      durationMinutes: 7,
      instructions:
        'Take one paragraph from a lesson plan. Underline three key terms. Read it aloud twice: first flat, then varying pitch and volume strictly to separate headings, definitions, and examples.',
      observablePrompt: 'Listen for crisp endings on key terms and clear vocal distinction between main points and asides.',
    },
    selfAssessment: [
      'My volume stayed easily audible to the back of the room without straining.',
      'Key definitions stood out through clear stress and articulation.',
      'Statements ended decisively rather than drifting upward uncertainly.',
    ],
  },
  {
    id: 't-07',
    pathway: 'teaching',
    number: 7,
    title: 'Pauses and Speaking Rhythm',
    subtitle: 'Creating cognitive breathing room so learners can process and take notes',
    learningObjectives: [
      'Replace filler words with deliberate, silent pauses at transitions and after complex definitions.',
      'Modulate speaking tempo between brisk framing and slower analytical explanation.',
    ],
    explanation:
      'Speech without pauses floods working memory. Learners need short silences to decode terminology, jot down key phrases, and formulate questions. A calm 2-second pause before an essential takeaway signals importance far more reliably than saying "this is very important."',
    demonstrationCue: {
      setting: 'Delivering dense conceptual steps or posing a question to the group',
      observablePattern: 'State idea → hold 1–2 seconds of silence → check room → advance to next point.',
      timingNote: 'Use at least 3–5 seconds of silent wait time after posing an open question.',
      focusPoints: ['Close mouth softly during pauses', 'Avoid filler syllables ("um", "so")', 'Slow down on multi-step logic'],
      visualMode: 'rhythm',
    },
    appropriateUse: [
      'Pausing silently for 4–5 seconds after asking a thoughtful question so multiple learners can think.',
      'Inserting brief micro-pauses between numbered instructions so learners can record steps.',
    ],
    inappropriateUse: [
      'Rushing straight into answering your own question after one second of silence.',
      'Filling every transition with repetitive verbal fillers instead of taking a silent breath.',
    ],
    practiceActivity: {
      title: 'Pause-Marked Script',
      durationMinutes: 6,
      instructions:
        'Mark four vertical slash lines (/) inside a 90-second explanation: one after the hook, one before the core term, one after a question, and one before the summary. Practise holding a silent breath at each mark.',
      observablePrompt: 'Count whether you completed all four pauses cleanly without adding filler words.',
    },
    selfAssessment: [
      'I paused silently at major transitions instead of using filler words.',
      'I waited at least three seconds after posing questions before speaking again.',
      'My pace slowed naturally during dense or unfamiliar concepts.',
    ],
  },
  {
    id: 't-08',
    pathway: 'teaching',
    number: 8,
    title: 'Giving Instructions',
    subtitle: 'Sequencing concise, actionable directions so tasks start smoothly',
    learningObjectives: [
      'Sequence task instructions in a logical order: goal, steps, grouping, timing, and expected output.',
      'Verify comprehension before learners disperse or begin working.',
    ],
    explanation:
      'Confusing activity starts waste valuable learning time and erode focus. Clear instructions separate *what* to do from *when* to move. Delivering directions first—before handing out worksheets or opening breakout rooms—keeps eyes and attention centered until every step is understood.',
    demonstrationCue: {
      setting: 'Transitioning from explanation to individual, pair, or group activity',
      observablePattern: 'Follow a 5-part cue: Purpose → Action Steps → Grouping → Time Limit → Output & Check.',
      timingNote: 'Keep live instructions under 60–90 seconds; display detailed reference steps on screen or handout.',
      focusPoints: ['Give instructions before distributing materials', 'Use numbered verbs', 'Confirm one concrete detail with learners'],
      visualMode: 'structure',
    },
    appropriateUse: [
      'Asking "How many minutes do we have, and what will each group share?" before starting the timer.',
      'Listing three numbered steps on the board while summarizing them verbally once.',
    ],
    inappropriateUse: [
      'Handing out complex sheets and immediately shouting changing instructions over rustling paper.',
      'Ending directions with "Any questions?" instead of checking a specific step.',
    ],
    practiceActivity: {
      title: 'Five-Part Instruction Script',
      durationMinutes: 7,
      instructions:
        'Rewrite instructions for one upcoming classroom task into five short lines: goal, numbered steps, grouping, exact duration, and deliverable. Read it aloud and time yourself.',
      observablePrompt: 'Aim for clarity in under 60 seconds with one specific comprehension-check question.',
    },
    selfAssessment: [
      'I stated the task goal, steps, grouping, timing, and deliverable clearly.',
      'I held material distribution until core instructions were complete.',
      'I checked understanding using a specific prompt rather than a generic "OK?".',
    ],
  },
  {
    id: 't-09',
    pathway: 'teaching',
    number: 9,
    title: 'Explaining Difficult Concepts',
    subtitle: 'Bridging abstract ideas with concrete anchors and clear chunking',
    learningObjectives: [
      'Break complex concepts into digestible layers moving from familiar examples to formal terminology.',
      'Explicitly signpost what learners should notice and identify common misconceptions.',
    ],
    explanation:
      'Subject experts often compress steps without noticing ("the curse of knowledge"). Effective explanations unpack hidden links: state the big picture briefly, connect to something concrete, introduce the formal term second, walk through one crisp example, and check where confusion usually arises.',
    demonstrationCue: {
      setting: 'Teaching a threshold concept, formula, or abstract theory',
      observablePattern: 'Anchor (concrete) → Name (term) → Mechanism (step-by-step) → Non-example (boundary).',
      timingNote: 'Pause after each chunk of 2–3 minutes for a brief verbal or visual check.',
      focusPoints: ['One new idea per visual step', 'State what the concept is NOT', 'Use consistent vocabulary'],
      visualMode: 'structure',
    },
    appropriateUse: [
      'Showing a simple everyday analogy first, then explicitly pointing out where the analogy stops fitting.',
      'Walking through both a valid example and a subtle misconception side by side.',
    ],
    inappropriateUse: [
      'Introducing five new technical terms inside one rapid sentence without defining them.',
      'Relying solely on a dense equation or slide without narrating each variable’s meaning.',
    ],
    practiceActivity: {
      title: 'The Four-Step Bridge',
      durationMinutes: 10,
      instructions:
        'Select one concept learners routinely find hard. Write a two-minute verbal explanation using four labeled beats: concrete anchor, formal name, mechanism, and one common misconception.',
      observablePrompt: 'Check that every technical term is explained in plain language on first mention.',
    },
    selfAssessment: [
      'I connected the concept to a concrete starting example before formal jargon.',
      'I broke the explanation into small, signposted chunks.',
      'I explicitly addressed at least one likely misconception or non-example.',
    ],
  },
  {
    id: 't-10',
    pathway: 'teaching',
    number: 10,
    title: 'Demonstration and Modelling',
    subtitle: 'Making expert thinking and procedural decisions visible step by step',
    learningObjectives: [
      'Pair physical or digital demonstration with brief "think-aloud" narration of decisions.',
      'Separate silent clean execution from annotated slow-motion breakdown when needed.',
    ],
    explanation:
      'Showing a finished result rarely teaches learners how to produce it. Modelling makes invisible reasoning audible: explain *why* you choose a step, what mistake you check for, and how you verify quality—without narrating trivial cursor clicks that distract from the logic.',
    demonstrationCue: {
      setting: 'Live software walkthrough, lab procedure, worked problem, or writing critique',
      observablePattern: 'Model once clearly → annotate decision points → invite learners to predict the next step.',
      timingNote: 'Pause briefly before critical steps so learners watch the action instead of only typing.',
      focusPoints: ['High visibility of hands/screen', 'Think aloud only key decisions', 'Check readiness before learners copy'],
      visualMode: 'gesture',
    },
    appropriateUse: [
      'Narrating how you check a calculation error aloud during a worked example.',
      'Asking learners "What should I verify before moving to step three?" mid-demonstration.',
    ],
    inappropriateUse: [
      'Completing a complex digital task at full expert speed while learners lose track on step two.',
      'Explaining what you do with your body facing the board while hiding the critical manipulation.',
    ],
    practiceActivity: {
      title: 'Decision-Point Think-Aloud',
      durationMinutes: 8,
      instructions:
        'Choose a 2-minute procedure (solving an equation, formatting a chart, or critiquing a paragraph). Rehearse naming the exact criterion behind three key choices as you demonstrate.',
      observablePrompt: 'Ensure your narration highlights *why* a step happens, not merely *what* you clicked.',
    },
    selfAssessment: [
      'Learners had a clear, unobstructed view of every key step.',
      'I articulated the reasoning behind critical decisions.',
      'My pace allowed learners to follow and predict the sequence.',
    ],
  },
  {
    id: 't-11',
    pathway: 'teaching',
    number: 11,
    title: 'Asking Questions',
    subtitle: 'Designing clear, single-focused prompts that invite reasoning',
    learningObjectives: [
      'Ask one focused, open or analytical question at a time rather than stacked double questions.',
      'Sequence questions from accessible entry prompts toward higher-order evaluation.',
    ],
    explanation:
      'Closed "Does everyone understand?" prompts rarely surface real gaps. Effective questioning invites observable thinking: start with a clear, single question, hold silent wait time, and use gentle follow-ups ("What evidence led you there?") to deepen reasoning across the room.',
    demonstrationCue: {
      setting: 'Checking comprehension, seminar discussion, or formative review',
      observablePattern: 'Ask once clearly → pause 3–5 seconds → invite response → ask one probing follow-up.',
      timingNote: 'Resist rephrasing the question immediately during the first 3 seconds of silence.',
      focusPoints: ['Avoid stacked questions', 'Prefer "how" and "why" prompts', 'Acknowledge reasoning neutrally'],
      visualMode: 'interaction',
    },
    appropriateUse: [
      'Using "Think-Pair-Share" before calling on volunteers for a challenging analytical prompt.',
      'Asking "Which assumption here would fail first in practice?" to move past memorization.',
    ],
    inappropriateUse: [
      'Asking three related questions in one breath so learners cannot tell which one to answer.',
      'Calling only on the first raised hand within one second every time.',
    ],
    practiceActivity: {
      title: 'Question Ladder Builder',
      durationMinutes: 7,
      instructions:
        'Draft three escalating questions for one lesson topic: (1) check foundational clarity, (2) apply to a brief scenario, (3) justify a trade-off. Trim each question to one single sentence.',
      observablePrompt: 'Verify every question contains only one question mark and no leading hint.',
    },
    selfAssessment: [
      'I asked one crisp question at a time instead of stacking prompts.',
      'My questions probed application or reasoning rather than yes/no recall.',
      'I allowed silent processing time before calling on or answering.',
    ],
  },
  {
    id: 't-12',
    pathway: 'teaching',
    number: 12,
    title: 'Managing Classroom Interaction',
    subtitle: 'Balancing participation across voices while maintaining shared focus',
    learningObjectives: [
      'Use equitable turn-taking cues to welcome quieter learners alongside frequent contributors.',
      'Bridge individual comments cleanly back to the whole group and learning objective.',
    ],
    explanation:
      'Skilled facilitation ensures a classroom conversation belongs to the whole cohort, not a dialogue between the instructor and two vocal participants. Clear verbal transitions, summarizing key points aloud for everyone, and structured pair discussions keep interaction inclusive and purposeful.',
    demonstrationCue: {
      setting: 'Whole-group debrief, seminar, or hybrid discussion',
      observablePattern: 'Invite → listen visibly → paraphrase concisely for the room → invite a contrasting view.',
      timingNote: 'Signal closing time clearly ("Two more comments before we synthesize").',
      focusPoints: ['Paraphrase back-row contributions', 'Maintain neutral acknowledgment', 'Protect time boundaries'],
      visualMode: 'interaction',
    },
    appropriateUse: [
      'Saying "Thank you—let’s hear from a table that hasn’t shared yet" with a calm, welcoming tone.',
      'Repeating a soft comment briefly so learners in the opposite corner can follow the reasoning.',
    ],
    inappropriateUse: [
      'Allowing one speaker to dominate while the rest of the room disengages.',
      'Turning your back on the class to converse privately with the front row during whole-group time.',
    ],
    practiceActivity: {
      title: 'Three Inclusive Bridge Phrases',
      durationMinutes: 5,
      instructions:
        'Prepare three natural facilitator lines: one to invite a quieter voice, one to summarize a long comment concisely, and one to park an off-topic point respectfully.',
      observablePrompt: 'Deliver each line with calm tone and steady gaze across the whole room.',
    },
    selfAssessment: [
      'I created structured opportunities for multiple voices to contribute.',
      'I summarized or amplified comments so the entire group could follow.',
      'I transitioned discussions smoothly back to the core objective.',
    ],
  },
  {
    id: 't-13',
    pathway: 'teaching',
    number: 13,
    title: 'Storytelling in Teaching',
    subtitle: 'Using concise, accurate narratives to anchor abstract concepts in memory',
    learningObjectives: [
      'Structure short teaching stories with a clear context, tension/problem, decision, and conceptual link.',
      'Keep examples disciplined and directly tied to the learning outcome.',
    ],
    explanation:
      'A well-placed 90-second case story gives learners a memorable mental frame for abstract principles. Unlike casual anecdotes, instructional storytelling ends by explicitly connecting back to the exact concept, decision rule, or misconception under study.',
    demonstrationCue: {
      setting: 'Opening a module or illustrating the real-world consequence of a theory',
      observablePattern: 'Context → Turning Point → Action/Outcome → Explicit Lesson Link.',
      timingNote: 'Target 60–120 seconds so narrative illuminates content without crowding practice time.',
      focusPoints: ['Concrete sensory detail', 'Clear vocal pace shift', 'Explicit conceptual takeaway line'],
      visualMode: 'rhythm',
    },
    appropriateUse: [
      'Sharing a brief real-world failure case to show why a verification checklist matters.',
      'Asking learners what they would decide right before revealing the turning point.',
    ],
    inappropriateUse: [
      'Telling meandering personal digressions that lack any stated link to the lesson objectives.',
      'Using stories that reveal identifiable sensitive learner or client details without consent.',
    ],
    practiceActivity: {
      title: '90-Second Case Arc',
      durationMinutes: 8,
      instructions:
        'Draft one brief teaching vignette in four sentences: setting, core complication, turning choice, and explicit link to your lesson concept. Read it aloud with a brief pause before the takeaway sentence.',
      observablePrompt: 'Confirm the story stays under two minutes and ends with a clear concept tie-in.',
    },
    selfAssessment: [
      'My narrative moved cleanly through context, tension, and explicit concept link.',
      'I maintained realistic timing without drifting off-topic.',
      'All examples respected privacy and instructional relevance.',
    ],
  },
  {
    id: 't-14',
    pathway: 'teaching',
    number: 14,
    title: 'Handling Classroom Situations',
    subtitle: 'Responding calmly and constructively to disruptions, errors, or uncertainty',
    learningObjectives: [
      'Use calm posture, steady lower vocal register, and clear boundaries during unexpected moments.',
      'Address mistakes, off-task noise, or unanswered questions transparently without defensiveness.',
    ],
    explanation:
      'Every educator encounters projector failures, side chatter, tense disagreements, or questions outside immediate recall. Composed delivery focuses on de-escalating with visible steadiness: pause, name the needed next step simply, preserve dignity for everyone involved, and resume momentum.',
    demonstrationCue: {
      setting: 'Managing side chatter, technical interruption, or unexpected disagreement',
      observablePattern: 'Stop briefly → hold calm gaze → state one neutral request or pivot → continue immediately.',
      timingNote: 'Allow 1–2 silent beats before responding so your first words are measured, not reactive.',
      focusPoints: ['Steady lower pitch', 'Brief neutral phrasing', 'Preserve learner dignity in public'],
      visualMode: 'spatial',
    },
    appropriateUse: [
      'Saying calmly "Let’s pause the sidebar so everyone can hear this step—thank you" and resuming smoothly.',
      'Acknowledging an unknown question honestly: "I want to verify that accurately; I’ll share the reference before next session."',
    ],
    inappropriateUse: [
      'Raising volume aggressively or using sarcasm to single out a distracted learner publicly.',
      'Improvising speculative facts when you do not know the answer instead of verifying.',
    ],
    practiceActivity: {
      title: 'Calm Pivot Rehearsal',
      durationMinutes: 6,
      instructions:
        'Practise a one-sentence calm response for three realistic moments: (1) slides freeze mid-lecture, (2) two learners talk loudly during instructions, and (3) a student challenges a claim with strong tone.',
      observablePrompt: 'Check that each response uses a neutral tone, slow pace, and clear next step.',
    },
    selfAssessment: [
      'I paused briefly before replying to an unexpected situation.',
      'My tone stayed steady, respectful, and free of sarcasm or defensiveness.',
      'I redirected attention smoothly back to the learning goal.',
    ],
  },
];
