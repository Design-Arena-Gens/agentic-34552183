export const metadata = { title: 'About - Hackathon Radar' };

export default function AboutPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10 prose dark:prose-invert">
      <h1>About Hackathon Radar</h1>
      <p>
        Hackathon Radar continuously gathers hackathon listings from reputable sources and streams live updates to your browser. Our goal is to make it effortless to discover opportunities by consolidating real-time data in a single, clean interface.
      </p>
      <h2>Methodology</h2>
      <ul>
        <li>We fetch data from public listing pages (e.g., MLH, Devpost) with respectful rate limiting.</li>
        <li>We parse and normalize event details (name, dates, location, mode, prizes, link).</li>
        <li>We stream changes to clients via Server-Sent Events (SSE) for efficient, low-latency updates.</li>
      </ul>
      <h2>Ethics and Respect</h2>
      <p>
        We comply with each site's terms and robots directives where applicable and avoid excessive requests. If you are a site owner and have concerns, please contact us.
      </p>
    </main>
  );
}
