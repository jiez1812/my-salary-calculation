'use client';

import { useState, useEffect } from 'react';
import LanguageSelector from './LanguageSelector';
import ThemeToggle from './ThemeToggle';
import styles from './MobileMenu.module.css';

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const closeMenu = () => setIsOpen(false);

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <div className={styles.mobileMenu}>
      <button
        className={styles.hamburger}
        onClick={toggleMenu}
        aria-label="Toggle menu"
        aria-expanded={isOpen}
      >
        <span className={`${styles.line} ${isOpen ? styles.lineOpen : ''}`}></span>
        <span className={`${styles.line} ${isOpen ? styles.lineOpen : ''}`}></span>
        <span className={`${styles.line} ${isOpen ? styles.lineOpen : ''}`}></span>
      </button>

      <div className={styles.overlay} onClick={closeMenu} style={{ display: isOpen ? 'block' : 'none' }} />
      <div className={styles.menuPanel} style={{ transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}>
        <div className={styles.menuContent}>
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
