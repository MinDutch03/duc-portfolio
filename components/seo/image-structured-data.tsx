export function ProfileImagesSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ImageGallery",
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": "https://minhducnguyen.com",
          },
          about: {
            "@type": "Person",
            name: "Minh Duc Nguyen",
            description:
              "Software Engineer specializing in Next.js, TypeScript, and AI development.",
          },
          associatedMedia: [
            {
              "@type": "ImageObject",
              contentUrl: "https://minhducnguyen.com/minhducnguyen.jpg",
              name: "Minh Duc Nguyen - Software Engineer Primary Profile",
              description:
                "Primary profile photo of Minh Duc Nguyen, Software Engineer",
              encodingFormat: "image/jpeg",
              width: "800",
              height: "800",
            },
            {
              "@type": "ImageObject",
              contentUrl: "https://minhducnguyen.com/profile.jpg",
              name: "Minh Duc Nguyen - Software Engineer Alternate Profile",
              description:
                "Secondary profile photo of Minh Duc Nguyen, showcasing professional appearance",
              encodingFormat: "image/jpeg",
              width: "800",
              height: "800",
            },
          ],
        }),
      }}
    />
  );
}
