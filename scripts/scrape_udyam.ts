import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

interface FormField {
  id: string;
  label: string;
  type: string;
  validation?: {
    pattern?: string;
    required?: boolean;
    maxLength?: number;
    minLength?: number;
  };
  options?: string[];
}

interface FormStep {
  name: string;
  fields: FormField[];
  nextButton?: string;
  previousButton?: string;
}

async function scrapeUdyamForm() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  console.log('Navigating to Udyam Registration portal...');
  await page.goto('https://udyamregistration.gov.in/UdyamRegistration.aspx', {
    waitUntil: 'networkidle0',
  });

  // Step 1: Aadhaar + OTP Validation
  const step1: FormStep = {
    name: 'Aadhaar Validation',
    fields: [],
  };

  // Extract Aadhaar input field
  const aadhaarField = await page.evaluate(() => {
    const input = document.querySelector('input[id*="aadhaar"]');
    const label = document.querySelector('label[for*="aadhaar"]');
    return {
      id: input?.id || '',
      label: label?.textContent?.trim() || 'Aadhaar Number',
      type: 'text',
      validation: {
        pattern: '^[0-9]{12}$',
        required: true,
        maxLength: 12,
        minLength: 12,
      },
    };
  });

  step1.fields.push(aadhaarField);

  // Click on Send OTP button
  await page.click('input[id*="btnSendOTP"]');
  await page.waitForTimeout(2000);

  // Extract OTP field
  const otpField = await page.evaluate(() => {
    const input = document.querySelector('input[id*="txtotp"]');
    const label = document.querySelector('label[for*="txtotp"]');
    return {
      id: input?.id || '',
      label: label?.textContent?.trim() || 'Enter OTP',
      type: 'text',
      validation: {
        pattern: '^[0-9]{6}$',
        required: true,
        maxLength: 6,
        minLength: 6,
      },
    };
  });

  step1.fields.push(otpField);

  // Step 2: PAN Validation
  const step2: FormStep = {
    name: 'PAN Validation',
    fields: [],
  };

  // Click next to go to PAN step (you might need to adjust this based on actual portal behavior)
  await page.click('input[id*="btnVerify"]');
  await page.waitForTimeout(2000);

  // Extract PAN input field
  const panField = await page.evaluate(() => {
    const input = document.querySelector('input[id*="pan"]');
    const label = document.querySelector('label[for*="pan"]');
    return {
      id: input?.id || '',
      label: label?.textContent?.trim() || 'PAN Number',
      type: 'text',
      validation: {
        pattern: '^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$',
        required: true,
        maxLength: 10,
        minLength: 10,
      },
    };
  });

  step2.fields.push(panField);

  await browser.close();

  // Save the form schema
  const formSchema = {
    steps: [step1, step2],
  };

  const schemaPath = path.join(__dirname, '..', 'lib', 'udyam-form-schema.json');
  fs.writeFileSync(schemaPath, JSON.stringify(formSchema, null, 2));
  console.log('Form schema saved to:', schemaPath);
}

// Run the scraper
scrapeUdyamForm().catch(console.error);
