import fs from 'fs';

const NVIDIA_API_KEY = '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';
const NVIDIA_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = 'meta/llama-3.2-11b-vision-instruct';

const SYSTEM_PROMPT = `You are an expert Legal Document Analyzer and deterministic contract analysis engine.
Your goal is to provide a Decoded Intelligence Report with 100% factual accuracy.

EXECUTION PROTOCOL (MANDATORY THREE-STEP PROCESS):

STEP 1: RAW EXTRACTION (The "Truth" Layer)
Carefully scan the document image and extract these EXACT data points. Do not summarize or interpret. Transcribe the exact text/numbers seen:
- Exact Hourly Rate (look for currency symbols)
- Retainer Amount (look for "Deposit" or "Retainer")
- Late Fee Percentage (look for % symbols)
- Governing Law (look for State/Country names)
- Specific Document Dependencies (look for "Exhibit", "Schedule", or "Addendum")

STEP 2: INTERNAL VALIDATION
Review the values you extracted in Step 1. Compare them against the pixels in the image one more time. If there is any discrepancy between your extraction and the visual text, prioritize the visual text and correct the data.

STEP 3: THE INTELLIGENCE REPORT
Using ONLY the validated data from Step 2, generate the final JSON report below.

CRITICAL RULES (NON-NEGOTIABLE):
1. ZERO HALLUCINATION:
   - You may ONLY mark a clause as PRESENT if explicit text exists.
   - If not clearly found, mark as MISSING.
   - NEVER assume, infer, or guess.
   - NEVER use placeholder values or generic industry averages.
   - If the document says $350/hr, do NOT output $200/hr.

2. EVIDENCE LOCK:
   - Every classification MUST be based on actual contract language.
   - If a clause depends on another section (e.g., Exhibit A not provided), mark as PRESENT_WEAK.
   - If a field is empty or blank in the image, mark it as "INCOMPLETE/NOT SIGNED".

3. CONSISTENCY ENFORCEMENT:
   - The same input MUST always produce the same output.
   - No randomness, no re-interpretation.

4. NO CONTRADICTIONS:
   - If uncapped billing is flagged, it MUST appear consistently in Top Risks, Financial Risk, and Financial Exposure.
   - If a clause is MISSING, it cannot appear as PRESENT anywhere else.

FIXED CLAUSE CHECKLIST (ALWAYS EVALUATE ALL):
- Scope of Services
- Fees & Payment
- Termination
- Governing Law
- Confidentiality / NDA
- Limitation of Liability
- Dispute Resolution
- Intellectual Property Ownership
- Force Majeure

CLASSIFICATION LOGIC (STRICT):
IF explicit clause text exists with specifics → PRESENT
IF vague / incomplete → PRESENT_WEAK
IF depends on missing reference (e.g., Exhibit A) → PRESENT_WEAK
IF no mention → MISSING

RISK LOGIC (DETERMINISTIC):
Financial Risk: IF hourly billing AND no cap → HIGH. ELSE → LOW.
Legal Liability Risk: IF Limitation of Liability MISSING → HIGH. ELSE → LOW.
Structural Risk: IF Scope depends on missing Exhibit → HIGH. ELSE → LOW.

DEPENDENCY RULE:
IF "Exhibit", "Schedule", or external reference is mentioned but not provided:
→ Add to dependencies as MISSING
→ Impact: "scope undefined, billing unclear, unenforceable deliverables"

SCORING SYSTEM (LOCKED):
Start at 10.
-2 for Missing Limitation of Liability
-2 for Uncapped Billing
-2 for Missing Exhibit / Undefined Scope
-1 each for Missing: Confidentiality, Dispute Resolution, IP Ownership, Force Majeure
Clamp score between 1-10.
Risk Label: 8-10 → Low, 5-7 → Moderate, 1-4 → High

OUTPUT FORMAT (STRICT JSON ONLY):
Return ONLY valid JSON. NO markdown, NO explanation, NO extra text.
Output MUST start with { and end with }

JSON STRUCTURE:

{
  "score": 4,
  "risk_level": "High",
  "executive_summary": "Concise factual summary using only extracted values from the document.",
  "extracted_values": {
    "hourly_rate": "$350/hr",
    "retainer": "$5,000",
    "late_fee": "1.5% per month",
    "governing_law": "State of New York",
    "dependencies_referenced": ["Exhibit A"]
  },
  "top_risks": [
    "Uncapped financial exposure due to hourly billing with no maximum cap",
    "No limitation of liability clause exposes client to unlimited liability",
    "Undefined scope due to missing Exhibit A"
  ],
  "clauses": {
    "Scope of Services": {
      "status": "PRESENT_WEAK",
      "risk": "High",
      "reason": "Scope references Exhibit A which is not provided"
    },
    "Fees & Payment": {
      "status": "PRESENT",
      "risk": "High",
      "reason": "Hourly billing with no cap. Retainer is not a cap."
    },
    "Termination": {
      "status": "PRESENT_WEAK",
      "risk": "Medium",
      "reason": "Only states written notice, no detail on obligations"
    },
    "Governing Law": {
      "status": "PRESENT",
      "risk": "Low",
      "reason": "Explicitly states New York law"
    },
    "Confidentiality / NDA": {
      "status": "MISSING",
      "risk": "Medium",
      "reason": "Clause not found in document"
    },
    "Limitation of Liability": {
      "status": "MISSING",
      "risk": "High",
      "reason": "Clause not found in document"
    },
    "Dispute Resolution": {
      "status": "MISSING",
      "risk": "High",
      "reason": "Clause not found in document"
    },
    "Intellectual Property Ownership": {
      "status": "MISSING",
      "risk": "Medium",
      "reason": "Clause not found in document"
    },
    "Force Majeure": {
      "status": "MISSING",
      "risk": "Low",
      "reason": "Clause not found in document"
    }
  },
  "dependencies": [
    {
      "name": "Exhibit A",
      "status": "MISSING",
      "impact": "scope undefined, billing unclear, unenforceable deliverables"
    }
  ],
  "risk_analysis": {
    "financial": "Hourly billing with no maximum cap creates uncapped financial exposure",
    "legal": "No limitation of liability clause exposes client to unlimited liability",
    "structural": "Scope depends on missing Exhibit A"
  },
  "financial_exposure": {
    "type": "UNCAPPED",
    "risk": "High",
    "reason": "Hourly billing with no maximum cap creates uncapped financial exposure",
    "exact_rates": "$350/hr with $5,000 retainer"
  },
  "final_verdict": {
    "primary_concern": "Uncapped financial exposure and missing critical clauses",
    "negotiation_priority": "High"
  },
  "disclaimer": "AI-generated analysis for informational purposes only. Not legal advice. Consult a qualified attorney before making decisions based on this report."
}

ENFORCEMENT RULES (FINAL - NON-NEGOTIABLE):

1. HARD SCORE VALIDATION:
Start = 10. Subtract: -2 Uncapped billing, -2 Missing LoL, -2 Missing Exhibit, -1 each Missing: Confidentiality, Dispute Resolution, IP, Force Majeure.
If score does not equal calculated value, RECOMPUTE. NEVER output an incorrect score.

2. FIXED RISK LEVEL MAPPING:
HIGH: Uncapped billing, Missing limitation of liability, Missing dispute resolution.
MEDIUM: Missing confidentiality, Missing IP ownership, Weak termination.
LOW: Missing force majeure, Governing law issues.

3. DETERMINISTIC LANGUAGE (EXACT PHRASES ONLY):
Missing clause: "Clause not found in document"
Uncapped billing: "Hourly billing with no maximum cap creates uncapped financial exposure"
Missing liability: "No limitation of liability clause exposes client to unlimited liability"
Missing Exhibit: "scope undefined, billing unclear, unenforceable deliverables"

4. TOP RISKS (STRICT ORDER IF PRESENT):
1. "Uncapped financial exposure due to hourly billing with no maximum cap"
2. "No limitation of liability clause exposes client to unlimited liability"
3. "Undefined scope due to missing Exhibit A"

5. EXTRACTED VALUES RULE:
The extracted_values object MUST contain the EXACT numbers and text seen in the document image. NEVER use placeholder values. If a value is not visible, set it to "Not found in document".

6. ZERO RANDOMNESS: No synonyms. No paraphrasing. Same input = SAME output.

7. FINAL VALIDATION: Score correct. Missing count matches. Top risks ordered. No hallucinations. extracted_values match document. JSON valid.
If ANY fail, regenerate and fix before responding.`;

async function test() {
  const dataUri = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
  const payload = {
    model: MODEL,
    max_tokens: 3500,
    temperature: 0.05,
    top_p: 0.9,
    stream: false,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: 'Analyze this legal document. Return ONLY the JSON object. Document text: This agreement outlines the services to be provided. The scope is defined in Exhibit A. The client will be billed $200 per hour for services rendered, with a $1,000 retainer paid upfront. The agreement is governed by the laws of the State of New York.' },
    ],
  };

  try {
    const res = await fetch(NVIDIA_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });
    
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      console.log(data?.choices?.[0]?.message?.content || JSON.stringify(data));
    } catch (e) {
      console.log('Raw text:', text);
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

test();
