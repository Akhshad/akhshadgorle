import React from "react";
import ImageSlider from "../components/ui/ImageSlider";
import Footer from "../components/Footer";

// Branding case study, laid out like the other graphic design project pages (see /jic).
// Add or reorder slides here; the files live in public/images/touriq.
const slides = Array.from({ length: 15 }, (_, i) => ({
  src: `/images/touriq/${String(i + 1).padStart(2, "0")}.jpg`,
  alt: i === 0 ? "TourIQ brand guidelines cover" : `TourIQ brand guidelines, page ${i + 1}`,
}));

const responsibilities = [
  "Designed the TourIQ logo",
  "Built the brand identity: colour palette, typography and logo usage",
  "Put together the brand guidelines document",
  "Applied the brand across the website and marketing material",
];

const tools = ["Adobe Illustrator", "Figma"];

const bullet =
  "pl-4 mb-2 relative before:content-['•'] before:absolute before:left-0 before:text-white before:font-bold";

export default function TourIQ() {
  return (
    <>
      <div className="mt-40">
        <h3 className="mt-20 text-4xl sm:text-7xl text-center font-bold relative z-20 bg-clip-text text-transparent bg-gradient-to-b from-neutral-300 to-black py-8">
          TourIQ
        </h3>
      </div>
      <div className="max-w-5xl mx-auto bg-black text-gray-200 rounded-lg mt-10 p-4 lg:p-8">
        <ImageSlider images={slides} />
        <h2 className="text-2xl mt-5 font-bold border-b border-gray-700 pb-2 mb-4">ABOUT THIS PROJECT</h2>
        <p className="mb-4 text-justify">
          TourIQ brings dynamic pricing to tour and activity operators. Every departure is priced on
          what its day is worth, and approved prices are pushed straight to FareHarbor and Peek Pro.
          The brand needed to feel smart and data-driven while staying approachable for the operators
          who use it every day.
        </p>
        <h3 className="text-xl font-semibold border-b border-gray-700 pb-2 mb-4">Role in Project</h3>
        <ul className="list-none mb-4">
          <li className={bullet}>Logo &amp; Brand Designer</li>
        </ul>
        <h3 className="text-xl font-semibold border-b border-gray-700 pb-2 mb-4">My Responsibilities</h3>
        <ul className="list-none mb-4">
          {responsibilities.map((r) => (
            <li key={r} className={bullet}>{r}</li>
          ))}
        </ul>
        <h3 className="text-xl font-semibold border-b border-gray-700 pb-2 mb-4">Tools Used</h3>
        <ul className="list-none">
          {tools.map((t) => (
            <li key={t} className={bullet}>{t}</li>
          ))}
        </ul>
      </div>
      <Footer />
    </>
  );
}
