'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import styles from './BuyMeCoffee.module.css';

export default function BuyMeCoffee() {
  const t = useTranslations();

  useEffect(() => {
    // Load the Buy Me a Coffee script
    const script = document.createElement('script');
    script.src = 'https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js';
    script.setAttribute('data-name', 'bmc-button');
    script.setAttribute('data-slug', 'jieztee');
    script.setAttribute('data-color', '#FFDD00');
    script.setAttribute('data-emoji', '');
    script.setAttribute('data-font', 'Cookie');
    script.setAttribute('data-text', 'Buy me a coffee');
    script.setAttribute('data-outline-color', '#000000');
    script.setAttribute('data-font-color', '#000000');
    script.setAttribute('data-coffee-color', '#ffffff');
    script.async = true;

    document.body.appendChild(script);

    return () => {
      // Cleanup script on unmount
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return (
    <div className={styles.bmcWrapper}>
      <div className={styles.bmcContent}>
        <p className={styles.bmcText}>
          {t('support.message')}
        </p>
        <a
          href="https://www.buymeacoffee.com/jieztee"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.bmcButton}
        >
          <img
            src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
            alt="Buy Me A Coffee"
            className={styles.bmcImage}
          />
        </a>
      </div>
    </div>
  );
}
