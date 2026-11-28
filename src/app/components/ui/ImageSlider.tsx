"use client";
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

// Same slider as the per-project swiperN files, but it takes its images as a prop,
// so a new project page doesn't need its own copy.
export default function ImageSlider({ images }: { images: { src: string; alt: string }[] }) {
  return (
    <Swiper pagination={{ dynamicBullets: true }} modules={[Pagination]} centeredSlides className="mySwiper">
      {images.map((img) => (
        <SwiperSlide key={img.src}>
          {/* full width at the slide's own 16:9 shape (the old swiper.module.css fixed slides at 300px tall) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.src} alt={img.alt} loading="lazy" className="w-full aspect-video object-contain rounded-lg" />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
