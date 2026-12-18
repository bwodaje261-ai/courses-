export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const courseId = url.searchParams.get("course") || "home";
    const mode = url.searchParams.get("mode") || "notes";

    const courses = [
      {
        id: "pharmacology",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Pharmacology I & II (10%)",
        notes: [
          "Autonomic Nervous System (ANS): Cholinergic agonists/antagonists, Adrenergic agonists/antagonists.",
          "Cardiovascular & Renal Drugs: Antihypertensives (ACEi, ARBs, CCBs, Diuretics), Heart failure, Antiarrhythmics.",
          "CNS Pharmacology: Antidepressants (SSRIs, SNRIs, TCAs), Antipsychotics, Antiepileptics, Opioids.",
          "Chemotherapy & Antimicrobials: Mechanisms of action, spectrum, resistance, and major adverse effects (e.g., aminoglycoside nephrotoxicity, vancomycin red man syndrome).",
          "Endocrine Pharmacology: Insulins, oral hypoglycemics, thyroid hormones, corticosteroids."
        ],
        quiz: [
          {
            q: "Which antihypertensive drug class is contraindicated in pregnancy due to fetal renal toxicity?",
            options: ["A. Methyldopa", "B. Labetalol", "C. Lisinopril (ACE inhibitor)", "D. Nifedipine"],
            ans: "C. Lisinopril (ACE inhibitor)",
            exp: "ACE inhibitors and ARBs cause fetal renal dysplasia and oligohydramnios and are strictly contraindicated in pregnancy."
          },
          {
            q: "What is the primary mechanism of action of loop diuretics like Furosemide?",
            options: ["A. Inhibits Na+/Cl- cotransporter in DCT", "B. Inhibits Na+/K+/2Cl- cotransporter in thick ascending limb", "C. Blocks aldosterone receptors", "D. Inhibits carbonic anhydrase"],
            ans: "B. Inhibits Na+/K+/2Cl- cotransporter in thick ascending limb",
            exp: "Loop diuretics act on the thick ascending limb of the Loop of Henle to block the NKCC2 cotransporter."
          }
        ]
      },
      {
        id: "analysis",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Pharmaceutical Analysis I & II (10%)",
        notes: [
          "Titrimetric Analysis: Acid-base, redox, complexometric (EDTA), and non-aqueous titrations.",
          "Spectroscopy: UV-Visible (Beer-Lambert Law: A = abc), IR (functional group identification), Atomic Absorption (AAS).",
          "Chromatography: HPLC (normal vs. reverse phase, retention time, resolution), Gas Chromatography (GC), TLC.",
          "Quality Control & Validation: Accuracy, precision, LOD, LOQ, linearity, and pharmacopeial standards (USP/BP)."
        ],
        quiz: [
          {
            q: "In Reverse-Phase HPLC, which statement is true?",
            options: ["A. Stationary phase is polar, mobile phase is non-polar", "B. Stationary phase is non-polar (e.g., C18), mobile phase is polar", "C. Polar compounds elute last", "D. Only gaseous samples can be analyzed"],
            ans: "B. Stationary phase is non-polar (e.g., C18), mobile phase is polar",
            exp: "In RP-HPLC, a non-polar stationary phase (like octadecylsilane C18) and polar mobile phase (water/methanol/acetonitrile) are used; polar analytes elute first."
          }
        ]
      },
      {
        id: "pharmaceutics",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Physical Pharmacy & Pharmaceutics I & II (12.5%)",
        notes: [
          "Preformulation: Solubility, pKa, partition coefficient (Log P), polymorphism, and stability.",
          "Dosage Forms: Tablets (excipients: binders, disintegrants, lubricants; defects: capping, lamination), Capsules, Suspensions, Emulsions (HLB system).",
          "Sterile Products: Parenterals, pyrogen testing (LAL test), sterilization methods (autoclaving at 121°C for 15 min, filtration).",
          "Biopharmaceutics & Pharmacokinetics: ADME, bioavailability (F), volume of distribution (Vd), clearance (Cl), half-life (t1/2 = 0.693/k)."
        ],
        quiz: [
          {
            q: "Which HLB value range is most suitable for an Oil-in-Water (O/W) emulsifying agent?",
            options: ["A. 1 - 3", "B. 3 - 6", "C. 8 - 16", "D. 16 - 18"],
            ans: "C. 8 - 16",
            exp: "Surfactants with HLB values between 8 and 16 are hydrophilic enough to stabilize Oil-in-Water (O/W) emulsions."
          }
        ]
      },
      {
        id: "pharmacognosy",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Pharmacognosy (5%)",
        notes: [
          "Secondary Metabolites: Alkaloids (morphine, atropine, quinine), Glycosides (digoxin, sennosides), Terpenoids, Flavonoids, Tannins.",
          "Extraction & Isolation: Maceration, percolation, Soxhlet extraction, steam distillation.",
          "Evaluation of Crude Drugs: Organoleptic, microscopic, physical (ash values, extractive values), and chemical tests."
        ],
        quiz: [
          {
            q: "Which reagent is commonly used to detect alkaloids by forming a reddish-brown precipitate?",
            options: ["A. Dragendorff's reagent", "B. Fehling's reagent", "C. Ferric chloride", "D. Molisch's reagent"],
            ans: "A. Dragendorff's reagent",
            exp: "Dragendorff's reagent (potassium bismuth iodide) produces an orange or reddish-brown precipitate with alkaloids."
          }
        ]
      },
      {
        id: "industrial",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Industrial Pharmacy (5%)",
        notes: [
          "cGMP (Current Good Manufacturing Practice): Personnel, premises, equipment, documentation, and SOPs.",
          "Validation: Process validation (prospective, concurrent, retrospective), cleaning validation, HVAC systems.",
          "Packaging & Scale-up: Primary vs. secondary packaging, Type I-IV glass containers, SUPAC guidelines."
        ],
        quiz: [
          {
            q: "Which USP glass type is recommended for buffered and unbuffered aqueous parenteral preparations?",
            options: ["A. Type I (Borosilicate glass)", "B. Type II (Treated soda-lime)", "C. Type III (Regular soda-lime)", "D. Type IV (NP glass)"],
            ans: "A. Type I (Borosilicate glass)",
            exp: "Type I borosilicate glass has the highest hydrolytic resistance and is suitable for all parenteral products."
          }
        ]
      },
      {
        id: "therapeutics",
        theme: "2. Pharmaceutical Care (35%)",
        title: "Integrated Pharmacotherapeutics I–IV (20%)",
        notes: [
          "Cardiovascular: Hypertension (JNC/ACC guidelines), Acute Coronary Syndrome, Heart Failure (HFrEF GDMT: ARNI/ACEi, BB, MRA, SGLT2i).",
          "Infectious Diseases: Pneumonia (CAP/HAP), UTI, Meningitis, Tuberculosis (RHZE regimen), HIV/AIDS (ART regimens & opportunistic infections).",
          "Endocrine & Renal: Type 1 & Type 2 Diabetes management, Diabetic Ketoacidosis (DKA), Chronic Kidney Disease (CKD).",
          "Respiratory & GI: Asthma (stepwise therapy), COPD, Peptic Ulcer Disease (H. pylori triple/quadruple therapy), GERD."
        ],
        quiz: [
          {
            q: "Which four drug classes form the core Guideline-Directed Medical Therapy (GDMT) for HFrEF?",
            options: [
              "A. CCB, Thiazide, Digoxin, Nitrate",
              "B. ARNI (or ACEi/ARB), Beta-blocker, MRA, SGLT2 inhibitor",
              "C. Alpha-blocker, Loop diuretic, Hydralazine, Statin",
              "D. ACEi, CCB, Aspirin, Warfarin"
            ],
            ans: "B. ARNI (or ACEi/ARB), Beta-blocker, MRA, SGLT2 inhibitor",
            exp: "The four pillars of HFrEF GDMT proven to reduce mortality are ARNI/ACEi/ARB, evidence-based Beta-blocker, MRA, and SGLT2i."
          }
        ]
      },
      {
        id: "internal_med",
        theme: "2. Pharmaceutical Care (35%)",
        title: "Internal Medicine Clerkship (5%)",
        notes: [
          "Patient Care Process: SOAP note documentation (Subjective, Objective, Assessment, Plan).",
          "Drug Therapy Problems (DTPs): Unnecessary drug therapy, needs additional drug, ineffective drug, dosage too low/high, ADR, non-adherence.",
          "Inpatient Monitoring: Renal dose adjustments (Cockcroft-Gault CrCl), therapeutic drug monitoring (vancomycin, aminoglycosides, phenytoin), anticoagulation."
        ],
        quiz: [
          {
            q: "A patient on Warfarin has an INR of 6.5 with no active bleeding. What is the most appropriate management?",
            options: [
              "A. Continue same dose",
              "B. Hold warfarin and administer low-dose oral Vitamin K (1-2.5 mg)",
              "C. Give 10 mg IV Vitamin K plus FFP",
              "D. Switch immediately to aspirin"
            ],
            ans: "B. Hold warfarin and administer low-dose oral Vitamin K (1-2.5 mg)",
            exp: "For INR between 4.5 and 10 without bleeding, holding warfarin (and optionally giving low-dose oral Vitamin K if bleeding risk is high) is recommended."
          }
        ]
      },
      {
        id: "pediatrics",
        theme: "2. Pharmaceutical Care (35%)",
        title: "Pediatrics Clerkship (5%)",
        notes: [
          "Pediatric Pharmacokinetics: Higher total body water, immature hepatic enzymes (e.g., glucuronidation -> Gray baby syndrome with chloramphenicol), immature GFR.",
          "Weight-Based Dosing: Calculating mg/kg/day accurately; maximum adult dose caps.",
          "Common Pediatric Conditions: Acute Otitis Media, pediatric pneumonia, diarrheal dehydration (ORS & Zinc), febrile seizures, neonatal sepsis."
        ],
        quiz: [
          {
            q: "Why are fluoroquinolones generally avoided as first-line agents in children?",
            options: ["A. Severe hepatotoxicity", "B. Risk of arthropathy and cartilage damage", "C. Tooth discoloration", "D. Ototoxicity"],
            ans: "B. Risk of arthropathy and cartilage damage",
            exp: "Fluoroquinolones carry a risk of musculoskeletal toxicity (tendinopathy/cartilage damage) in developing joints."
          }
        ]
      },
      {
        id: "ambulatory",
        theme: "2. Pharmaceutical Care (35%)",
        title: "Ambulatory Clerkship (5%)",
        notes: [
          "Chronic Disease Management: Outpatient follow-up for Diabetes, Hypertension, Asthma, Dyslipidemia, and HIV.",
          "Medication Therapy Management (MTM): Comprehensive Medication Review (CMR), Personal Medication Record (PMR), Medication Action Plan (MAP).",
          "Preventive Care: Immunizations, smoking cessation, lifestyle modifications."
        ],
        quiz: [
          {
            q: "What is the primary goal of Medication Therapy Management (MTM) in ambulatory care?",
            options: [
              "A. Dispense medications faster",
              "B. Optimize therapeutic outcomes and prevent medication-related problems",
              "C. Replace physician diagnosis",
              "D. Manufacture compounded drugs"
            ],
            ans: "B. Optimize therapeutic outcomes and prevent medication-related problems",
            exp: "MTM focuses on improving adherence, detecting DTPs, and optimizing outcomes in chronic outpatient care."
          }
        ]
      },
      {
        id: "pharmacy_practice",
        theme: "3. Dispensing & Drug Information (13.75%)",
        title: "Pharmacy Practice (8.75%)",
        notes: [
          "Prescription Handling: Legal validity check, clinical appropriateness, compounding, labeling, and dispensing.",
          "Pharmaceutical Calculations: Alligation, milliequivalents (mEq), osmolarity, percentage strength, drip rates.",
          "Patient Counseling: Three prime questions (What did your doctor tell you the medication is for? How did they tell you to take it? What did they tell you to expect?)."
        ],
        quiz: [
          {
            q: "How many grams of NaCl are required to prepare 500 mL of a 0.9% w/v normal saline solution?",
            options: ["A. 0.45 g", "B. 4.5 g", "C. 9.0 g", "D. 45 g"],
            ans: "B. 4.5 g",
            exp: "0.9% w/v means 0.9 g per 100 mL. For 500 mL: 0.9 g × 5 = 4.5 g."
          }
        ]
      },
      {
        id: "drug_informatics",
        theme: "3. Dispensing & Drug Information (13.75%)",
        title: "Drug Informatics (2.5%)",
        notes: [
          "Drug Information Resources: Tertiary (textbooks, UpToDate, Lexicomp), Secondary (PubMed, Embase indexing databases), Primary (original clinical trials/RCTs).",
          "Systematic Approach to DI Queries: Secure demographics -> Obtain background -> Determine ultimate question -> Search strategy -> Formulate response -> Follow-up.",
          "Evidence-Based Medicine (EBM): Study designs (RCT, cohort, case-control), p-value, confidence intervals, NNT/NNH."
        ],
        quiz: [
          {
            q: "Which category of drug information source includes PubMed and Embase?",
            options: ["A. Primary literature", "B. Secondary literature", "C. Tertiary literature", "D. Compendia"],
            ans: "B. Secondary literature",
            exp: "Secondary sources provide indexing and abstracting services to locate primary research articles."
          }
        ]
      },
      {
        id: "communication",
        theme: "3. Dispensing & Drug Information (13.75%)",
        title: "Communication Skills for Pharmacists (2.5%)",
        notes: [
          "Verbal & Non-Verbal Communication: Active listening, empathy, open-ended questions, body language, avoiding medical jargon.",
          "Barriers to Communication: Environmental (noise, lack of privacy), patient factors (health literacy, language), pharmacist factors.",
          "Interprofessional Communication: SBAR technique (Situation, Background, Assessment, Recommendation)."
        ],
        quiz: [
          {
            q: "What does the 'R' stand for in the SBAR interprofessional communication tool?",
            options: ["A. Review", "B. Recommendation", "C. Response", "D. Referral"],
            ans: "B. Recommendation",
            exp: "SBAR stands for Situation, Background, Assessment, and Recommendation."
          }
        ]
      },
      {
        id: "supply_mgmt",
        theme: "4. Pharmaceutical Supply Management (6.25%)",
        title: "Drug Supply Management (3.75%)",
        notes: [
          "Logistics Cycle: Selection -> Quantification -> Procurement -> Inventory Management & Distribution -> Rational Use.",
          "Inventory Analysis: ABC analysis (based on annual budget/value), VEN analysis (Vital, Essential, Non-essential).",
          "Quantification Methods: Consumption method, Morbidity method, Proxy consumption. Safety stock, reorder level, FEFO (First Expiry, First Out)."
        ],
        quiz: [
          {
            q: "In VEN analysis of pharmaceuticals, which drugs are considered 'Vital'?",
            options: [
              "A. Drugs for minor self-limiting illnesses",
              "B. Life-saving drugs that must be available at all times",
              "C. The most expensive drugs in the store",
              "D. Drugs imported from abroad"
            ],
            ans: "B. Life-saving drugs that must be available at all times",
            exp: "Vital (V) drugs are potentially life-saving or crucial to providing basic health services and cannot be allowed to run out."
          }
        ]
      },
      {
        id: "pharmacoeconomics",
        theme: "4. Pharmaceutical Supply Management (6.25%)",
        title: "Medical Supplies / Pharmacoeconomics (2.5%)",
        notes: [
          "Pharmacoeconomic Evaluations: CMA (Cost-Minimization), CEA (Cost-Effectiveness), CUA (Cost-Utility - QALYs), CBA (Cost-Benefit).",
          "Cost Categories: Direct medical, direct non-medical, indirect (productivity loss), and intangible costs.",
          "Medical Supplies & Equipment: Syringes, catheters, surgical sutures, diagnostic reagents, cold chain equipment (ILR, vaccine carriers)."
        ],
        quiz: [
          {
            q: "Which pharmacoeconomic analysis measures outcomes in Quality-Adjusted Life Years (QALYs)?",
            options: [
              "A. Cost-Minimization Analysis (CMA)",
              "B. Cost-Effectiveness Analysis (CEA)",
              "C. Cost-Utility Analysis (CUA)",
              "D. Cost-Benefit Analysis (CBA)"
            ],
            ans: "C. Cost-Utility Analysis (CUA)",
            exp: "Cost-Utility Analysis (CUA) incorporates patient preference and quality of life using QALYs or DALYs."
          }
        ]
      },
      {
        id: "law_ethics",
        theme: "5. Pharmacy Law & Professional Ethics (2.5%)",
        title: "Pharmacy Law and Ethics (2.5%)",
        notes: [
          "Regulatory Framework in Ethiopia: EFDA (Ethiopian Food and Drug Authority) proclamations, registration, licensing, and inspection.",
          "Controlled Substances: Narcotic Drugs and Psychotropic Substances (NDPS) special prescriptions, double-lock storage, registers.",
          "Bioethical Principles: Autonomy, Beneficence, Non-maleficence, Justice, and Confidentiality."
        ],
        quiz: [
          {
            q: "Which ethical principle obligates a pharmacist to 'first, do no harm' to the patient?",
            options: ["A. Autonomy", "B. Beneficence", "C. Non-maleficence", "D. Justice"],
            ans: "C. Non-maleficence",
            exp: "Non-maleficence requires healthcare professionals to avoid causing intentional or avoidable harm to patients."
          }
        ]
      }
    ];

    const selected = courses.find(c => c.id === courseId);

    const htmlHeader = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pharmacy Exit Exam Blueprint Study Hub</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f4f7f9; color: #1e293b; margin: 0; padding: 0; line-height: 1.6; }
    header { background: #0f766e; color: #fff; padding: 16px; text-align: center; }
    header h1 { margin: 0; font-size: 1.3rem; }
    header p { margin: 4px 0 0; font-size: 0.85rem; opacity: 0.9; }
    .container { max-width: 800px; margin: 16px auto; padding: 0 12px 40px; }
    .card { background: #fff; border-radius: 10px; padding: 16px; margin-bottom: 14px; box-shadow: 0 2px 6px rgba(0,0,0,0.06); }
    .theme-badge { display: inline-block; background: #ccfbf1; color: #0f766e; font-size: 0.78rem; font-weight: 700; padding: 3px 8px; border-radius: 5px; margin-bottom: 6px; }
    .course-link { display: block; text-decoration: none; color: #0f172a; font-weight: 600; font-size: 1.05rem; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
    .course-link:last-child { border-bottom: none; }
    .course-link:hover { color: #0f766e; }
    .nav-bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .btn { text-decoration: none; padding: 8px 14px; border-radius: 6px; font-weight: 600; font-size: 0.9rem; background: #e2e8f0; color: #1e293b; }
    .btn-active { background: #0f766e; color: #fff; }
    ul { padding-left: 20px; }
    li { margin-bottom: 10px; }
    details { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; margin-top: 8px; }
    summary { font-weight: 700; color: #0f766e; cursor: pointer; }
    .footer-note { font-size: 0.8rem; color: #64748b; text-align: center; margin-top: 24px; }
  </style>
</head>
<body>
  <header>
    <h1>🇪🇹 Pharmacy Exit Exam Blueprint Hub</h1>
    <p>15 Core B.Pharm Courses • Study Notes & Practice MCQs</p>
  </header>
  <div class="container">`;

    const htmlFooter = `
    <div class="footer-note">
      This is for informational purposes only. For medical advice or diagnosis, consult a professional. AI responses may include mistakes.
    </div>
  </div>
</body>
</html>`;

    let bodyContent = "";

    if (!selected) {
      const themes = [...new Set(courses.map(c => c.theme))];
      bodyContent += `<div class="card"><p>Select any of the <strong>15 Pharmacy Blueprint Courses</strong> below to read high-yield study notes and test yourself with MCQs:</p></div>`;
      for (const theme of themes) {
        const group = courses.filter(c => c.theme === theme);
        bodyContent += `<div class="card"><div class="theme-badge">${theme}</div>`;
        for (const item of group) {
          bodyContent += `<a class="course-link" href="/?course=${item.id}&mode=notes">📘 ${item.title} →</a>`;
        }
        bodyContent += `</div>`;
      }
    } else {
      bodyContent += `
        <div class="nav-bar">
          <a class="btn" href="/">← All 15 Courses</a>
          <a class="btn ${mode === "notes" ? "btn-active" : ""}" href="/?course=${selected.id}&mode=notes">📖 Study Notes</a>
          <a class="btn ${mode === "quiz" ? "btn-active" : ""}" href="/?course=${selected.id}&mode=quiz">📝 Practice MCQs</a>
        </div>
        <div class="card">
          <div class="theme-badge">${selected.theme}</div>
          <h2 style="margin-top:4px;">${selected.title}</h2>`;

      if (mode === "quiz") {
        selected.quiz.forEach((qItem, idx) => {
          bodyContent += `
            <div style="margin-bottom:18px; padding-bottom:12px; border-bottom:1px solid #e2e8f0;">
              <p><strong>Q${idx + 1}. ${qItem.q}</strong></p>
              <ul style="list-style:none; padding-left:4px;">
                ${qItem.options.map(opt => `<li>${opt}</li>`).join("")}
              </ul>
              <details>
                <summary>Show Answer & Explanation</summary>
                <p style="margin:8px 0 4px;"><strong>Correct Answer:</strong> ${qItem.ans}</p>
                <p style="margin:0;"><strong>Explanation:</strong> ${qItem.exp}</p>
              </details>
            </div>`;
        });
      } else {
        bodyContent += `<ul>${selected.notes.map(n => `<li>${n}</li>`).join("")}</ul>`;
      }

      bodyContent += `</div>`;
    }

    return new Response(htmlHeader + bodyContent + htmlFooter, {
      headers: {
        "Content-Type": "text/html; charset=UTF-8"
      }
    });
  }
};
