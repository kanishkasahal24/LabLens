const pdfParseModule = require('pdf-parse');
const Tesseract = require('tesseract.js');
const ParameterReference = require('../models/ParameterReference');
const { getParameterStatus, getSeverity, getRangeForAgeSex } = require('./parameterStatus');

/**
 * Normalizes text to assist in biomarker matching
 */
const normalizeText = (text) => {
  return (text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
};

/**
 * Extracts raw text from a PDF Buffer
 * Supports both v1 (function) and v2+ (PDFParse class instance) of pdf-parse
 */
const extractTextFromPDF = async (pdfBuffer) => {
  try {
    if (typeof pdfParseModule === 'function') {
      const data = await pdfParseModule(pdfBuffer);
      return data.text || '';
    } else if (pdfParseModule.PDFParse) {
      const parser = new pdfParseModule.PDFParse({ data: pdfBuffer });
      const result = await parser.getText();
      return result?.text || '';
    } else if (typeof pdfParseModule.default === 'function') {
      const data = await pdfParseModule.default(pdfBuffer);
      return data.text || '';
    }
    return '';
  } catch (err) {
    console.error('PDF parsing error:', err.message);
    throw err;
  }
};

/**
 * Optical Character Recognition (OCR) for image files (PNG, JPG, etc.)
 */
const extractTextWithOCR = async (imageBuffer) => {
  try {
    const { data: { text } } = await Tesseract.recognize(imageBuffer, 'eng', {
      logger: () => {} // quiet mode
    });
    return text || '';
  } catch (err) {
    console.error('Tesseract OCR error:', err.message);
    throw err;
  }
};

/**
 * Render each page of a scanned PDF to an image using pdfjs-dist + @napi-rs/canvas, then run OCR
 */
const extractTextFromScannedPDF = async (pdfBuffer) => {
  const { createCanvas } = require('@napi-rs/canvas');
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

  const uint8Array = new Uint8Array(pdfBuffer);
  const loadingTask = pdfjsLib.getDocument({ data: uint8Array, useSystemFonts: true });
  const pdfDoc = await loadingTask.promise;

  let fullText = '';
  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
    const context = canvas.getContext('2d');

    await page.render({ canvasContext: context, viewport }).promise;
    const pngBuffer = canvas.toBuffer('image/png');
    const pageText = await extractTextWithOCR(pngBuffer);
    if (pageText) {
      fullText += pageText + '\n';
    }
  }

  return fullText;
};

/**
 * Heuristic metadata extraction (Lab Name, Dates, Sample Type)
 */
