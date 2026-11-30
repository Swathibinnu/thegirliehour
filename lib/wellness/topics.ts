export type WellnessTopic = {
  slug: string;
  title: string;
  description: string;
  introduction: string;
  sections: {
    heading: string;
    paragraphs: string[];
    points?: string[];
  }[];
};

export const wellnessTopics: WellnessTopic[] = [
  {
    slug: "pcos-hormonal-health",
    title: "PCOS & hormonal health",
    description: "Understand PCOS, symptoms, hormones and supportive everyday habits.",
    introduction:
      "Polycystic ovary syndrome (PCOS) is a common hormonal condition. People experience it differently, and a clinician can help assess symptoms and discuss care that fits their needs.",
    sections: [
      {
        heading: "What PCOS can involve",
        paragraphs: [
          "PCOS can affect ovulation and hormone levels. Some people notice changes to their periods, acne, or increased facial or body hair; others have different experiences. The name can be confusing: ovarian cysts are not required for everyone with PCOS.",
        ],
      },
      {
        heading: "Starting a conversation with a clinician",
        paragraphs: [
          "There is no single symptom that confirms PCOS. A healthcare professional may ask about your cycle and health history, assess symptoms, and recommend tests to understand what is happening and rule out other causes.",
        ],
        points: [
          "Write down changes in your cycle or symptoms and when they began.",
          "Ask what tests are being considered and what each one can tell you.",
          "Discuss goals that matter to you, including cycle changes, skin, fertility, or overall wellbeing.",
        ],
      },
      {
        heading: "Supportive everyday care",
        paragraphs: [
          "Regular meals, movement you enjoy, rest, and follow-up care can support general wellbeing. There is no one-size-fits-all PCOS diet or routine, and lifestyle changes are not a replacement for individualized medical advice.",
        ],
      },
    ],
  },
  {
    slug: "endometriosis-awareness",
    title: "Endometriosis awareness",
    description: "Learn about symptoms, diagnosis conversations, treatment options and support.",
    introduction:
      "Endometriosis is a long-term condition in which tissue similar to the lining of the uterus grows elsewhere in the body. Experiences vary, and severe or disruptive pain deserves to be taken seriously.",
    sections: [
      {
        heading: "Experiences can vary",
        paragraphs: [
          "Some people have painful periods, ongoing pelvic pain, pain during intimacy, or pain with bowel movements or urination, sometimes around their period. Others have different symptoms or no obvious symptoms. Pain severity does not always show how extensive the condition is.",
        ],
      },
      {
        heading: "Seeking assessment",
        paragraphs: [
          "If pain affects daily life, school, work, relationships, or sleep, consider speaking with a healthcare professional. Diagnosis can take time; keep notes about symptoms, timing, and what helps so you can describe your experience clearly.",
        ],
        points: [
          "Ask what may be causing your symptoms and what other conditions should be considered.",
          "Ask about the benefits, limits, and next steps for any proposed examination or imaging.",
          "Discuss options for symptom relief and when to follow up if symptoms continue.",
        ],
      },
      {
        heading: "Care and support",
        paragraphs: [
          "Care is individualized and may include symptom management, medication, or specialist assessment. You deserve clear explanations and a chance to discuss preferences. This page is for awareness, not self-diagnosis.",
        ],
      },
    ],
  },
  {
    slug: "menstrual-period-health",
    title: "Menstrual & period health",
    description: "Explore cycle education, common concerns and when to seek professional care.",
    introduction:
      "Learning what is usual for your body can make it easier to notice changes and ask questions. Period patterns can differ between people and may change over time.",
    sections: [
      {
        heading: "Getting to know your cycle",
        paragraphs: [
          "You may find it useful to note the first day of bleeding, how long it lasts, pain, flow changes, and other symptoms. Tracking is optional; only record information in a way that feels comfortable and private to you.",
        ],
      },
      {
        heading: "When to get advice",
        paragraphs: [
          "Consider checking in with a healthcare professional if periods become very painful or heavy, change significantly, stop unexpectedly, happen between periods, or interfere with everyday activities. They can help explore possible causes and appropriate next steps.",
        ],
      },
      {
        heading: "Prepare for an appointment",
        paragraphs: [
          "There is no need to have perfect records before asking for help. You can describe what has changed, how it affects you, and what you hope to understand. If you feel dismissed, it is reasonable to ask follow-up questions or seek another opinion.",
        ],
        points: [
          "What changes should I keep an eye on?",
          "Could any medicines, health conditions, or life changes be contributing?",
          "What should I do if the symptoms get worse?",
        ],
      },
    ],
  },
  {
    slug: "nutrition-fitness",
    title: "Nutrition & fitness",
    description: "Build realistic approaches to nourishment, strength, movement and rest.",
    introduction:
      "Wellbeing is not a single meal plan or workout. Food, movement, sleep, stress, access, culture, health needs, and personal preferences all shape what supportive routines can look like.",
    sections: [
      {
        heading: "Nourishment without rigid rules",
        paragraphs: [
          "A varied pattern of foods can help meet different nutritional needs. There is no one perfect way to eat, and restrictive plans or supplements are not automatically safer or more effective. A qualified dietitian or clinician can offer advice for individual health needs.",
        ],
      },
      {
        heading: "Movement that works for you",
        paragraphs: [
          "Movement can include walking, dancing, stretching, sport, strength work, or everyday activity. Start at a level that feels manageable, adapt around pain or health conditions, and allow time for rest and recovery.",
        ],
      },
      {
        heading: "Make small, sustainable changes",
        paragraphs: [
          "Choose one realistic habit at a time, such as adding a convenient nourishing option, taking a short movement break, or creating a calmer bedtime routine. If a change causes distress, pain, or worsening symptoms, pause and seek appropriate advice.",
        ],
      },
    ],
  },
];

export function getWellnessTopic(slug: string) {
  return wellnessTopics.find((topic) => topic.slug === slug);
}
