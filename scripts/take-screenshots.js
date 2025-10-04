const puppeteer = require('puppeteer');
const path = require('path');

async function takeScreenshots() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });

    // Navigate to the app
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Screenshot 1: Main calculator interface (empty state)
    console.log('Taking screenshot 1: Main interface...');
    const calculatorElement = await page.$('[class*="calculatorCard"]');
    if (calculatorElement) {
      await calculatorElement.screenshot({
        path: path.join(__dirname, '../doc_img/calculator-interface.png')
      });
      console.log('✓ Saved: calculator-interface.png');
    }

    // Screenshot 2: Fill in sample data for gross-to-net calculation
    console.log('Taking screenshot 2: Gross to Net calculation...');
    await page.type('input[aria-label="Gross Salary"]', '5000');

    // Find and click the Calculate button by text content
    const calculateButton = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find(btn => btn.textContent.includes('Calculate'));
    });
    if (calculateButton) {
      await calculateButton.asElement().click();
    }
    await new Promise(resolve => setTimeout(resolve, 1000));

    const resultsElement = await page.$('[class*="results"]');
    if (resultsElement) {
      await resultsElement.screenshot({
        path: path.join(__dirname, '../doc_img/calculation-results.png')
      });
      console.log('✓ Saved: calculation-results.png');
    }

    // Screenshot 3: Language selector
    console.log('Taking screenshot 3: Language selector...');
    await page.click('[class*="languageSelector"]');
    await new Promise(resolve => setTimeout(resolve, 500));

    const languageDropdown = await page.$('[class*="languageDropdown"]');
    if (languageDropdown) {
      await languageDropdown.screenshot({
        path: path.join(__dirname, '../doc_img/language-selector.png')
      });
      console.log('✓ Saved: language-selector.png');
    }

    // Close language dropdown
    await page.keyboard.press('Escape');
    await new Promise(resolve => setTimeout(resolve, 300));

    // Screenshot 4: Switch to Net to Gross mode
    console.log('Taking screenshot 4: Net to Gross mode...');
    const netToGrossButton = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find(btn => btn.textContent.includes('Net to Gross'));
    });
    if (netToGrossButton) {
      await netToGrossButton.asElement().click();
    }
    await new Promise(resolve => setTimeout(resolve, 500));

    const netToGrossCard = await page.$('[class*="calculatorCard"]');
    if (netToGrossCard) {
      await netToGrossCard.screenshot({
        path: path.join(__dirname, '../doc_img/net-to-gross-mode.png')
      });
      console.log('✓ Saved: net-to-gross-mode.png');
    }

    // Screenshot 5: Mobile view
    console.log('Taking screenshot 5: Mobile view...');
    await page.setViewport({ width: 375, height: 812 });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    await new Promise(resolve => setTimeout(resolve, 1000));

    await page.screenshot({
      path: path.join(__dirname, '../doc_img/mobile-view.png'),
      fullPage: true
    });
    console.log('✓ Saved: mobile-view.png');

    // Screenshot 6: Dark theme (desktop)
    console.log('Taking screenshot 6: Dark theme...');
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Click theme toggle
    const themeToggle = await page.$('[class*="themeToggle"]');
    if (themeToggle) {
      await themeToggle.click();
      await new Promise(resolve => setTimeout(resolve, 500));

      const darkThemeCalculator = await page.$('[class*="calculatorCard"]');
      if (darkThemeCalculator) {
        await darkThemeCalculator.screenshot({
          path: path.join(__dirname, '../doc_img/dark-theme.png')
        });
        console.log('✓ Saved: dark-theme.png');
      }
    }

    console.log('\n✅ All screenshots captured successfully!');
  } catch (error) {
    console.error('Error taking screenshots:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

takeScreenshots();
