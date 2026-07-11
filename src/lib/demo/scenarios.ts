export interface DemoScenario {
  id: string;
  name: string;
  description: string;
  expectedSalary: string;
  data: {
    bankStatement: string; // CSV string
    resume: string; // Text content
    jobDescription: string; // Text content
  }
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'fresher',
    name: 'Fresher / Entry Level',
    description: 'B.Tech CS, 0 yrs experience, internship + freelance background',
    expectedSalary: '₹6-9 LPA',
    data: {
      bankStatement: `Date,Description,Debit,Credit,Balance
01-12-2024,Opening Balance,,,15000
05-12-2024,Freelance Client (Web Dev),,25000,40000
10-12-2024,AWS Cloud Bill,850,,39150
12-12-2024,Spotify Subscription,119,,39031
15-12-2024,Zomato Food Delivery,650,,38381
20-12-2024,Udemy Course Purchase,499,,37882
25-12-2024,Amazon Shopping (Books),1200,,36682
01-01-2025,Internship Stipend,,15000,51682
05-01-2025,Mobile Recharge,399,,51283
10-01-2025,Netflix,649,,50634
12-01-2025,Gym Membership (Monthly),1500,,49134
18-01-2025,Swiggy,450,,48684
22-01-2025,Uber Ride,350,,48334
25-01-2025,Cafe Coffee Day,600,,47734
28-01-2025,BookMyShow (Movie),700,,47034
01-02-2025,Internship Stipend,,15000,62034
03-02-2025,Zomato Food Delivery,850,,61184`,
      resume: `JOHN DOE
B.Tech Computer Science, 2025 Graduate
CGPA: 8.9/10

SUMMARY:
Motivated recent graduate with hands-on experience in full-stack web development through internships and freelance projects. Passionate about building scalable applications and learning new cloud technologies.

SKILLS:
- Languages: JavaScript, TypeScript, Python, Java, SQL
- Frontend: React.js, Next.js, HTML5, CSS3, Tailwind CSS
- Backend: Node.js, Express.js, PostgreSQL, MongoDB
- Tools & Cloud: Git, Docker, AWS (EC2, S3), Firebase, Vercel

EXPERIENCE:
Software Engineering Intern | TechStart Solutions | May 2024 - Aug 2024
- Developed a comprehensive internal dashboard using React and Node.js.
- Integrated RESTful APIs for real-time data visualization.
- Reduced initial page load time by 40% through lazy loading and code splitting.

Freelance Web Developer | Upwork | Jan 2024 - Present
- Designed and built responsive e-commerce websites for 3 local businesses.
- Integrated Razorpay payment gateways and set up automated email confirmations.

PROJECTS:
- Real-time Collaboration Tool: Built a Google Docs clone using React, WebSockets (Socket.io), and MongoDB. Implemented operational transformation for concurrent editing.
- Weather Forecasting Dashboard: Created a scalable React app pulling data from OpenWeather API, deployed on Vercel with automated CI/CD pipelines.

ACHIEVEMENTS:
- 1st Runner Up in State Level Hackathon (2024)
- Solved 400+ problems on LeetCode (Top 5%)`,
      jobDescription: `Position: Junior Full Stack Developer
Company: InnovateTech India
Location: Bangalore (Hybrid)

About Us:
InnovateTech is a fast-growing startup building next-generation SaaS products for the fintech industry. We are looking for passionate entry-level developers to join our core engineering team.

Requirements:
- B.Tech/B.E in Computer Science or related field (2024/2025 batch)
- 0-1 years of experience (internships are highly valued)
- Strong foundational knowledge of Data Structures and Algorithms
- Proficiency in modern JavaScript/TypeScript and React.js ecosystem
- Basic understanding of backend development (Node.js preferred)
- Familiarity with version control (Git) and REST APIs
- Excellent problem-solving skills and willingness to learn quickly

Nice to have:
- Experience with cloud platforms (AWS/GCP)
- Knowledge of relational databases like PostgreSQL
- Contributions to open-source projects

Responsibilities:
- Collaborate with senior engineers to design and develop new features for our core SaaS platform.
- Write clean, maintainable, and well-tested code across the stack.
- Participate in code reviews and architecture discussions.
- Troubleshoot and debug production issues.
- Continuously learn and adopt new technologies to improve product performance.

Compensation:
- Base Salary: Competitive entry-level compensation based on interview performance.
- Benefits: Comprehensive health insurance, flexible work hours, learning allowance, and gym membership subsidy.`
    }
  },
  {
    id: 'software-engineer',
    name: 'Experienced SDE',
    description: '4 yrs experience, Senior Full Stack, moving to leadership',
    expectedSalary: '₹28-35 LPA',
    data: {
      bankStatement: `Date,Description,Debit,Credit,Balance
01-11-2024,Salary,,145000,210000
03-11-2024,Rent Transfer,45000,,165000
05-11-2024,Mutual Fund SIP (Groww),30000,,135000
10-11-2024,Car Loan EMI,18500,,116500
12-11-2024,Electricity Bill,2100,,114400
15-11-2024,Dmart Groceries,4500,,109900
18-11-2024,Swiggy/Zomato,2500,,107400
25-11-2024,Weekend Trip (MakeMyTrip),12000,,95400
01-12-2024,Salary,,145000,240400
03-12-2024,Rent Transfer,45000,,195400
05-12-2024,Mutual Fund SIP (Groww),30000,,165400
10-12-2024,Car Loan EMI,18500,,146900
15-12-2024,Amazon Shopping,6500,,140400
20-12-2024,Fine Dining,3500,,136900
28-12-2024,Flight Tickets (Home),8500,,128400
01-01-2025,Salary,,145000,273400
03-01-2025,Rent Transfer,45000,,228400
05-01-2025,Mutual Fund SIP (Groww),30000,,198400
08-01-2025,Health Insurance Premium,15000,,183400
10-01-2025,Car Loan EMI,18500,,164900
15-01-2025,Blinkit Groceries,3200,,161700
22-01-2025,Netflix & Spotify,900,,160800
26-01-2025,Shopping (Myntra),4500,,156300`,
      resume: `JANE SMITH
Senior Software Engineer | 4+ Years Experience
Location: Bangalore, India

PROFESSIONAL SUMMARY:
Results-driven Senior Software Engineer with over 4 years of experience designing, developing, and scaling high-traffic web applications. Proven track record of leading cross-functional teams, architecting microservices, and reducing infrastructure costs. Seeking a leadership or Lead Engineer role to drive technical vision and mentor junior engineers.

SKILLS:
- Languages: TypeScript, Go, Python, SQL, GraphQL
- Frontend: React, Next.js, Redux, Tailwind, Webpack
- Backend: Node.js, Express, NestJS, gRPC
- Databases: PostgreSQL, MongoDB, Redis, Elasticsearch
- DevOps & Cloud: AWS (EKS, Lambda, S3, RDS), Docker, Kubernetes, CI/CD (GitHub Actions), Terraform

EXPERIENCE:

Senior Software Engineer (SDE II) | TechGlobal Enterprises | Jan 2022 - Present
- Architected and migrated a legacy monolithic application to a microservices architecture using Node.js and Kubernetes, improving system uptime from 99.1% to 99.99%.
- Spearheaded the development of a real-time analytics dashboard using React and WebSockets, serving over 50,000 daily active users with sub-100ms latency.
- Mentored a team of 4 junior engineers, conducting weekly code reviews and pair programming sessions.
- Optimized database query performance (PostgreSQL), reducing average API response times by 45%.
- Implemented automated CI/CD pipelines using GitHub Actions, cutting deployment time by 60%.

Software Engineer (SDE I) | Innovate Softworks | July 2020 - Dec 2021
- Developed scalable RESTful APIs using Express.js and MongoDB for an e-commerce platform handling 10,000+ orders daily.
- Built reusable UI component libraries in React, establishing a unified design system across 3 company products.
- Integrated third-party payment gateways (Stripe, PayPal), ensuring secure and PCI-compliant transactions.

EDUCATION:
B.Tech in Information Technology
National Institute of Technology | 2016 - 2020`,
      jobDescription: `Position: Lead Software Engineer (Frontend Heavy)
Company: NextGen FinServe
Location: Mumbai (Remote OK)

Role Overview:
NextGen FinServe is redefining personal wealth management. We are seeking a highly experienced Lead Software Engineer to take ownership of our consumer-facing web application. You will be responsible for setting the technical direction, ensuring high performance, and leading a squad of talented developers.

Key Requirements:
- 4-7 years of professional experience in software engineering, with a strong focus on full-stack or frontend-heavy development.
- Deep expertise in React, Next.js, TypeScript, and modern frontend state management.
- Solid understanding of backend systems, specifically Node.js or Go, and microservices architecture.
- Experience with system design, scaling applications to handle millions of users, and performance optimization (Core Web Vitals).
- Proven ability to lead projects from conception to deployment.
- Strong communication skills and experience mentoring junior developers.

What You Will Do:
- Lead the technical design and implementation of complex features for our flagship wealth management dashboard.
- Establish and enforce engineering best practices, coding standards, and testing methodologies.
- Collaborate closely with Product Managers and Designers to balance technical constraints with user experience goals.
- Architect scalable and secure solutions for handling sensitive financial data.
- Drive the adoption of new technologies (e.g., GraphQL, server components) where appropriate.

Compensation & Perks:
- Salary Range: ₹28,00,000 - ₹38,00,000 per annum + Equity options.
- Unlimited PTO policy.
- Remote-first culture with an annual home-office setup stipend (₹50,000).
- Comprehensive medical insurance covering family and dependents.
- Annual learning and development budget.`
    }
  }
];

// Helper to convert strings to File objects for the store
export function createFilesFromScenario(scenario: DemoScenario) {
  return {
    bankStatement: new File([scenario.data.bankStatement], 'bank-statement.csv', { type: 'text/csv' }),
    resume: new File([scenario.data.resume], 'resume.txt', { type: 'text/plain' }),
    jobDescription: new File([scenario.data.jobDescription], 'job-description.txt', { type: 'text/plain' })
  };
}
