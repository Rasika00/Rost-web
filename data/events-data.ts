export interface EventScheduleItem {
  time: string;
  activity: string;
  stage: string;
}

export interface RostEvent {
  id: string;
  title: string;
  category: "Workshops" | "Competitions" | "Hackathons" | "Exhibitions";
  date: string;
  timeframe: string;
  venue: string;
  targetAudience: string;
  weightClass?: string; // backwards compatibility alias for targetAudience
  status: "Concluded" | "Upcoming" | "Registration Open";
  statusColor: string;
  image: string;
  description: string;
  fullOverview: string;
  prizePool: string;
  arenaDimensions: string; // facility / setup capacity
  safetyRegulations: string[]; // guidelines & requirements
  schedule: EventScheduleItem[];
  rulebookUrl?: string;
  registrationUrl?: string;
  slotsRemaining?: number;
}

export type ArenaEvent = RostEvent;

export const ROST_EVENTS: RostEvent[] = [
  {
    id: "rost-career-awareness-session",
    title: "ROST Career Awareness Session — Shaping Careers, Inspiring Futures",
    category: "Workshops",
    date: "AUGUST 15, 2026",
    timeframe: "09:30 AM - 13:00 PM",
    venue: "Faculty of Technology Auditorium, Rajarata University of Sri Lanka",
    targetAudience: "",
    weightClass: "",
    status: "Concluded",
    statusColor: "#22c55e",
    image: "https://res.cloudinary.com/pasongqn/image/upload/v1794655197/800098088_2066576244020725_3001038137368904299_n.jpg",
    description:
      "A career guidance session connecting academic studies with professional technology careers.",
    fullOverview:
      "The ROST Career Awareness Session was held on August 15, 2026, for undergraduates of the Faculty of Technology. ROST organized the session to help students understand how academic learning relates to careers in the technology sector.\n\nThe session featured senior students working in the IT industry. They shared their career paths, development experience, and practical advice for preparing for employment.\n\nStudents also received guidance on exploring technology roles and building the skills needed for their professional journeys.",
    prizePool: "Industry Career Mentorship & Professional Guidance",
    arenaDimensions: "Faculty Main Auditorium (300+ Seating Capacity)",
    safetyRegulations: [
      "Career experiences shared by senior students working in the IT industry.",
      "Practical guidance for preparing for technology roles.",
      "Discussion of the relationship between academic study and professional work.",
      "Support for students in planning their career paths.",
    ],
    schedule: [
      { time: "09:30 AM", activity: "Opening Remarks by ROST Executive Board", stage: "Main Auditorium" },
      { time: "10:15 AM", activity: "Industry Mentorship: Real-World Experiences & Guidance", stage: "Main Stage" },
      { time: "11:30 AM", activity: "Interactive Panel: Sector Readiness & Career Pathways", stage: "Main Stage" },
      { time: "12:30 PM", activity: "Open Q&A, Peer Networking & Closing Mentorship Circles", stage: "Auditorium Bay" },
    ],
    rulebookUrl: "/documents/career-awareness-agenda.pdf",
    registrationUrl: "/events?event=rost-career-awareness-session",
    slotsRemaining: 0,
  },
  {
    id: "rost-esp32-workshop-2026",
    title: "ESP32 Workshop 2026 | Robotic Society of Technology (ROST)",
    category: "Workshops",
    date: "AUGUST 14, 2026",
    timeframe: "09:00 AM - 15:00 PM",
    venue: "Faculty of Technology, Rajarata University of Sri Lanka",
    targetAudience: "",
    weightClass: "",
    status: "Concluded",
    statusColor: "#22c55e",
    image: "https://res.cloudinary.com/pasongqn/image/upload/v1794655567/778034194_1073597152298589_8234444454717473168_n.jpg",
    description:
      "A practical introduction to ESP32 boards, IoT concepts, and embedded programming.",
    fullOverview:
      "The ESP32 Workshop 2026 was held on August 14, 2026, for students of the Faculty of Technology. ROST organized the workshop to introduce participants to the ESP32 board, basic programming, and practical IoT applications.\n\nThe programme moved from introductory theory to hands-on work. Participants used physical ESP32 boards to write, debug, and upload code. The workshop gave students an opportunity to explore embedded systems and strengthen their hardware integration skills.",
    prizePool: "Hands-on Hardware Experience & IoT Skill Enhancement",
    arenaDimensions: "IoT & Embedded Systems Lab",
    safetyRegulations: [
      "Introduction to ESP32 concepts and embedded programming.",
      "Hands-on coding, debugging, and uploading programs to ESP32 boards.",
      "Practical exploration of sensors and IoT integration.",
    ],
    schedule: [
      { time: "09:00 AM", activity: "ESP32 Architecture & Fundamentals", stage: "Main Lab" },
      { time: "11:00 AM", activity: "Hands-on Programming & Sensor Interfacing", stage: "Main Lab" },
      { time: "01:30 PM", activity: "Project Building & Practical Hardware Debugging", stage: "Main Lab" },
    ],
    rulebookUrl: "/documents/esp32-workshop-overview.pdf",
    registrationUrl: "/events?event=rost-esp32-workshop-2026",
    slotsRemaining: 0,
  },
  {
    id: "rost-arduino-workshop-2026",
    title: "ROST Arduino Workshop 2026 | Robotic Society of Technology",
    category: "Workshops",
    date: "FEBRUARY 22, 2026",
    timeframe: "09:00 AM - 16:30 PM",
    venue: "Faculty of Technology, Rajarata University of Sri Lanka",
    targetAudience: "",
    weightClass: "",
    status: "Concluded",
    statusColor: "#22c55e",
    image: "https://res.cloudinary.com/pasongqn/image/upload/v1794657132/654499668_940818692243103_7231100990043212697_n.jpg",
    description:
      "A hands-on workshop introducing Arduino microcontrollers, programming, and simple hardware projects.",
    fullOverview:
      "The Arduino Workshop 2026 was held on February 22, 2026, at the Faculty of Technology, Rajarata University of Sri Lanka. ROST organized the workshop to introduce students to Arduino microcontrollers and embedded programming.\n\nParticipants completed practical exercises that connected software with electronic hardware. The programme encouraged problem-solving, creativity, and the confident use of Arduino tools.",
    prizePool: "Arduino Hardware Logic & Embedded Prototyping Skills",
    arenaDimensions: "Faculty Hardware & Electronics Laboratory",
    safetyRegulations: [
      "Foundational learning about Arduino boards and embedded programming.",
      "Practical activities connecting software with electronic hardware.",
      "Guided exercises in problem-solving and project development.",
    ],
    schedule: [
      { time: "09:00 AM", activity: "Arduino Microcontroller Architecture & Pinout Principles", stage: "Main Lab" },
      { time: "11:00 AM", activity: "Hands-on Sensor Interfacing & Signal Calibration", stage: "Hardware Benches" },
      { time: "01:30 PM", activity: "Real-Time Problem Solving & Hardware Logic Implementation", stage: "Hardware Benches" },
      { time: "03:45 PM", activity: "Project Demonstrations & Certificate Awarding", stage: "Main Lab" },
    ],
    rulebookUrl: "/documents/arduino-workshop-syllabus.pdf",
    registrationUrl: "/events?event=rost-arduino-workshop-2026",
    slotsRemaining: 0,
  },
  {
    id: "rost-robotics-iot-intro-session-2026",
    title: "Exploring the World of Robotics and IoT | Robotic Society of Technology (ROST)",
    category: "Workshops",
    date: "JANUARY 25, 2026",
    timeframe: "09:30 AM - 13:30 PM",
    venue: "Faculty Premises, Faculty of Technology, Rajarata University of Sri Lanka",
    targetAudience: "",
    weightClass: "",
    status: "Concluded",
    statusColor: "#22c55e",
    image: "https://res.cloudinary.com/pasongqn/image/upload/v1794657414/624524630_899576653033974_6667067312148271890_n.jpg",
    description:
      "An introductory session for new students, with basic robotics concepts and a guest presentation.",
    fullOverview:
      "ROST held an Introduction to Robotics session for new students on January 25, 2026, at the Faculty of Technology, Rajarata University of Sri Lanka.\n\nThe programme introduced robotics and IoT through discussions and interactive activities. Guest speaker Mr. Husni Mohomad, Lecturer in the Department of Information and Communication Technology, spoke about technology learning and practical applications. The session encouraged students to collaborate and explore robotics further.",
    prizePool: "Robotics & IoT Fundamentals & Expert Industry Insights",
    arenaDimensions: "Faculty Premises & Demonstration Bay",
    safetyRegulations: [
      "Introduction to basic robotics and IoT concepts.",
      "Guest presentation by Mr. Husni Mohomad, Lecturer in the Department of ICT.",
      "Group activities that encourage collaboration and curiosity.",
    ],
    schedule: [
      { time: "09:30 AM", activity: "Welcome Address & Introduction to ROST Society", stage: "Main Hall" },
      { time: "10:15 AM", activity: "Guest Keynote by Mr. Husni Mohomad (Dept. of ICT)", stage: "Main Hall" },
      { time: "11:30 AM", activity: "Interactive Games & Foundational Robotics Concepts", stage: "Workshop Floor" },
      { time: "12:45 PM", activity: "Q&A, Team Collaboration & Closing Remarks", stage: "Main Hall" },
    ],
    rulebookUrl: "/documents/robotics-iot-intro.pdf",
    registrationUrl: "/events?event=rost-robotics-iot-intro-session-2026",
    slotsRemaining: 0,
  },
];

export const ARENA_EVENTS: ArenaEvent[] = ROST_EVENTS;
