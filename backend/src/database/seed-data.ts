/**
 * Initial content, lifted verbatim from the approved static design so the
 * dynamic build renders identically on a fresh database.
 */

export const SERVICE_SEED = [
  {
    slug: 'prescription-filling-transfers',
    name: 'Prescription filling & transfers',
    tag: 'Prescriptions',
    shortDescription:
      'New prescriptions, ongoing medications, and transfers from another pharmacy.',
    body: 'Bring in a paper prescription, have your prescriber send one over, or ask us to move your medications from another pharmacy. We handle the paperwork and the phone calls.',
    benefit: 'One pharmacy that has your full medication list, so nothing gets missed.',
    photoLabel: 'Prescription being filled at the counter',
    pendingNote: 'To confirm — accepted prescription types',
    isCore: true,
    details: [
      'Transfers: give us the pharmacy name and the medication, and we contact them for you.',
      'If a prescription needs prescriber approval or clarification, we follow up with their office.',
    ],
  },
  {
    slug: 'refills',
    name: 'Refills',
    tag: 'Refills',
    shortDescription: 'Request online or by phone; we call you back to confirm timing.',
    body: 'Send a refill request through this site or call the pharmacy. We check your record, contact your prescriber if a new authorization is needed, and let you know when it is ready.',
    benefit: 'No waiting on hold to find out whether a refill is available.',
    photoLabel: 'Patient picking up a refill',
    pendingNote: 'To confirm — turnaround time',
    isCore: false,
    details: [
      'Requests are reviewed during pharmacy hours, not automatically.',
      'A submitted request is not a guarantee the medication is in stock or authorized.',
    ],
  },
  {
    slug: 'medication-consultations',
    name: 'Medication consultations',
    tag: 'Pharmacist time',
    shortDescription: 'Sit down with a pharmacist to go through what you are taking and why.',
    body: 'Ask about side effects, interactions, timing, or what to do about a dose you missed. Helpful when you have started something new, come home from the hospital, or are taking several medications at once.',
    benefit: 'Fewer surprises, and a clear plan you can actually follow.',
    photoLabel: 'Pharmacist consultation, seated',
    pendingNote: 'To confirm — appointments needed or walk-in',
    isCore: false,
    details: [
      'Bring your current medications or a list, including over-the-counter products and supplements.',
      'Caregivers are welcome to join with the patient\u2019s permission.',
    ],
  },
  {
    slug: 'local-delivery',
    name: 'Local delivery',
    tag: 'Delivery',
    shortDescription: 'Prescriptions brought to your door in our delivery area.',
    body: 'If getting to the pharmacy is hard, we can bring your prescription to you. Ask us whether your address is in our delivery area and how to arrange it.',
    benefit: 'Medication keeps arriving even when a trip out is not possible.',
    photoLabel: 'Delivery handoff at a front door',
    pendingNote: 'To confirm — delivery area, days & fees',
    isCore: false,
    details: ['Ask the pharmacy about the delivery area, schedule, and any conditions.'],
  },
  {
    slug: 'medication-synchronization',
    name: 'Medication synchronization',
    tag: 'Med sync',
    shortDescription: 'Line up your regular medications so they are ready on the same day.',
    body: 'Instead of separate trips through the month, we work to align your ongoing prescriptions to one pickup date and check in with you before it.',
    benefit: 'One trip a month instead of four, and fewer missed doses.',
    photoLabel: 'Monthly medications organised on the counter',
    pendingNote: 'To confirm — eligible medications',
    isCore: false,
    details: [
      'Works best for maintenance medications taken on a regular schedule.',
      'We review the list with you before each cycle so changes get picked up.',
    ],
  },
  {
    slug: 'medicare-insurance-help',
    name: 'Medicare & insurance help',
    tag: 'Coverage',
    shortDescription: 'Help understanding what your plan covers at the counter.',
    body: 'Insurance and Medicare plans are confusing. We can look at how your prescription is processing, explain what your plan is telling us, and talk through options with you if a medication is not covered.',
    benefit: 'You find out about a coverage problem from a person, not a surprise price.',
    photoLabel: 'Staff member helping with paperwork',
    pendingNote: 'To confirm — accepted insurance plans',
    isCore: false,
    details: [
      'We can explain what your plan reports back to us and what it means for your cost.',
      'We cannot change plan decisions, but we can help you and your prescriber respond to them.',
    ],
  },
];