const extractMetadata = (text) => {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  let labName = '';
  let testDate = null;
  let sampleType = 'Venous Blood';

  // Common lab brand keywords
  const knownLabs = [
    'Quest Diagnostics',
    'LabCorp',
    'Metropolis',
    'Apex Health',
    'Dr. Lal PathLabs',
    'Thyrocare',
    'SRL Diagnostics',
    'City Diagnostics'
  ];

  for (const lab of knownLabs) {
    if (new RegExp(lab, 'i').test(text)) {
      labName = lab;
      break;
    }
  }

  // If lab name not matched, look for common lines with "Pathology", "Diagnostics", "Laboratory", "Hospital", "Clinic"
  if (!labName) {
    for (let i = 0; i < Math.min(lines.length, 15); i++) {
      const line = lines[i];
      if (/laboratory|pathology|diagnostic|clinic|hospital/i.test(line) && line.length < 60) {
        labName = line;
        break;
      }
    }
  }

  if (!labName && lines.length > 0) {
    // First non-empty header line
    labName = lines[0].substring(0, 50);
  }

  // Detect Sample Date
  // Formats: DD/MM/YYYY, YYYY-MM-DD, DD-MMM-YYYY
  const parseDateString = (dStr) => {
    const currentMaxYear = new Date().getFullYear() + 1;
    const months = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
    };

    // 1. YYYY-MM-DD (or YYYY/MM/DD, YYYY.MM.DD)
    let m = dStr.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (m) {
      const year = Number(m[1]);
      const month = Number(m[2]);
      const day = Number(m[3]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year > 2000 && year <= currentMaxYear) {
        const d = new Date(year, month - 1, day);
        if (d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day) {
          return d;
        }
      }
      return null;
    }

    // 2. DD-MMM-YYYY (or DD/MMM/YYYY, DD MMM YYYY)
    m = dStr.match(/^(\d{1,2})[-/.\s]([A-Za-z]{3})[-/.\s](\d{2,4})$/);
    if (m) {
      const day = Number(m[1]);
      const monthIdx = months[m[2].toLowerCase()];
      const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
      if (monthIdx !== undefined && day >= 1 && day <= 31 && year > 2000 && year <= currentMaxYear) {
        const d = new Date(year, monthIdx, day);
        if (d.getFullYear() === year && d.getMonth() === monthIdx && d.getDate() === day) {
          return d;
        }
      }
      return null;
    }

    // 3. DD/MM/YYYY (or DD-MM-YYYY, DD.MM.YYYY)
    m = dStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
    if (m) {
      const day = Number(m[1]);
      const month = Number(m[2]);
      const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year > 2000 && year <= currentMaxYear) {
        const d = new Date(year, month - 1, day);
        if (d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day) {
          return d;
        }
      }
      return null;
    }

    return null;
  };

  const dateRegex = /\b(\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.\s][A-Za-z]{3}[-/.\s]\d{2,4}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})\b/g;
  const dateMatches = text.match(dateRegex);
  if (dateMatches && dateMatches.length > 0) {
    for (const dStr of dateMatches) {
      const parsed = parseDateString(dStr.trim());
      if (parsed) {
        testDate = parsed;
        break;
      }
    }
  }

  // Specimen Detection
  if (/urine/i.test(text)) {
    sampleType = 'Urine Sample';
  } else if (/capillary/i.test(text)) {
    sampleType = 'Capillary Blood';
  }

  return {
    labName: labName || 'Diagnostic Laboratory',
    testDate,
    sampleType
  };
};

/**
 * Core clinical extraction engine that maps PDF lines to ParameterReferences
 */
