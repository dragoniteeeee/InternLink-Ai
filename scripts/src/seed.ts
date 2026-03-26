import { db, usersTable, studentProfilesTable, organizationsTable, internshipsTable, applicationsTable, milestonesTable, certificatesTable } from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  const adminHash = await bcrypt.hash("admin123", 10);
  const [admin] = await db.insert(usersTable).values({
    email: "admin@internlink.ae",
    passwordHash: adminHash,
    role: "admin",
  }).onConflictDoNothing().returning();

  const orgEmails = [
    { email: "hr@emaartech.ae", name: "Emaar Digital", sector: "Technology", location: "Dubai", description: "Leading real estate technology company in UAE", website: "https://emaar.com" },
    { email: "careers@dubaihealth.ae", name: "Dubai Health Authority", sector: "Healthcare", location: "Dubai", description: "Government health authority providing quality healthcare in Dubai", website: "https://dha.gov.ae" },
    { email: "internships@masdar.ae", name: "Masdar Clean Energy", sector: "Environment", location: "Abu Dhabi", description: "Abu Dhabi Future Energy Company driving sustainable energy solutions", website: "https://masdar.ae" },
    { email: "talent@adcb.ae", name: "ADCB Bank", sector: "Finance", location: "Abu Dhabi", description: "Abu Dhabi Commercial Bank - leading financial services", website: "https://adcb.com" },
    { email: "hr@twofourglobal.ae", name: "TwoFour54 Media", sector: "Media", location: "Abu Dhabi", description: "Abu Dhabi's media free zone supporting content creators", website: "https://twofour54.com" },
  ];

  const orgUsers = [];
  for (const orgData of orgEmails) {
    const hash = await bcrypt.hash("org123456", 10);
    const [user] = await db.insert(usersTable).values({
      email: orgData.email,
      passwordHash: hash,
      role: "organization",
    }).onConflictDoNothing().returning();

    if (user) {
      const [org] = await db.insert(organizationsTable).values({
        userId: user.id,
        name: orgData.name,
        description: orgData.description,
        website: orgData.website,
        sector: orgData.sector,
        location: orgData.location,
        verificationStatus: "approved",
      }).onConflictDoNothing().returning();
      if (org) orgUsers.push(org);
    }
  }

  const internshipData = [
    {
      title: "Software Engineering Intern",
      description: "Join our engineering team to build next-generation real estate tech solutions. Work on React/Node.js projects, contribute to mobile apps, and learn from senior engineers. You'll be involved in real product features from day one.",
      requiredSkills: ["JavaScript", "React", "Node.js", "Git"],
      sector: "Technology",
      mode: "hybrid" as const,
      location: "Dubai",
      durationWeeks: 8,
      workingHours: "Sun-Thu, 9am-5pm",
      eligibilityCriteria: "Computer Science or Engineering students, Year 2+",
    },
    {
      title: "Data Science & AI Intern",
      description: "Assist our data science team with machine learning projects, data analysis, and visualization. You'll work with Python, TensorFlow, and real datasets to build intelligent systems for property valuation.",
      requiredSkills: ["Python", "Data Analysis", "Machine Learning", "SQL"],
      sector: "Technology",
      mode: "onsite" as const,
      location: "Dubai",
      durationWeeks: 12,
      workingHours: "Sun-Thu, 8am-4pm",
      eligibilityCriteria: "Data Science, Computer Science, or Statistics students",
    },
    {
      title: "Public Health Research Intern",
      description: "Work with our public health research team on community health programs, data collection, and analysis. Assist in developing health awareness campaigns across Dubai emirate.",
      requiredSkills: ["Research", "Data Collection", "Microsoft Office", "Communication"],
      sector: "Healthcare",
      mode: "onsite" as const,
      location: "Dubai",
      durationWeeks: 6,
      workingHours: "Sun-Thu, 7:30am-3:30pm",
      eligibilityCriteria: "Health Sciences, Public Health, or Nursing students",
    },
    {
      title: "Sustainability & Clean Energy Intern",
      description: "Support Masdar's sustainability initiatives by assisting with environmental impact assessments, renewable energy project monitoring, and sustainability reporting aligned with UAE Net Zero 2050 targets.",
      requiredSkills: ["Environmental Science", "Data Analysis", "Report Writing", "Sustainability"],
      sector: "Environment",
      mode: "hybrid" as const,
      location: "Abu Dhabi",
      durationWeeks: 10,
      workingHours: "Sun-Thu, 8am-5pm",
      eligibilityCriteria: "Environmental Science, Engineering, or Sustainability students",
    },
    {
      title: "Finance & Investment Intern",
      description: "Gain hands-on experience in corporate banking, investment analysis, and financial modeling. You'll support our credit analysis team and work on real client portfolios in one of the UAE's top banks.",
      requiredSkills: ["Finance", "Excel", "Financial Modeling", "Accounting"],
      sector: "Finance",
      mode: "onsite" as const,
      location: "Abu Dhabi",
      durationWeeks: 8,
      workingHours: "Sun-Thu, 8am-5pm",
      eligibilityCriteria: "Finance, Accounting, or Business students",
    },
    {
      title: "Digital Marketing Intern",
      description: "Join our marketing team to manage social media campaigns, create content for UAE audiences, run digital advertising, and analyze campaign performance across multiple platforms.",
      requiredSkills: ["Social Media", "Content Creation", "Adobe Creative Suite", "Analytics"],
      sector: "Media",
      mode: "remote" as const,
      location: "Abu Dhabi",
      durationWeeks: 6,
      workingHours: "Flexible, 20 hrs/week",
      eligibilityCriteria: "Marketing, Media, or Communications students",
    },
    {
      title: "UI/UX Design Intern",
      description: "Work with our product design team to create intuitive user interfaces for digital platforms serving millions of UAE residents. Conduct user research, create wireframes, and build prototypes.",
      requiredSkills: ["Figma", "UI/UX Design", "User Research", "Prototyping"],
      sector: "Technology",
      mode: "hybrid" as const,
      location: "Dubai",
      durationWeeks: 8,
      workingHours: "Sun-Thu, 10am-6pm",
      eligibilityCriteria: "Design, Computer Science, or HCI students",
    },
    {
      title: "Clinical Research Intern",
      description: "Assist clinical research coordinators in managing ongoing health studies, patient data collection, regulatory submissions, and literature reviews at DHA's research centers.",
      requiredSkills: ["Clinical Research", "Data Entry", "Medical Terminology", "Ethics"],
      sector: "Healthcare",
      mode: "onsite" as const,
      location: "Dubai",
      durationWeeks: 12,
      workingHours: "Sun-Thu, 7am-3pm",
      eligibilityCriteria: "Medicine, Pharmacy, or Biomedical Science students, Year 3+",
    },
  ];

  const insertedInternships = [];
  for (let i = 0; i < internshipData.length && i < orgUsers.length + 3; i++) {
    const orgIndex = i % orgUsers.length;
    if (!orgUsers[orgIndex]) continue;
    const [internship] = await db.insert(internshipsTable).values({
      ...internshipData[i],
      organizationId: orgUsers[orgIndex].id,
      applicationDeadline: new Date(Date.now() + (30 + i * 7) * 24 * 60 * 60 * 1000),
    }).returning();
    if (internship) insertedInternships.push(internship);
  }

  const studentData = [
    {
      email: "sara.ahmed@student.ae",
      name: "Sara Ahmed Al Mansoori",
      school: "American University of Sharjah",
      gradeLevel: "Year 3",
      skills: ["Python", "Data Analysis", "Machine Learning", "SQL", "Research"],
      interests: ["AI", "Healthcare", "Sustainability"],
      preferredSectors: ["Technology", "Healthcare", "Environment"],
      city: "Sharjah",
      availability: "Weekdays",
      bio: "Passionate about leveraging AI for social good in the UAE.",
    },
    {
      email: "khalid.hassan@student.ae",
      name: "Khalid Hassan Al Rashidi",
      school: "UAE University",
      gradeLevel: "Year 2",
      skills: ["JavaScript", "React", "Node.js", "Git", "HTML/CSS"],
      interests: ["Web Development", "Mobile Apps", "FinTech"],
      preferredSectors: ["Technology", "Finance"],
      city: "Abu Dhabi",
      availability: "Flexible",
      bio: "Full-stack developer building projects for the UAE digital economy.",
    },
  ];

  for (const studentInfo of studentData) {
    const hash = await bcrypt.hash("student123", 10);
    const [user] = await db.insert(usersTable).values({
      email: studentInfo.email,
      passwordHash: hash,
      role: "student",
    }).onConflictDoNothing().returning();

    if (user) {
      await db.insert(studentProfilesTable).values({
        userId: user.id,
        name: studentInfo.name,
        school: studentInfo.school,
        gradeLevel: studentInfo.gradeLevel,
        skills: studentInfo.skills,
        interests: studentInfo.interests,
        preferredSectors: studentInfo.preferredSectors,
        city: studentInfo.city,
        availability: studentInfo.availability,
        bio: studentInfo.bio,
      }).onConflictDoNothing();
    }
  }

  console.log("✅ Seed complete!");
  console.log("Demo accounts:");
  console.log("  Admin:   admin@internlink.ae / admin123");
  console.log("  Student: sara.ahmed@student.ae / student123");
  console.log("  Student: khalid.hassan@student.ae / student123");
  console.log("  Org:     hr@emaartech.ae / org123456");
  console.log(`  Orgs seeded: ${orgUsers.length}`);
  console.log(`  Internships seeded: ${insertedInternships.length}`);
}

seed().catch(console.error).finally(() => process.exit());
