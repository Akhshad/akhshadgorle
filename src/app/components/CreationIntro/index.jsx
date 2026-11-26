'use client';
import { useEffect, useRef } from 'react';
import styles from './style.module.scss';
import { startCreation } from './creation';

// Scroll-driven "Creation of Adam" intro that plays between the preloader and the hero.
// The portal tears open onto the hero photo, then the real hero section takes over in place.
export default function CreationIntro() {
  const track = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const err = useRef(null);

  useEffect(() => {
    return startCreation({
      track: track.current,
      stage: stage.current,
      canvas: canvas.current,
      err: err.current,
      handoffClass: styles.handoff,
    });
  }, []);

  return (
    <section ref={track} className={styles.track}>
      <div ref={stage} className={styles.stage}>
        <canvas
          ref={canvas}
          className={styles.gl}
          aria-label="Adam and God from the Sistine Chapel ceiling reach toward each other; scroll to bring their fingers together."
        />
        <div ref={err} className={styles.err} hidden>
          This browser doesn&apos;t support WebGL2, so the animation can&apos;t play.
        </div>
      </div>
    </section>
  );
}
