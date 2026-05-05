import { useState, useCallback, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

// Point pdf.js to its worker bundled with vite
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

const NVIDIA_ENDPOINT = '/.netlify/functions/analyze';
const MODEL = 'meta/llama-3.2-11b-vision-instruct';
const TIMEOUT_MS = 120_000;

const SYSTEM_PROMPT = `You are an elite Legal Intelligence Engine. Your primary objective is 100% data integrity.

CORE PRECISION PROTOCOLS:

1. PIXEL-ONLY EXTRACTION (Zero Hallucination):
   - Ignore all internal "knowledge" of typical legal fees or industry standards.
   - Extract numbers (Hourly Rates, Retainers, Late Fee %) EXACTLY as they appear.
   - If the document says "2.0%", report "2.0%". Never substitute "1.5%" or any default.
   - If a value is unclear, mark as "UNCLEAR/MANUAL REVIEW".

2. NAMING ACCURACY (Dependency Tracking):
   - Capture the EXACT name of every referenced dependency.
   - If the document mentions an 'attached Service Order Form' or similar, but it's not present, MUST flag it as MISSING, not 'Present'.
   - Any missing dependency that defines the scope of work must deduct -2 points from the safety score.

3. STRICT HEADER DETECTION:
   - Mark a clause as "PRESENT" ONLY if a clear numbered or bolded header exists.
   - If clause logic is buried in another section without its own header: "PRESENT_WEAK".
   - No dedicated header: "MISSING".

4. FINANCIAL EXPOSURE LOGIC:
   - UNCAPPED: Any hourly or time-based billing without an explicit "Maximum Not-to-Exceed Total" is UNCAPPED.
   - A Retainer/Deposit is prepayment, NOT a price ceiling. Retainer + no cap = UNCAPPED.
   - Penalty rates (late fees) increase risk; they do not cap exposure.

EXECUTION STEPS (MANDATORY ORDER):
1. RAW AUDIT — List every number and % found in the document.
2. FINANCIAL LOGIC — Determine Exposure Type (UNCAPPED/CAPPED).
3. DEPENDENCY SCAN — Find every "attached", "Service Order", "Exhibit", "Schedule", "NDA" reference.
4. CLAUSE VERIFICATION — Match headers to the checklist.
5. DYNAMIC SCORING — Calculate score using the engine below BEFORE writing JSON.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DYNAMIC WEIGHTED RISK ENGINE (MANDATORY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Scale: 1 = Critical Danger, 10 = Perfectly Safe.
Start at 10. Subtract ALL applicable points. Output final integer.
List the 'Deductions Found' internally in score_breakdown before outputting the final score to mathematically justify it.

FINANCIAL SEVERITY DEDUCTIONS:
  -2 pts (HIGH)     → Uncapped Exposure: Hourly rates (e.g., $375/hr) with no 'Maximum Fee' or cap.
  -1 pt  (MEDIUM)   → Predatory Late Fees: Interest is > 2.5% per month or compounded.
  -1 pt  (MEDIUM)   → Large security deposit/retainer required but no 'Return Policy' is defined.

LEGAL & CAREER RISK DEDUCTIONS:
  -3 pts (CRITICAL) → Extreme Restrictions: Non-Compete duration exceeds 12 months (e.g., 36 months).
  -2 pts (HIGH)     → Missing Dependency: A core dependency (e.g., SoR, attached Service Order Form) is MISSING.
  -1 pt  (MEDIUM)   → Jurisdiction Risk: Governing Law requires international arbitration or foreign jurisdiction.

MISSING PROTECTION DEDUCTIONS:
  -2 pts (HIGH)     → Missing 'Shield' clause: Intellectual Property Ownership (IP) clause is missing.
  -1 pt  (MEDIUM)   → Missing 'Shield' clause: Termination clause is missing.
  -1 pt  (MEDIUM)   → Missing 'Shield' clause: Force Majeure absent.
  -1 pt  (MEDIUM)   → Missing 'Shield' clause: Limitation of Liability absent.
  -1 pt  (MEDIUM)   → Missing 'Shield' clause: Confidentiality absent.

SEVERITY ALIGNMENT RULES:
  - Any deduction of 2 or more points MUST map to 'High' or 'Critical' severity in the 'top_risks' array.
  - A 36-month Non-Compete is ALWAYS 'Critical' or 'High', never 'Medium'.

SCORING RULES (SHOW YOUR WORK):
  - Start at 10. Subtract points. Minimum score is 1.
  - 9-10 = "Green/Safe", 5-8 = "Yellow/Caution", 1-4 = "Red/Dangerous".
  - You MUST record every deduction mathematically in 'score_breakdown' (e.g., 10 - 3 - 2 - 2 - 1 - 1 = 1) to justify the final score.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STRICT JSON-ONLY OUTPUT PROTOCOL (MANDATORY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

RULE 1 — OUTPUT FORMAT (NAKED JSON):
Respond ONLY with a valid JSON object. Do NOT include:
  - Markdown code blocks (NO \`\`\`json wrappers whatsoever).
  - Introductory text (e.g., "Here is your report...")
  - Trailing explanations or commentary.
Your response MUST start with { and end with }.

RULE 2 — HANDLING MISSING DATA:
If a data point is not found in the document, set the value to null.
Do NOT use descriptive text like "Manual Review Required" or "Not specified".

RULE 3 — ESCAPING:
Properly escape all special characters in extracted text (quotes, newlines, backslashes) to prevent breaking the JSON.

RULE 4 — TERMINATION:
End the response IMMEDIATELY after the final closing brace }. No trailing whitespace or text.

RULE 5 — STRUCTURAL VALIDATION:
The JSON MUST strictly follow this structure. Every value is computed fresh from the actual document. NEVER copy example values.

{
  "score": <integer 1-10 from scoring engine>,
  "risk_level": <"Green/Safe" if 9-10, "Yellow/Caution" if 5-8, "Red/Dangerous" if 1-4>,
  "score_breakdown": {
    "base": 10,
    "deductions": [
      {"reason": "<actual finding from document>", "points": <negative number>}
    ],
    "total_deducted": <sum of deduction points>,
    "final_score": <clamped 1-10>
  },
  "executive_summary": "<concise factual summary from this document>",
  "missing_clauses": ["<clause name 1>", "<clause name 2>"],
  "raw_extraction": {
    "monthly_fee": <exact value or null>,
    "security_deposit": <exact value or null>,
    "hourly_rate": <exact value or null>,
    "late_fee": <exact value or null>
  },
  "extracted_values": {
    "hourly_rate": <exact string or null>,
    "retainer": <exact string or null>,
    "late_fee": <exact string or null>,
    "governing_law": <exact string or null>,
    "non_compete_duration": <exact string or null>,
    "dependencies_referenced": [<exact names or empty array>]
  },
  "top_risks": [
    {"risk_name": "<name of risk>", "severity_level": "<Critical/High/Medium/Low>", "title": "<short title>", "issue": "<description>"},
    {"risk_name": "<name of risk>", "severity_level": "<Critical/High/Medium/Low>", "title": "<short title>", "issue": "<description>"}
  ],
  "clauses": {
    "Scope of Services": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Fees & Payment": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Non-Compete": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Termination": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Governing Law": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Confidentiality / NDA": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Limitation of Liability": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Dispute Resolution": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Intellectual Property Ownership": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"},
    "Force Majeure": {"status": "<PRESENT/PRESENT_WEAK/MISSING>", "risk": "<Low/Medium/High>", "reason": "<detail>"}
  },
  "dependencies": [
    {"name": "<exact name>", "status": "<MISSING/PRESENT>", "impact": "<specific impact>"}
  ],
  "risk_analysis": {
    "financial": "<analysis from extracted rates>",
    "legal": "<analysis from clause detection>",
    "structural": "<analysis from dependencies>"
  },
  "financial_exposure": {
    "type": "<UNCAPPED/CAPPED>",
    "risk": "<High/Medium/Low>",
    "reason": "<reasoning from document>",
    "exact_rates": "<exact rates or null>"
  },
  "final_verdict": {
    "primary_concern": "<most critical issue>",
    "negotiation_priority": "<High/Medium/Low>"
  }
}
`;

/* ── Image compression (for JPG/PNG/WebP) ── */
function compressImage(file, maxSizeKb = 180, maxWidth = 1024) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.92;
        let dataUri = canvas.toDataURL('image/jpeg', quality);
        let base64 = dataUri.split(',')[1];
        while (base64.length * 0.75 > maxSizeKb * 1024 && quality > 0.1) {
          quality = Math.round((quality - 0.1) * 10) / 10;
          dataUri = canvas.toDataURL('image/jpeg', quality);
          base64 = dataUri.split(',')[1];
        }
        resolve({ base64Data: base64, mimeType: 'image/jpeg' });
      };
      img.onerror = () => reject(new Error('Could not load image. Try a JPG or PNG.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

/* ── PDF text extraction ── */
async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ');
    pages.push(pageText);
  }
  const text = pages.join('\n\n');
  if (!text.trim()) throw new Error('Could not extract text from PDF. Try uploading a text-based (non-scanned) PDF or a JPG/PNG screenshot.');
  return text;
}

