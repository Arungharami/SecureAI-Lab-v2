/** Public, faculty-reviewable course identity. This is not an official syllabus. */
export const COURSE = {
  codes: "CAI 4742 / COT 5930",
  title: "Security EG with Generative AI",
  semester: "Spring 2027",
  university: "Florida Atlantic University",
  college: "College of Engineering and Computer Science",
  department: "Electrical Engineering & Computer Science",
  instructor: { name: "Dr. Ionut Cardei", role: "Professor", url: "https://professor-ionut-cardei.vercel.app/" },
  assistant: { name: "Arun Kumar Gharami", role: "Ph.D. Student, Computer Engineering", url: "https://arungharami.info/" },
  weeklyHours: 10,
  canvas: "https://canvas.fau.edu/",
  disclaimer: "Independent educational prototype — pending academic approval. Not an official Florida Atlantic University service. Canvas remains the official platform for assignments, grades and announcements.",
} as const;
