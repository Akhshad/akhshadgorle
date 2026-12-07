'use client'; // Mark `Header` as a Client Component (Solution 1)
import { useEffect, useRef, useState } from 'react';
import styles from './style.module.scss';
import { usePathname } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import Nav from './nav'; // Import the Nav component
import gsap from 'gsap';
import Rounded from '../../common/RoundedButton';
import Magnetic from '../../common/Magnetic';

export default function Header() {
  const header = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [tucked, setTucked] = useState(false);
  const pathname = usePathname();
  const button = useRef(null);

  // Handle pathname changes to reset active state
  useEffect(() => {
    setIsActive(false); // Reset active state on pathname change
  }, [pathname]); // Only depend on pathname

  // The header is pinned to the top (see style.module.scss) only while the Creation intro
  // and the hero are on screen; below the hero it stays tucked away.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      const hero = document.querySelector('[data-hero]');
      // Home: stay through the intro and hero. Other pages: only at the very top, so it
      // never floats over the page's own content.
      setTucked(hero ? hero.getBoundingClientRect().bottom < 80 : window.scrollY > 40);
    };
    // re-check on the next frame too, so a big jump is measured after layout settles
    const onScroll = () => { check(); cancelAnimationFrame(raf); raf = requestAnimationFrame(check); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // The round menu button (desktop/tablet) takes over once the header tucks away, and hides
  // again when the header comes back, so the two never overlap.
  useEffect(() => {
    gsap.to(button.current, { scale: tucked ? 1 : 0, duration: 0.25, ease: "power1.out" });
  }, [tucked]);

  return (
    <>
     <div ref={header} className={`${styles.header} ${tucked ? styles.tucked : ''}`}>
            <div className={styles.logo}>
                <p className={styles.copyright}>©</p>
                <div className={styles.name}>
                    <p className={styles.codeBy}>Code by</p>
                    <p className={styles.dennis}>Akhshad</p>
                    <p className={styles.snellenberg}>Gorle</p>
                </div>
            </div>
        
        <div className={styles.nav}>
          <Magnetic>
            <div className={styles.el}>
              <a href='/'>Home</a>
              <div className={styles.indicator}></div>
            </div>
          </Magnetic>
          <Magnetic>
            <div className={styles.el}>
              <a href="https://www.behance.net/akhshadgorle" target="_blank" rel="noopener noreferrer">Behance</a>
              <div className={styles.indicator}></div>
            </div>
          </Magnetic>
          {/* <Magnetic>
            <div className={styles.el}>
              <a href="/contact" target="_blank" rel="noopener noreferrer">Contact</a>
              <div className={styles.indicator}></div>
            </div>
          </Magnetic> */}
        </div>
      </div>
      <div ref={button} className={styles.headerButtonContainer}>
            <Rounded onClick={() => {setIsActive(!isActive)}} className={`${styles.button}`}>
                <div className={`${styles.burger} ${isActive ? styles.burgerActive : ""}`}></div>
            </Rounded>
        </div>
        <AnimatePresence mode="wait">
            {isActive && <Nav />}
        </AnimatePresence>
        </>
  );
}
