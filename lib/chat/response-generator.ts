import { StructuredContent } from "./types";

// Update the generateStructuredResponse function to handle specific project types
export function generateStructuredResponse(queryType: string): StructuredContent | null {
    // Define individual project templates
    const projectTemplates: Record<string, { title: string; description: string; technologies: string[]; link: string }[]> = {
        med_ai_project: [
            {
                title: "RAG Health Assistant Chatbot",
                description:
                    "Context-aware chatbot leveraging Retrieval-Augmented Generation (RAG) to provide accurate health information from user-uploaded documents.",
                technologies: ["Node.js", "Python", "Tailwind CSS"],
                link: "https://med-ai-chatbot-inky.vercel.app/",
            },
        ],
        terminal_ai_project: [
            {
                title: "Terminal AI Assistant",
                description:
                    "Node.js CLI tool that converts natural language into Windows command line instructions.",
                technologies: ["Node.js", "DeepSeek-V3 AI", "CLI"],
                link: "https://www.npmjs.com/package/terminal-ai-assistant",
            },
        ],
    };

    // Define individual contact templates
    const contactTemplates: Record<string, { email?: string; phone?: string; location?: string; discord?: string; type: string }> = {
        email_contact: {
            email: "nguyenminhduc890@gmail.com",
            type: "Email",
        },
        phone_contact: {
            phone: "+84972219870",
            type: "Phone",
        },
        location_contact: {
            location: "Ho Chi Minh City",
            type: "Location",
        },
        discord_contact: {
            discord: "https://discord.com/users/MinDutch03",
            type: "Discord",
        },
    };

    // Define individual link templates
    const linkTemplates: Record<string, { title: string; url: string; description: string }[]> = {
        resume_link: [
            {
                title: "Resume",
                url: "https://www.minhducnguyen.com/resume",
                description:
                    "View my detailed resume with skills, experience, and education",
            },
        ],
        github_link: [
            {
                title: "GitHub Profile",
                url: "https://github.com/MinDutch03",
                description:
                    "Check out my code repositories and open-source contributions",
            },
        ],
        linkedin_link: [
            {
                title: "LinkedIn Profile",
                url: "https://www.linkedin.com/in/minhduc030303/",
                description: "Connect with me professionally on LinkedIn",
            },
        ],
        discord_link: [
            {
                title: "Discord Server",
                url: "https://discord.com/users/MinDutch03",
                description: "Join my Discord community",
            },
        ],
        portfolio_link: [
            {
                title: "Portfolio Website",
                url: "https://www.minhducnguyen.com",
                description: "My personal portfolio showcasing projects and skills",
            },
        ],
        project_links: [
            {
                title: "RAG Health Assistant Chatbot",
                url: "https://med-ai-chatbot-inky.vercel.app/",
                description: "RAG-based health assistant chatbot",
            },
            {
                title: "Terminal AI Assistant",
                url: "https://www.npmjs.com/package/terminal-ai-assistant",
                description: "CLI tool for natural language command conversion",
            },
        ],
    };

    // Define the structured data templates for general categories
    const structuredDataTemplates: Record<string, unknown> = {
        skills: [
            { name: "JavaScript", category: "Programming Language" },
            { name: "Java", category: "Programming Language" },
            { name: "React.js", category: "Frontend Framework" },
            { name: "Next.js", category: "Frontend Framework" },
            { name: "TypeScript", category: "Programming Language" },
            { name: "Node.js", category: "Backend" },
            { name: "MySQL", category: "Database" },
            { name: "PostgreSQL", category: "Database" },
            { name: "Docker", category: "DevOps" },
            { name: "Git", category: "Version Control" },
            { name: "AWS EC2", category: "Cloud" },
            { name: "Google Cloud", category: "Cloud" },
        ],
        projects: [
            {
                title: "RAG Health Assistant Chatbot",
                description:
                    "Context-aware chatbot leveraging Retrieval-Augmented Generation (RAG) to provide accurate health information from user-uploaded documents.",
                technologies: ["Node.js", "Python", "Tailwind CSS"],
                link: "https://med-ai-chatbot-inky.vercel.app/",
            },
            {
                title: "Terminal AI Assistant",
                description:
                    "Node.js CLI tool that converts natural language into Windows command line instructions.",
                technologies: ["Node.js", "DeepSeek-V3 AI", "CLI"],
                link: "https://www.npmjs.com/package/terminal-ai-assistant",
            },
        ],
        experience: [],
        education: [
            {
                title: "Computer Science",
                institution: "Vietnamese-German University (VGU)",
                period: "2021 - 2025",
                description: "Bachelor's degree in Computer Science",
            },

            {
                title: "Computer Science",
                institution: "Frankfurt University of Applied Sciences (FRA-UAS) - Germany",
                period: "2023 - 2024 (Exchange Semester)",
                description: "Bachelor's degree in Computer Science",
            },

            {
                title: "12th Grade",
                institution: "High School for the Gifted, VNUHCM, Vietnam",
                period: "2018 - 2021",
                description: "Higher School",
            },
        ],
        contact: {
            email: "nguyenminhduc890@gmail.com",
            phone: "+84972219870",
            location: "Ho Chi Minh City, Vietnam",
            linkedin: "https://www.linkedin.com/in/minhduc030303/",
            github: "https://github.com/MinDutch03",
            discord: "https://discord.com/users/MinDutch03",
            portfolio: "https://www.minhducnguyen.com/",
        },
        awards: [
            {
                title: "Frankfurt UAS Herbst Programming Day 2023",
                description:
                    "1st Place – Frankfurt UAS Herbst Programming Day 2023; selected as ICPC NW Europe Regional representative.",
            },
            {
                title: "Cloudflight Coding Contest 2023",
                description:
                    "1st Place (Team) – Cloudflight Coding Contest 2023, AI Track.",
            },

            {
                title: "Fully-Granted DAAD Scholarship",
                description:
                    "Top 30 students in VGU CSE department; 6 months fully funded in Germany.",
            },
        ],
        links: [
            {
                title: "Portfolio Website",
                url: "https://www.minhducnguyen.com",
                description: "My personal portfolio showcasing projects and skills",
            },
            {
                title: "Resume",
                url: "https://www.minhducnguyen.com/resume",
                description: "View my detailed resume",
            },
            {
                title: "GitHub Profile",
                url: "https://github.com/MinDutch03",
                description: "Check out my code repositories and contributions",
            },
            {
                title: "LinkedIn",
                url: "https://www.linkedin.com/in/minhduc030303/",
                description: "Connect with me professionally",
            },
        ],
    };

    // Check if it's a specific project type
    if (queryType.includes("_project")) {
        return {
            type: "projects",
            data: projectTemplates[queryType],
        };
    }

    // Check if it's a specific contact type
    if (queryType.includes("_contact")) {
        return {
            type: "contact",
            data: contactTemplates[queryType],
        };
    }

    // Check if it's a specific link type
    if (queryType.includes("_link")) {
        return {
            type: "links",
            data: linkTemplates[queryType],
        };
    }

    // Otherwise return the general category data
    if (structuredDataTemplates[queryType]) {
        return {
            type: queryType,
            data: structuredDataTemplates[queryType],
        };
    }

    return null;
}
