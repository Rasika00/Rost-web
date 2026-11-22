export interface ConstitutionObjective {
  id: string;
  number: string;
  title: string;
  category: "Education & Skills" | "Innovation & AI" | "Industry & Faculty" | "Research & Community";
  description: string;
  icon: string;
  tag: string;
}

export interface ConstitutionData {
  title: string;
  officialName: string;
  shortForm: string;
  formalReference: string;
  articles: {
    article1: {
      number: "Article 1";
      title: "Name and Logo";
      description: string;
      ratificationNote: string;
    };
    article2: {
      number: "Article 2";
      title: "Mission and Vision";
      mission: {
        verbatim: string;
        lead: string;
        pillars: string[];
      };
      vision: {
        verbatim: string;
        lead: string;
        pillars: string[];
      };
    };
    article3: {
      number: "Article 3";
      title: "Objectives";
      lead: string;
      objectives: ConstitutionObjective[];
    };
    article4: {
      number: "Article 4";
      title: "Membership";
      lead: string;
      eligibility: string;
      activeMemberId: string;
      juniorMemberId: string;
      requirements: string[];
    };
  };
}

export const CONSTITUTION_DATA: ConstitutionData = {
  title: "What is ROST ? ",
  officialName: "Robotic Society of Technology",
  shortForm: "ROST",
  formalReference: "The Society",
  articles: {
    article1: {
      number: "Article 1",
      title: "Name and Logo",
      description:
        "The society is formally established as the 'Robotic Society of Technology', abbreviated as 'ROST'. Within its constitution, it is also referred to as 'The Society'.",
      ratificationNote: "Formally ratified by election majority under the Faculty of Technology.",
    },
    article2: {
      number: "Article 2",
      title: "Mission and Vision",
      vision: {
        verbatim: "To become a respected community for robotics and artificial intelligence.",
        lead: "ROST aims to grow as a leading student community for robotics, intelligent systems, and artificial intelligence, with meaningful participation at university, national, and wider levels.",
        pillars: [
          "National and Global Participation",
          "Advanced Artificial Intelligence",
          "Advancing Autonomous Robotics",
        ],
      },
      mission: {
        verbatim:
          "To inspire students through mentor-led programmes that develop creativity, technical skills, confidence, communication, and leadership for real-world engineering.",
        lead: "ROST develops capable and confident engineers through guided learning, practical projects, teamwork, and activities that address real-world needs.",
        pillars: [
          "Mentor-Led Learning",
          "Applied Creativity and Engineering",
          "Leadership and Real-World Impact",
        ],
      },
    },
    article3: {
      number: "Article 3",
      title: "Objectives",
      lead: "ROST works toward nine constitutional objectives that support learning, research, collaboration, and responsible use of technology.",
      objectives: [
        {
          id: "obj-1",
          number: "01",
          title: "Understand and Learn Robotics",
          category: "Education & Skills",
          description:
            "Help students understand robotics through clear theory and practical laboratory experience.",
          icon: "BookOpen",
          tag: "FOUNDATIONS",
        },
        {
          id: "obj-2",
          number: "02",
          title: "Design and Program Robots",
          category: "Innovation & AI",
          description:
            "Give students opportunities to design, build, and program robots using their knowledge and creativity.",
          icon: "Cpu",
          tag: "DESIGN & CODE",
        },
        {
          id: "obj-3",
          number: "03",
          title: "Connect with Innovators",
          category: "Research & Community",
          description:
            "Organize discussions and interactive sessions that connect members with inventors and innovators.",
          icon: "Share2",
          tag: "COLLABORATION",
        },
        {
          id: "obj-4",
          number: "04",
          title: "Develop Applied AI and Robotics",
          category: "Innovation & AI",
          description:
            "Build practical robotics and artificial intelligence solutions for real-world problems.",
          icon: "Brain",
          tag: "AI & SYSTEMS",
        },
        {
          id: "obj-5",
          number: "05",
          title: "Prepare Future Industry Leaders",
          category: "Education & Skills",
          description:
            "Prepare young engineers to contribute confidently to the robotics and automation industry.",
          icon: "TrendingUp",
          tag: "YOUTH EMPOWERMENT",
        },
        {
          id: "obj-6",
          number: "06",
          title: "Support Research and Knowledge Sharing",
          category: "Research & Community",
          description:
            "Encourage members to undertake robotics research and share useful knowledge with their peers.",
          icon: "GraduationCap",
          tag: "R&D EXCHANGE",
        },
        {
          id: "obj-7",
          number: "07",
          title: "Build Industry Connections",
          category: "Industry & Faculty",
          description:
            "Develop ongoing communication with technology organizations, research institutes, and industry partners.",
          icon: "Globe",
          tag: "INDUSTRY NETWORK",
        },
        {
          id: "obj-8",
          number: "08",
          title: "Coordinate Faculty Activities",
          category: "Industry & Faculty",
          description:
            "Work with faculty leadership to arrange industry visits and other society activities.",
          icon: "Building2",
          tag: "FACULTY EXPEDITIONS",
        },
        {
          id: "obj-9",
          number: "09",
          title: "Maintain Regular Learning Activities",
          category: "Research & Community",
          description:
            "Organize regular meetings, workshops, hackathons, and projects that encourage sustained learning.",
          icon: "Rocket",
          tag: "SUSTAINABLE ECOSYSTEM",
        },
      ],
    },
    article4: {
      number: "Article 4",
      title: "Membership",
      lead: "Membership is open to eligible undergraduate students of the Faculty of Technology.",
      eligibility:
        "All undergraduate students currently enrolled in the Faculty of Technology are eligible to apply for official membership in the organization.",
      activeMemberId:
        "Approved members receive an official society ID card.",
      juniorMemberId:
        "Junior members receive an official society ID card valid for one year.",
      requirements: [
        "Undergraduate enrollment in the Faculty of Technology",
        "Active participation in society workshops and technical projects",
        "Adherence to the constitutional safety and laboratory codes of conduct",
        "Annual validation and renewal for junior member status",
      ],
    },
  },
};
