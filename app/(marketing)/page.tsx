import Hero from "../../components/home/Hero";

import WhyChooseUs from "../../components/home/WhyChooseUs";
import CourseHighlights from "../../components/home/CourseHighlights";
import Community from "../../components/home/Community";
import VantaBackground from "../../components/marketing/VantaBackground";

export default function Home() {
  return (
    <main className="min-h-screen bg-transparent pb-20 relative">
      <VantaBackground />
      <Hero />

      <WhyChooseUs />
      <CourseHighlights />
      <Community />
    </main>
  );
}