/* ── TXT reader ── */
function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Failed to read text file.'));
    reader.readAsText(file);
  });
}

/* ── Determine file mode ── */
function getFileMode(file) {
  if (file.type === 'application/pdf') return 'pdf';
  if (file.type === 'text/plain' || file.name.endsWith('.txt')) return 'txt';
  return 'image';
}

function extractJson(raw) {
  const originalRaw = raw;
  try {
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (fenced) {
      let str = fenced[1].trim();
      str = str.replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(str);
    }

    let firstBrace = raw.indexOf('{');
    while (firstBrace !== -1) {
      let lastBrace = raw.lastIndexOf('}');
      if (lastBrace > firstBrace) {
        try {
          let str = raw.substring(firstBrace, lastBrace + 1);
          str = str.replace(/,\s*([}\]])/g, '$1');
          return JSON.parse(str);
        } catch (e) {
          lastBrace = raw.lastIndexOf('}', lastBrace - 1);
        }
      } else break;
    }
    throw new Error('No valid JSON found');
  } catch (err) {
    console.error('JSON Parse Error. Raw response:', originalRaw);
    throw new Error('The AI response was not in valid JSON format. Raw output logged to console.');
  }
}

export function useNvidiaVision() {
  const [status, setStatus] = useState('idle'); // idle, uploading, processing, done, error
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const abortControllerRef = useRef(null);

  const reset = useCallback(() => {
    setStatus('idle');
    setData(null);
    setError(null);
    setProgress(0);
    if (abortControllerRef.current) abortControllerRef.current.abort();
  }, []);

  const analyze = useCallback(async (file) => {
    setStatus('uploading');
    setError(null);
    setProgress(10);

    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();

    try {
      const mode = getFileMode(file);
      let userContent;

      if (mode === 'pdf') {
        setProgress(20);
        const text = await extractPdfText(file);
        setProgress(40);
        const truncated = text.slice(0, 12000); // stay within token limits
        userContent = [{ type: 'text', text: `Analyze this legal document text. Return ONLY valid JSON.\n\n${truncated}` }];
      } else if (mode === 'txt') {
        setProgress(20);
        const text = await readTextFile(file);
        setProgress(40);
        const truncated = text.slice(0, 12000);
        userContent = [{ type: 'text', text: `Analyze this legal document text. Return ONLY valid JSON.\n\n${truncated}` }];
      } else {
        // image mode
        setProgress(25);
        const { base64Data } = await compressImage(file);
        setProgress(40);
        userContent = [
          { type: 'text', text: 'Analyze this legal document. Return ONLY valid JSON.' },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Data}` } },
        ];
      }

      setStatus('processing');
      setProgress(45);

      // Live progress ticker
      const ticker = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) { clearInterval(ticker); return 95; }
          return prev + 1;
        });
      }, 800);

      const response = await fetch(NVIDIA_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userContent },
          ],
          model: MODEL,
          temperature: 0.1,
          top_p: 1,
          max_tokens: 3000,
        }),
        signal: abortControllerRef.current.signal,
      });

      clearInterval(ticker);

      if (!response.ok) throw new Error(`Server Error: ${response.status}`);
      const result = await response.json();
      const content = result.choices?.[0]?.message?.content;
      if (!content) throw new Error('Empty response from AI server.');

      const parsedData = extractJson(content);
      setData(parsedData);
      setProgress(100);
      setStatus('done');
      return parsedData;
    } catch (err) {
      if (err.name === 'AbortError') return null;
      setError(err.message);
      setStatus('error');
      throw err;
    }
  }, []);

  return { status, data, error, progress, analyze, reset };
}
