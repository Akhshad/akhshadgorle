import React from "react";
import ImageSlider from "../components/ui/ImageSlider";
import Footer from "../components/Footer";

// Logo case study, laid out like /touriq. The files live in public/images/commply.
const slides = [
  { src: "/images/commply/01-cover.png", alt: "Commply Consulting logo design cover" },
  { src: "/images/commply/02-logo-mark.png", alt: "Commply Consulting logo mark" },
  { src: "/images/commply/03-wordmark.png", alt: "Commply Consulting wordmark" },
  { src: "/images/commply/04-primary-mark.png", alt: "Commply Consulting primary mark" },
  { src: "/images/commply/05-typography.png", alt: "Commply Consulting typography" },
  { src: "/images/commply/06-colors.png", alt: "Commply Consulting colours: Cerulean Blue, Deep Teal, Beige, Charcoal Black" },
  { src: "/images/commply/07-mockups.jpg", alt: "Commply Consulting logo mockups" },
];

const responsibilities = [
  "Designed the logo mark, wordmark and primary lockup",
  "Chose the typography",
  "Defined the colour palette: Cerulean Blue, Deep Teal, Beige and Charcoal Black",
  "Showed the logo in real-world mockups",
];

const tools = ["Adobe Illustrator", "Figma"];

const bullet =
  "pl-4 mb-2 relative before:content-['•'] before:absolute before:left-0 before:text-white before:font-bold";

export default function Commply() {
  return (
    <>
      <div className="mt-40">
        <h3 className="mt-20 text-4xl sm:text-7xl text-center font-bold relative z-20 bg-clip-text text-transparent bg-gradient-to-b from-neutral-300 to-black py-8">
          Commply Consulting
        </h3>
      </div>
      <div className="max-w-5xl mx-auto bg-black text-gray-200 rounded-lg mt-10 p-4 lg:p-8">
        <ImageSlider images={slides} />
        <h2 className="text-2xl mt-5 font-bold border-b border-gray-700 pb-2 mb-4">ABOUT THIS PROJECT</h2>
        <p className="mb-4 text-justify">
          Commply Consulting needed a logo that feels trustworthy and professional without being
          stiff. The identity pairs a clean mark and wordmark with a calm palette of cerulean blue
          and deep teal, balanced by warm beige and charcoal.
        </p>
        <h3 className="text-xl font-semibold border-b border-gray-700 pb-2 mb-4">Role in Project</h3>
        <ul className="list-none mb-4">
          <li className={bullet}>Logo Designer</li>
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