const parseBiomarkersFromText = async (text, patientProfile = null) => {
  const references = await ParameterReference.find({});
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  const age = patientProfile ? calculateAge(patientProfile.dateOfBirth) : null;
  const sex = patientProfile?.sex || 'male';

  const extractedParams = [];
  const matchedRefIds = new Set();
  const usedLineIndices = new Set();

  for (const ref of references) {
    // Names to check: canonicalName + all aliases
    const aliases = [ref.canonicalName, ...(ref.aliases || [])];

    let foundLine = null;
    let foundLineIdx = -1;
    let matchedAlias = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const alias of aliases) {
        // Match word boundaries or clean token match
        const escaped = alias.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, 'i');

        if (pattern.test(line)) {
          foundLine = line;
          foundLineIdx = i;
          matchedAlias = alias;
          break;
        }
      }
      if (foundLine) break;
    }

    if (!foundLine) continue;

    // Check if we already added this canonical parameter
    if (matchedRefIds.has(ref._id.toString())) continue;

    const range = getRangeForAgeSex(ref, age, sex);

    if (ref.resultType === 'text') {
      // Look for text indicators like Negative, Nil, Positive, Present, Trace
      const textMatch = foundLine.match(/\b(non-reactive|non reactive|not detected|not present|negative|nil|positive|present|trace|absent|reactive|normal|abnormal|cloudy|turbid|clear|1\+|2\+|3\+|4\+)\b/i);
      const textVal = textMatch ? textMatch[0] : '';
      const needsReview = !textMatch;
      const status = textVal
        ? getParameterStatus(null, null, null, 'text', textVal, range.referenceText || 'Negative')
        : 'normal';
      const severity = textVal
        ? getSeverity(null, null, null, status, 'text', textVal)
        : 'none';

      extractedParams.push({
        name: ref.canonicalName,
        panel: ref.panel,
        bodySystem: ref.bodySystem,
        resultType: 'text',
        value: null,
        textValue: textVal,
        unit: ref.unit || '',
        normalRangeLow: null,
        normalRangeHigh: null,
        referenceText: range.referenceText || 'Negative / Nil',
        status,
        severity,
        confidence: needsReview ? 'low' : 'high',
        needsReview
      });
      matchedRefIds.add(ref._id.toString());
    } else {
      // Numeric Biomarker
      // Extract numeric values from the line (supports Indian 2,50,000 and Western 250,000 grouping)
      let sanitizedLine = foundLine.replace(new RegExp(matchedAlias.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i'), '');
      let numMatches = sanitizedLine.match(/\b\d+(?:,\d+)*(?:\.\d+)?\b/g);

      // Multi-line fallback: if value is on a subsequent line (e.g. after Method: / Machine: lines)
      let valueLineIdx = foundLineIdx;
      if ((!numMatches || numMatches.length === 0) && foundLineIdx !== -1) {
        for (let offset = 1; offset <= 6 && foundLineIdx + offset < lines.length; offset++) {
          const nextLine = lines[foundLineIdx + offset];
          if (/^(method|machine|instrument|note|remarks|interpretation)\s*:/i.test(nextLine)) {
            continue;
          }
          const nextMatches = nextLine.match(/\b\d+(?:,\d+)*(?:\.\d+)?\b/g);
          if (nextMatches && nextMatches.length > 0) {
            sanitizedLine = nextLine;
            numMatches = nextMatches;
            valueLineIdx = foundLineIdx + offset;
            break;
          }
        }
      }

      if (numMatches && numMatches.length > 0) {
        // Typically the first number following the name is the patient's measured value
        const measuredVal = parseFloat(numMatches[0].replace(/,/g, ''));

        // Check for unit mismatch between line and reference unit
        const unitRegex = /\b(lakhs?\/cumm|lakhs?\/ul|cells\/cumm|cells\/ul|\/cumm|10\^3\/ul|10\^6\/ul|k\/ul|mg\/dl|mmol\/l|g\/dl|g\/l|u\/l|iu\/l|miu\/ml|ng\/ml|pg\/ml|ug\/dl|fl|pg)\b|%/i;
        const lineUnitMatch = sanitizedLine.match(unitRegex);
        const normalizeUnit = (u) => (u || '').toLowerCase().replace(/\s+/g, '').replace(/lakhs/g, 'lakh').replace(/µ/g, 'u');
        const lineUnit = lineUnitMatch ? normalizeUnit(lineUnitMatch[0]) : '';
        const refUnit = normalizeUnit(ref.unit);
        const unitMismatch = Boolean(lineUnit && refUnit && lineUnit !== refUnit);

        // If there are more numbers, check if low and high ranges can be extracted
        let detectedLow = unitMismatch ? null : range.low;
        let detectedHigh = unitMismatch ? null : range.high;
        let hasInlineRange = false;

        if (numMatches.length >= 3) {
          const possibleLow = parseFloat(numMatches[1].replace(/,/g, ''));
          const possibleHigh = parseFloat(numMatches[2].replace(/,/g, ''));
          if (!isNaN(possibleLow) && !isNaN(possibleHigh) && possibleLow < possibleHigh) {
            detectedLow = possibleLow;
            detectedHigh = possibleHigh;
            hasInlineRange = true;
          }
        }

        const needsReview = unitMismatch && !hasInlineRange;
        const status = needsReview ? 'normal' : getParameterStatus(measuredVal, detectedLow, detectedHigh, 'numeric');
        const severity = needsReview ? 'none' : getSeverity(measuredVal, detectedLow, detectedHigh, status, 'numeric');

        extractedParams.push({
          name: ref.canonicalName,
          panel: ref.panel,
          bodySystem: ref.bodySystem,
          resultType: 'numeric',
          value: measuredVal,
          textValue: '',
          unit: lineUnitMatch ? lineUnitMatch[0] : (ref.unit || ''),
          normalRangeLow: detectedLow,
          normalRangeHigh: detectedHigh,
          referenceText: '',
          status,
          severity,
          confidence: needsReview ? 'low' : 'high',
          needsReview,
          ...(needsReview ? { reviewReason: `Unit mismatch (${lineUnitMatch[0]} vs ${ref.unit})` } : {})
        });
        matchedRefIds.add(ref._id.toString());
        if (foundLineIdx !== -1) usedLineIndices.add(foundLineIdx);
        if (valueLineIdx !== -1) usedLineIndices.add(valueLineIdx);
      }
    }
  }

  // Generic fallback for biomarkers not in ParameterReference
  const extractedNamesLower = new Set(extractedParams.map((p) => p.name.toLowerCase()));
  const genericUnitRegex = /^([<>]?\s*\d+(?:,\d+)*(?:\.\d+)?)\s+(%|mg\/dl|g\/dl|gm\/dl|mg\/l|g\/l|u\/l|iu\/l|ug\/dl|µg\/dl|ng\/ml|pg\/ml|µiu\/ml|uiu\/ml|miu\/ml|10\^3\/ul|10\^3\/µl|10\^6\/ul|10\^6\/µl|fl|pg|ratio|ml\/min\/1\.73m2|mm\/1st hour|lakhs?\/cumm|cells\/cumm|\/cumm|mmol\/l)\b(.*)$/i;

  for (let i = 0; i < lines.length; i++) {
    if (usedLineIndices.has(i)) continue;
    const line = lines[i];

    // Skip metadata, headers, and narrative lines
    if (line.length > 90 || /^(patient|age|order|referred|customer|sample|barcode|report|department|test name|method|machine|page \d|sin no|remarks|interpretation|\d+\.)/i.test(line)) {
      continue;
    }

    const m = line.match(genericUnitRegex);
    if (!m) continue;

    const rawVal = m[1].replace(/[<>]/g, '').replace(/,/g, '').trim();
    const measuredVal = parseFloat(rawVal);
    if (isNaN(measuredVal)) continue;

    const unit = m[2];
    const rest = (m[3] || '').trim();

    // Find test name from preceding lines (skipping Method:/Machine:)
    let testName = '';
    for (let back = 1; back <= 4 && i - back >= 0; back++) {
      if (usedLineIndices.has(i - back)) break;
      const prev = lines[i - back];
      if (/^(method|machine|instrument|note|remarks|interpretation)\s*:/i.test(prev)) {
        continue;
      }
      if (prev.length <= 70 && !/^(department|test name|value|unit|bio\. ref)/i.test(prev)) {
        testName = prev;
      }
      break;
    }

    if (!testName || extractedNamesLower.has(testName.toLowerCase())) continue;

    // Try to parse reference range from rest of line (e.g. "4.2 - 5.7" or "33-98")
    let low = null;
    let high = null;
    const rangeMatch = rest.match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
    if (rangeMatch) {
      low = parseFloat(rangeMatch[1]);
      high = parseFloat(rangeMatch[2]);
    }

    const status = getParameterStatus(measuredVal, low, high, 'numeric');
    const severity = getSeverity(measuredVal, low, high, status, 'numeric');

    extractedParams.push({
      name: testName,
      panel: 'General',
      bodySystem: 'general',
      resultType: 'numeric',
      value: measuredVal,
      textValue: '',
      unit,
      normalRangeLow: low,
      normalRangeHigh: high,
      referenceText: '',
      status,
      severity,
      confidence: 'medium',
      needsReview: false
    });
    extractedNamesLower.add(testName.toLowerCase());
    usedLineIndices.add(i);
  }

  return extractedParams;
};

const calculateAge = (dob) => {
  if (!dob) return null;
  const diffMs = Date.now() - new Date(dob).getTime();
  const ageDate = new Date(diffMs);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

module.exports = {
  extractTextFromPDF,
  extractTextWithOCR,
  extractTextFromScannedPDF,
  extractMetadata,
  parseBiomarkersFromText
};
