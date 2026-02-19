import Head from "next/head";
import Hero3D from "./components/Hero3D/Hero3D";

export default function Home() {
  return (
    <>
      <Head>
        <title>3D Hero - Interactive Experience</title>
        <meta name="description" content="Interactive 3D hero section" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main>
        <Hero3D
          title="Build the Future"
          subtitle="Interactive 3D experiences that captivate and engage your audience"
          ctaText="Explore Now"
        />

        {/* Additional page content */}
        <section className="min-h-screen bg-white p-12">
          <h2 className="text-4xl font-bold text-center">More Content Below</h2>
        </section>
      </main>
    </>
  );
}
