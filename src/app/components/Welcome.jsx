'use client';
import { useRef, useEffect } from 'react';
import styles from './page.module.css';
export default function Home() {
  
  const container = useRef(null);
  const stickyMask = useRef(null);
  const video = useRef(null);

  const initialMaskSize = 0.8;
  const targetMaskSize = 150;
  const easing = 0.15;
  const holdFor = 0.2; // share of the section's scroll spent showing the text before the zoom
  const easedScrollProgress = useRef(0); // Use useRef to preserve value across renders

  useEffect(() => {
    const animate = () => {
      if (!stickyMask.current || !container.current) return;
      // Hold the text at a readable size for the first stretch, then zoom exponentially so it
      // grows at an even pace (a linear zoom pushed it past the screen edges almost at once).
      const p = getScrollProgress();
      const t = Math.min(1, Math.max(0, (p - holdFor) / (1 - holdFor)));
      const size = initialMaskSize * Math.pow((initialMaskSize + targetMaskSize) / initialMaskSize, t);
      stickyMask.current.style.webkitMaskSize = size * 100 + "%";
      stickyMask.current.style.maskSize = size * 100 + "%";
      requestAnimationFrame(animate);
    };

    const getScrollProgress = () => {
      if (!stickyMask.current || !container.current) return 0;
      const scrollProgress =
        stickyMask.current.offsetTop / (container.current.getBoundingClientRect().height - window.innerHeight);
      const delta = scrollProgress - easedScrollProgress.current; // Access current value
      easedScrollProgress.current += delta * easing; // Update current value
      return easedScrollProgress.current;
    };

    requestAnimationFrame(animate);
  }, [easing, initialMaskSize, targetMaskSize, holdFor, container]); // Added container to dependencies

  // Background loop: no controls. React doesn't reliably set the muted *attribute*, and iOS only
  // autoplays muted inline video, so set it on the element and start playback ourselves.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.loop = true;
    const play = () => v.play().catch(() => {});
    play();
    // resume if the browser paused it (tab hidden, low-power mode, etc.)
    v.addEventListener('pause', play);
    document.addEventListener('visibilitychange', play);
    return () => {
      v.removeEventListener('pause', play);
      document.removeEventListener('visibilitychange', play);
    };
  }, []);

  return (
   
    <main className={styles.main}>
      <div ref={container} className={styles.container}>
        <div ref={stickyMask} className={styles.stickyMask}>
          <video
            ref={video}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            controlsList="nodownload nofullscreen noremoteplayback"
            aria-hidden="true"
            tabIndex={-1}
          >
            <source src="/images/INTS.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
    </main>
    
  );
}
