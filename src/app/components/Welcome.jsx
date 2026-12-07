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

  // Everything here only matters while the section is on or near the screen, so one observer
  // drives it: the 12MB video isn't fetched with the page (it used to load twice on startup),
  // it pauses when far away, and the zoom loop only runs while it can be seen.
  useEffect(() => {
    const c = container.current;
    const v = video.current;
    if (!c || !v) return;
    v.muted = true; // React doesn't reliably set the muted attribute; iOS only autoplays muted video
    v.loop = true;

    let raf = 0;
    let near = false;
    const getScrollProgress = () => {
      const scrollProgress =
        stickyMask.current.offsetTop / (c.getBoundingClientRect().height - window.innerHeight);
      easedScrollProgress.current += (scrollProgress - easedScrollProgress.current) * easing;
      return easedScrollProgress.current;
    };
    const animate = () => {
      if (!stickyMask.current) return;
      // Hold the text at a readable size for the first stretch, then zoom exponentially so it
      // grows at an even pace (a linear zoom pushed it past the screen edges almost at once).
      const p = getScrollProgress();
      const t = Math.min(1, Math.max(0, (p - holdFor) / (1 - holdFor)));
      const size = initialMaskSize * Math.pow((initialMaskSize + targetMaskSize) / initialMaskSize, t);
      stickyMask.current.style.webkitMaskSize = size * 100 + "%";
      stickyMask.current.style.maskSize = size * 100 + "%";
      raf = requestAnimationFrame(animate);
    };

    const play = () => { if (near && !document.hidden) v.play().catch(() => {}); };
    const onVisibility = () => play();
    const io = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) {
        if (!v.getAttribute('src')) { v.src = '/images/INTS.mp4'; v.load(); }
        play();
        if (!raf) raf = requestAnimationFrame(animate);
      } else {
        v.pause();
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }, { rootMargin: '100% 0px' }); // start a screen early so it's already playing when it arrives
    io.observe(c);
    // resume if the browser paused it on its own (tab hidden, low-power mode, etc.)
    v.addEventListener('pause', play);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      v.removeEventListener('pause', play);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [easing, initialMaskSize, targetMaskSize, holdFor]);

  return (
   
    <main className={styles.main}>
      <div ref={container} className={styles.container}>
        <div ref={stickyMask} className={styles.stickyMask}>
          <video
            ref={video}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            disableRemotePlayback
            controlsList="nodownload nofullscreen noremoteplayback"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      </div>
    </main>
    
  );
}
