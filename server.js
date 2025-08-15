const express = require('express');
const { chromium } = require('playwright');

const app = express();
app.use(express.json());

let browser, page;

app.get('/login', async (req, res) => {
  if (!browser) {
    browser = await chromium.launch({
      headless: false, // show browser for QR
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const context = await browser.newContext();
    page = await context.newPage();
    await page.goto('https://web.whatsapp.com');
  }
  // Just return simple HTML telling user to check Render logs for QR code
  res.send(`<h1>Check the Render logs for the WhatsApp Web QR code</h1>`);
});

app.post('/send', async (req, res) => {
  const { contact, message, delaySeconds } = req.body;
  if (!page) return res.status(400).send('Not logged in');

  setTimeout(async () => {
    // Search for contact
    await page.click('div[title="Search input textbox"]', { timeout: 60000 });
    await page.fill('div[title="Search input textbox"]', contact);
    await page.keyboard.press('Enter');

    // Type and send message
    await page.type('div[contenteditable="true"][data-tab="10"]', message);
    await page.keyboard.press('Enter');
  }, delaySeconds * 1000);

  res.send({ status: 'Scheduled' });
});

const port = process.env.PORT || 10000;
app.listen(port, () => {
  console.log(`Server running on ${port}`);
});