export const FAQ_SEED = [
  {
    category: 'Refills',
    question: 'How do I request a refill?',
    answer:
      'Use the refill request form on this site, or call the pharmacy during opening hours. Have the medication name or the Rx number from your label handy.',
    pendingNote: null,
  },
  {
    category: 'Refills',
    question: 'How long does a refill take?',
    answer:
      'It depends on the medication, whether your prescriber needs to authorize a new fill, and stock. We confirm timing when we call you back.',
    pendingNote: 'To confirm — typical timing',
  },
  {
    category: 'Refills',
    question: 'What if I have no refills left?',
    answer:
      'Send the request anyway. We contact your prescriber\u2019s office for a new authorization and let you know what they say.',
    pendingNote: null,
  },
  {
    category: 'Hours & pickup',
    question: 'When are you open?',
    answer:
      'Opening hours are listed on the Contact page and in the footer of every page. Holiday hours can differ, so call ahead if you are unsure.',
    pendingNote: 'To confirm — opening hours',
  },
  {
    category: 'Hours & pickup',
    question: 'Can someone else pick up my prescription?',
    answer:
      'Usually yes. Let us know who to expect, and ask them to bring their own ID. Some medications have extra requirements we will explain when you request them.',
    pendingNote: null,
  },
  {
    category: 'Delivery',
    question: 'Do you deliver?',
    answer:
      'Yes, we offer local delivery. Ask us whether your address is in our delivery area and how to set it up.',
    pendingNote: 'To confirm — area, days & fees',
  },
  {
    category: 'Insurance',
    question: 'Do you take my insurance?',
    answer:
      'We can check how your prescription processes under your plan and explain what your plan tells us. Bring or send your insurance card details and we will look.',
    pendingNote: 'To confirm — accepted plans',
  },
  {
    category: 'Insurance',
    question: 'My medication is not covered. What now?',
    answer:
      'Talk to us. We can explain what the plan reported, and work with your prescriber on alternatives that may be covered.',
    pendingNote: null,
  },
  {
    category: 'Services',
    question: 'Can I transfer my prescriptions from another pharmacy?',
    answer:
      'Yes. Give us the other pharmacy\u2019s name and the medications you want moved, and we handle the transfer request.',
    pendingNote: null,
  },
  {
    category: 'Services',
    question: 'Can a pharmacist review everything I take?',
    answer:
      'Yes — that is what a medication consultation is for. Bring your medications or a list, including over-the-counter products and supplements.',
    pendingNote: null,
  },
  {
    category: 'General',
    question: 'Is it safe to send medical details through this website?',
    answer:
      'Please do not. The forms on this site are for basic contact and refill requests so we can call you back. They are not a secure medical messaging system. Share private health details by phone or at the counter.',
    pendingNote: null,
  },
  {
    category: 'General',
    question: 'What should I do in an emergency?',
    answer:
      'Call 911 or go to the nearest emergency department. The pharmacy is not an emergency service.',
    pendingNote: null,
  },
];

export const RESOURCE_SEED = [
  {
    category: 'Medication education',
    title: 'MedlinePlus drug information',
    blurb:
      'Plain-language pages on prescription and over-the-counter medications, from the National Library of Medicine.',
    source: 'medlineplus.gov',
    href: 'https://medlineplus.gov/druginformation.html',
    isFeatured: true,
  },
  {
    category: 'Medication education',
    title: 'DailyMed label lookup',
    blurb:
      'The official, current labeling for a specific medication — exactly what the manufacturer submitted.',
    source: 'dailymed.nlm.nih.gov',
    href: 'https://dailymed.nlm.nih.gov/',
    isFeatured: false,
  },
  {
    category: 'Medication education',
    title: 'FDA information for patients',
    blurb: 'Drug safety communications, recalls, and guidance on taking medications safely.',
    source: 'fda.gov',
    href: 'https://www.fda.gov/drugs/information-consumers-and-patients-drugs',
    isFeatured: false,
  },
  {
    category: 'Preventive health',
    title: 'Vaccines and immunization schedules',
    blurb: 'Which vaccines are recommended at which ages, for children and adults.',
    source: 'cdc.gov',
    href: 'https://www.cdc.gov/vaccines/',
    isFeatured: true,
  },
  {
    category: 'Preventive health',
    title: 'Recommended preventive screenings',
    blurb: 'Checklists of screenings and preventive steps by age and sex.',
    source: 'health.gov',
    href: 'https://health.gov/myhealthfinder',
    isFeatured: false,
  },
  {
    category: 'General health',
    title: 'MedlinePlus health topics',
    blurb: 'Reliable overviews of conditions and symptoms, without the ads and guesswork.',
    source: 'medlineplus.gov',
    href: 'https://medlineplus.gov/healthtopics.html',
    isFeatured: false,
  },
  {
    category: 'General health',
    title: 'Seasonal flu information',
    blurb: 'What is circulating, who is at higher risk, and how to reduce spread.',
    source: 'cdc.gov',
    href: 'https://www.cdc.gov/flu/',
    isFeatured: false,
  },
  {
    category: 'Local',
    title: 'Louisville Metro public health',
    blurb:
      'Local health department programs, clinics, and public health notices for Louisville and Jefferson County.',
    source: 'louisvilleky.gov',
    href: 'https://louisvilleky.gov/government/health-wellness',
    isFeatured: false,
  },
];

export const ARTICLE_SEED = [
  {
    category: 'Medication education',
    title: 'Reading your prescription label',
    blurb: 'What each line on the label means, and which parts matter most when you get home.',
  },
  {
    category: 'Medication education',
    title: 'What to do about a missed dose',
    blurb: 'General guidance and, more importantly, when to call us instead of guessing.',
  },
  {
    category: 'Preventive health',
    title: 'Getting the most from a medication review',
    blurb: 'How to prepare, what to bring, and the questions worth asking.',
  },
  {
    category: 'General health',
    title: 'Managing several medications at once',
    blurb: 'Practical routines for keeping a multi-medication schedule straight.',
  },
];

export const TEAM_SEED = [
  { photoLabel: 'Staff portrait 1' },
  { photoLabel: 'Staff portrait 2' },
  { photoLabel: 'Staff portrait 3' },
  { photoLabel: 'Staff portrait 4' },
];

export const HOURS_SEED = [
  { days: 'Mon – Fri', time: 'To confirm' },
  { days: 'Saturday', time: 'To confirm' },
  { days: 'Sunday', time: 'To confirm' },
];

export const CONTACT_METHOD_SEED = [
  { label: 'Phone call', isDefault: true },
  { label: 'Text message', isDefault: false },
  { label: 'Email', isDefault: false },
];
