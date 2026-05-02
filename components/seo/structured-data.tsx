export function PersonSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Minh Duc Nguyen",
          url: "https://minhducnguyen.com",
          sameAs: [
            "https://github.com/MinDutch03",
            "https://www.linkedin.com/in/minhduc030303/",
            "https://x.com/MinDutch03"
          ],
          jobTitle: "Full Stack Developer",
          knowsAbout: ["Web Development", "AI", "TypeScript", "React", "Next.js"],
          image: "/profile.jpg",
          description: "Full Stack Developer specializing in Next.js, TypeScript, and Blockchain development."
        })
      }}
    />
  );
} 