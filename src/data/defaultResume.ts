import type { ResumeData } from '../types/resume';
import { DEFAULT_SECTION_ORDER } from './constants';

export function createEmptyResume(): ResumeData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    personal: {
      fullName: '',
      professionalTitle: '',
      email: '',
      phone: '',
      city: '',
      state: '',
      summary: '',
      profileImageUrl: '',
    },
    socialLinks: [],
    education: [],
    skills: [],
    projects: [],
    additionalSections: {
      internships: [],
      workExperience: [],
      certifications: [],
      achievements: [],
      positions: [],
      extracurricular: [],
      coursework: [],
      languages: [],
    },
    customization: {
      template: 'modern',
      fontStyle: 'sans',
      fontSize: 'medium',
      colorThemeId: 'navy',
      sectionOrder: [...DEFAULT_SECTION_ORDER],
      visibleSections: {
        summary: true,
        education: true,
        skills: true,
        projects: true,
        internships: true,
        workExperience: true,
        certifications: true,
        achievements: true,
        positions: true,
        extracurricular: true,
        coursework: true,
        languages: true,
      },
      showProfileImageInPreview: true,
    },
  };
}

export function createSampleResume(): ResumeData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    personal: {
      fullName: 'Aarav Sharma',
      professionalTitle: 'B.Tech CSE Undergraduate | Full-Stack Web Developer',
      email: 'aarav.sharma.dev@example.com',
      phone: '+91 98765 43210',
      city: 'Bengaluru',
      state: 'Karnataka',
      summary:
        'Pre-final year Computer Science undergraduate with strong foundations in Data Structures, Algorithms, and full-stack web development using React, TypeScript, and Node.js. Passionate about building accessible, high-performance applications and solving real-world engineering problems.',
      profileImageUrl: '',
    },
    socialLinks: [
      {
        id: 'soc_github',
        platform: 'GitHub',
        displayTitle: 'github.com/aaravsharma',
        url: 'https://github.com/aaravsharma',
      },
      {
        id: 'soc_linkedin',
        platform: 'LinkedIn',
        displayTitle: 'linkedin.com/in/aaravsharma',
        url: 'https://linkedin.com/in/aaravsharma',
      },
      {
        id: 'soc_leetcode',
        platform: 'LeetCode',
        displayTitle: 'leetcode.com/u/aarav_dsa',
        url: 'https://leetcode.com/u/aarav_dsa',
      },
    ],
    education: [
      {
        id: 'edu_grad',
        level: 'graduation',
        institution: 'National Institute of Technology, Karnataka',
        boardOrUniversity: 'NITK Surathkal',
        degree: 'B.Tech',
        specialization: 'Computer Science and Engineering',
        currentSemesterOrYear: '6th Semester (3rd Year)',
        startYear: '2023',
        expectedGraduationYear: '2027',
        isPursuing: true,
        score: '8.84 CGPA',
      },
      {
        id: 'edu_12',
        level: 'class12',
        institution: 'Delhi Public School, R.K. Puram',
        boardOrUniversity: 'CBSE',
        stream: 'Science (PCM + CS)',
        passingYear: '2023',
        score: '94.6%',
      },
      {
        id: 'edu_10',
        level: 'class10',
        institution: 'Delhi Public School, R.K. Puram',
        boardOrUniversity: 'CBSE',
        passingYear: '2021',
        score: '96.2%',
      },
    ],
    skills: [
      {
        id: 'sk_lang',
        category: 'Programming Languages',
        skills: ['C++', 'TypeScript', 'JavaScript (ES6+)', 'Python', 'SQL'],
      },
      {
        id: 'sk_web',
        category: 'Web Development & Frameworks',
        skills: ['React.js', 'Next.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'REST APIs'],
      },
      {
        id: 'sk_db',
        category: 'Databases & Tools',
        skills: ['PostgreSQL', 'MongoDB', 'Git & GitHub', 'Docker', 'Linux', 'Postman'],
      },
      {
        id: 'sk_soft',
        category: 'Soft Skills',
        skills: ['Problem Solving', 'Technical Writing', 'Team Collaboration', 'Agile Workflow'],
      },
    ],
    projects: [
      {
        id: 'proj_1',
        name: 'CampusConnect — Student Collaboration & Notes Portal',
        description:
          'Built a full-stack academic resource sharing platform used by 350+ students to upload semester notes, filter by course code, and collaborate on hackathon teams. Implemented JWT authentication, role-based moderation, and instant full-text search.',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
        startDate: 'Aug 2025',
        completionDate: 'Nov 2025',
        liveUrl: 'https://campusconnect-demo.vercel.app',
        githubUrl: 'https://github.com/aaravsharma/campus-connect',
      },
      {
        id: 'proj_2',
        name: 'AlgoViz — Interactive Pathfinding & Sorting Visualizer',
        description:
          'Developed an interactive browser-based algorithm visualizer supporting Dijkstra, A*, BFS, DFS, Merge Sort, and Quick Sort with adjustable animation speed, weighted grid walls, and step-by-step execution metrics.',
        technologies: ['React', 'TypeScript', 'HTML5 Canvas', 'CSS Grid'],
        startDate: 'Jan 2025',
        completionDate: 'Mar 2025',
        liveUrl: 'https://algoviz-aarav.netlify.app',
        githubUrl: 'https://github.com/aaravsharma/algoviz',
      },
    ],
    additionalSections: {
      internships: [
        {
          id: 'int_1',
          title: 'Frontend Engineering Intern',
          subtitle: 'FinStack Labs',
          date: 'May 2025 – Jul 2025',
          location: 'Bengaluru (Hybrid)',
          description:
            'Built reusable analytics chart components in React and TypeScript, optimized dashboard table rendering for 5,000+ rows using virtualization, and wrote 30+ unit tests with Vitest.',
        },
      ],
      workExperience: [],
      certifications: [
        {
          id: 'cert_1',
          title: 'Meta Front-End Developer Professional Certificate',
          subtitle: 'Coursera',
          date: 'Sep 2024',
          url: 'https://coursera.org/verify/example',
          description: 'Covered React patterns, accessibility, and responsive UI design.',
        },
      ],
      achievements: [
        {
          id: 'ach_1',
          title: 'Finalist — Smart India Hackathon (Institute Level)',
          subtitle: 'NITK Surathkal',
          date: 'Oct 2025',
          description: 'Ranked top 3 out of 60+ teams for building a smart campus energy monitor.',
        },
        {
          id: 'ach_2',
          title: 'Solved 400+ DSA Problems across LeetCode & GeeksforGeeks',
          subtitle: 'Competitive Programming',
          date: '2024 – Present',
          description: 'Achieved Knight badge (1850+ rating) on LeetCode.',
        },
      ],
      positions: [
        {
          id: 'pos_1',
          title: 'Web Development Lead',
          subtitle: 'IEEE Student Branch, NITK',
          date: 'Aug 2025 – Present',
          description: 'Mentored 40+ juniors in React & Git and maintained the chapter website.',
        },
      ],
      extracurricular: [],
      coursework: [
        { id: 'cw_1', title: 'Data Structures & Algorithms', subtitle: 'Core CS' },
        { id: 'cw_2', title: 'Database Management Systems', subtitle: 'Core CS' },
        { id: 'cw_3', title: 'Operating Systems', subtitle: 'Core CS' },
        { id: 'cw_4', title: 'Computer Networks', subtitle: 'Core CS' },
        { id: 'cw_5', title: 'Object-Oriented Programming', subtitle: 'Core CS' },
      ],
      languages: [
        { id: 'lang_1', title: 'English', subtitle: 'Fluent (Professional)' },
        { id: 'lang_2', title: 'Hindi', subtitle: 'Native' },
        { id: 'lang_3', title: 'Kannada', subtitle: 'Conversational' },
      ],
    },
    customization: {
      template: 'modern',
      fontStyle: 'sans',
      fontSize: 'medium',
      colorThemeId: 'navy',
      sectionOrder: [...DEFAULT_SECTION_ORDER],
      visibleSections: {
        summary: true,
        education: true,
        skills: true,
        projects: true,
        internships: true,
        workExperience: true,
        certifications: true,
        achievements: true,
        positions: true,
        extracurricular: true,
        coursework: true,
        languages: true,
      },
      showProfileImageInPreview: true,
    },
  };
}
