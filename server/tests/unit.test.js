const assert = require('assert');
const { getParameterStatus, getSeverity, getRangeForAgeSex } = require('../utils/parameterStatus');
const { calculateHealthScore, getVitalsGrid, getCriticalParameters, getRuleBasedAdvisory } = require('../utils/analysisEngine');
const { canAccessReport } = require('../utils/accessControl');
const { extractMetadata, parseBiomarkersFromText } = require('../utils/pdfParser');
const ParameterReference = require('../models/ParameterReference');
const mongoose = require('mongoose');

async function runTests() {
  console.log('Running LabLens Unit & Security Tests...\n');
  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`✕ ${name}`);
      console.error(`  Error: ${err.message}`);
      failed++;
    }
  }

  async function asyncTest(name, fn) {
    try {
      await fn();
      console.log(`✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`✕ ${name}`);
      console.error(`  Error: ${err.message}`);
      failed++;
    }
  }

  // 1. Parameter Status Tests
  test('getParameterStatus - numeric normal', () => {
    assert.strictEqual(getParameterStatus(14.0, 12.0, 16.0), 'normal');
  });

  test('getParameterStatus - numeric low', () => {
    assert.strictEqual(getParameterStatus(10.5, 12.0, 16.0), 'low');
  });

  test('getParameterStatus - numeric high', () => {
    assert.strictEqual(getParameterStatus(18.2, 12.0, 16.0), 'high');
  });

  test('getParameterStatus - text positive is abnormal', () => {
    assert.strictEqual(getParameterStatus(null, null, null, 'text', 'Positive', 'Negative'), 'abnormal');
  });

  test('getParameterStatus - text negative is normal', () => {
    assert.strictEqual(getParameterStatus(null, null, null, 'text', 'Negative', 'Negative'), 'normal');
  });

  // 2. Severity Calculation Tests
  test('getSeverity - normal status gives none', () => {
    assert.strictEqual(getSeverity(14.0, 12.0, 16.0, 'normal'), 'none');
  });

  test('getSeverity - <10% outside gives mild', () => {
    assert.strictEqual(getSeverity(16.8, 12.0, 16.0, 'high'), 'mild');
  });

  test('getSeverity - 10-30% outside gives moderate', () => {
    assert.strictEqual(getSeverity(19.2, 12.0, 16.0, 'high'), 'moderate');
  });

  test('getSeverity - >30% outside gives marked', () => {
    assert.strictEqual(getSeverity(22.4, 12.0, 16.0, 'high'), 'marked');
  });

  // 3. Health Score Engine Tests
  test('calculateHealthScore - perfect parameters score 100', () => {
    const params = [
      { name: 'Hemoglobin', status: 'normal', severity: 'none' },
      { name: 'Total Cholesterol', status: 'normal', severity: 'none' }
    ];
    const { healthScore } = calculateHealthScore(params);
    assert.strictEqual(healthScore, 100);
  });

  test('calculateHealthScore - abnormal parameters deduct score proportionally', () => {
    const params = [
      { name: 'Total Cholesterol', bodySystem: 'cholesterol', status: 'high', severity: 'marked' },
      { name: 'Fasting Blood Sugar', bodySystem: 'hba1c', status: 'high', severity: 'mild' }
    ];
    const { healthScore } = calculateHealthScore(params);
    assert.ok(healthScore < 100, 'Score should be less than 100');
    assert.ok(healthScore > 0, 'Score should be positive');
  });

  // 4. canAccessReport Access Matrix Tests
  await asyncTest('canAccessReport - patient accessing own report is allowed', async () => {
    const patientUser = { id: 'user123', role: 'patient' };
    const report = { user: 'user123' };
    const allowed = await canAccessReport(patientUser, report);
    assert.strictEqual(allowed, true);
  });

  await asyncTest('canAccessReport - patient accessing another patient report is DENIED', async () => {
    const patientUserA = { id: 'user123', role: 'patient' };
    const reportB = { user: 'user999' };
    const allowed = await canAccessReport(patientUserA, reportB);
    assert.strictEqual(allowed, false);
  });

  // 5. PDF Parser & Metadata Tests
  test('extractMetadata - detects lab name and dates correctly', () => {
    const sampleText = `
      Quest Diagnostics Pathology Lab
      Date of Collection: 15-Jan-2026
      Patient: John Doe
      Specimen: Venous Blood
    `;
    const meta = extractMetadata(sampleText);
    assert.strictEqual(meta.labName, 'Quest Diagnostics');
    assert.strictEqual(meta.sampleType, 'Venous Blood');
    assert.ok(meta.testDate instanceof Date);
    assert.strictEqual(meta.testDate.getFullYear(), 2026);
    assert.strictEqual(meta.testDate.getMonth(), 0);
    assert.strictEqual(meta.testDate.getDate(), 15);
  });

  test('extractMetadata - parses DD/MM/YYYY and YYYY-MM-DD and returns null when missing', () => {
    const ddmmyyyy = extractMetadata('City Diagnostics\nDate: 14/05/2025');
    assert.ok(ddmmyyyy.testDate instanceof Date);
    assert.strictEqual(ddmmyyyy.testDate.getFullYear(), 2025);
    assert.strictEqual(ddmmyyyy.testDate.getMonth(), 4);
    assert.strictEqual(ddmmyyyy.testDate.getDate(), 14);

    const yyyymmdd = extractMetadata('City Diagnostics\nDate: 2025-11-03');
    assert.ok(yyyymmdd.testDate instanceof Date);
    assert.strictEqual(yyyymmdd.testDate.getFullYear(), 2025);
    assert.strictEqual(yyyymmdd.testDate.getMonth(), 10);
    assert.strictEqual(yyyymmdd.testDate.getDate(), 3);

    const noDate = extractMetadata('City Diagnostics\nHemoglobin: 14.2 g/dL');
    assert.strictEqual(noDate.testDate, null);
  });

  // 6. ParameterStatus: Non-Reactive, Not Detected, Not Present
  test('getParameterStatus - Non-Reactive, Not Detected, Not Present are normal', () => {
    assert.strictEqual(getParameterStatus(null, null, null, 'text', 'Non-Reactive'), 'normal');
    assert.strictEqual(getParameterStatus(null, null, null, 'text', 'Not Detected'), 'normal');
    assert.strictEqual(getParameterStatus(null, null, null, 'text', 'Not Present'), 'normal');
  });

  // 7. analysisEngine.getVitalsGrid whole word matching
  test('getVitalsGrid - matches whole words only (ast vs fasting, ca vs cast)', () => {
    const { getVitalsGrid } = require('../utils/analysisEngine');
    const grid = getVitalsGrid([
      { name: 'Fasting Blood Sugar', panel: 'Glucose', value: 95, unit: 'mg/dL', status: 'normal', resultType: 'numeric' },
      { name: 'Urine Cast', panel: 'Urine', textValue: 'Nil', status: 'normal', resultType: 'text' }
    ]);
    const liver = grid.find((g) => g.key === 'liver');
    const calcium = grid.find((g) => g.key === 'calcium');
    assert.strictEqual(liver.state, 'Test not taken');
    assert.strictEqual(calcium.state, 'Test not taken');
  });

  // 8. pdfParser: Indian/Western numbers, unit mismatch, and text test needsReview
  await asyncTest('parseBiomarkersFromText - handles Indian/Western numbers, unit mismatch, and empty text result', async () => {
    const ParameterReference = require('../models/ParameterReference');
    const { parseBiomarkersFromText } = require('../utils/pdfParser');
    const origFind = ParameterReference.find;
    ParameterReference.find = async () => [
      {
        _id: 'ref1',
        canonicalName: 'Platelet Count',
        aliases: ['Platelets'],
        panel: 'CBC',
        bodySystem: 'cbc',
        resultType: 'numeric',
        unit: '/cumm',
        defaultRange: { low: 150000, high: 450000 }
      },
      {
        _id: 'ref2',
        canonicalName: 'WBC Count',
        aliases: ['WBC'],
        panel: 'CBC',
        bodySystem: 'cbc',
        resultType: 'numeric',
        unit: '/cumm',
        defaultRange: { low: 4000, high: 11000 }
      },
      {
        _id: 'ref3',
        canonicalName: 'Urine Protein',
        aliases: ['Urine Protein'],
        panel: 'Urine',
        bodySystem: 'kidney',
        resultType: 'text',
        unit: '',
        defaultRange: { referenceText: 'Negative' }
      }
    ];

    try {
      const text = [
        'Platelet Count 2,50,000 /cumm',
        'WBC Count 2.5 lakh/cumm',
        'Urine Protein'
      ].join('\n');
      const params = await parseBiomarkersFromText(text);
      const platelets = params.find((p) => p.name === 'Platelet Count');
      const wbc = params.find((p) => p.name === 'WBC Count');
      const protein = params.find((p) => p.name === 'Urine Protein');

      assert.strictEqual(platelets.value, 250000);
      assert.strictEqual(platelets.status, 'normal');
      assert.strictEqual(platelets.needsReview, false);

      assert.strictEqual(wbc.value, 2.5);
      assert.strictEqual(wbc.needsReview, true);

      assert.strictEqual(protein.textValue, '');
      assert.strictEqual(protein.needsReview, true);
    } finally {
      ParameterReference.find = origFind;
    }
  });

  // 9. linkController.updateLinkStatus transitions
  await asyncTest('updateLinkStatus - allows only pending -> active/revoked and blocks revoked -> active', async () => {
    const Link = require('../models/Link');
    const { updateLinkStatus } = require('../controllers/linkController');
    const origFindById = Link.findById;

    const makeRes = () => {
      const res = { statusCode: 200, body: null };
      res.status = (code) => { res.statusCode = code; return res; };
      res.json = (data) => { res.body = data; return res; };
      return res;
    };

    try {
      // Revoked -> active must fail with 400
      Link.findById = async () => ({
        _id: 'link1',
        doctor: 'doc1',
        status: 'revoked',
        save: async () => {}
      });
      const res1 = makeRes();
      await updateLinkStatus({ params: { id: 'link1' }, body: { status: 'active' }, user: { id: 'doc1' } }, res1, () => {});
      assert.strictEqual(res1.statusCode, 400);

      // Pending -> active must succeed with 200
      const pendingLink = { _id: 'link2', doctor: 'doc1', status: 'pending', save: async () => {} };
      Link.findById = async () => pendingLink;
      const res2 = makeRes();
      await updateLinkStatus({ params: { id: 'link2' }, body: { status: 'active' }, user: { id: 'doc1' } }, res2, () => {});
      assert.strictEqual(res2.statusCode, 200);
      assert.strictEqual(pendingLink.status, 'active');
    } finally {
      Link.findById = origFindById;
    }
  });

  console.log(`\nTest Suite Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

runTests();
