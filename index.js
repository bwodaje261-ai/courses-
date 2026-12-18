export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/api/ai") {
      try {
        const { title, topics, type } = await request.json();
        const prompt = type === "note"
          ? `Write a comprehensive, detailed Pharmacy Exit Exam & COC study guide in English for the course: "${title}". Cover these core topics in depth: ${topics}. Include drug classifications, mechanisms of action, key clinical uses, major adverse effects, contraindications, drug interactions, and standard laboratory reference ranges where relevant. Format cleanly with clear headings and bullet points.`
          : `Generate 5 challenging Ethiopian Pharmacy Exit Exam / COC multiple-choice questions (including clinical case scenarios with standard lab reference ranges) in English for the course: "${title}" covering: ${topics}. For each question, list options A, B, C, D, then clearly state the Correct Answer and a detailed explanation for why it is right and why the others are wrong.`;

        const h = ["generativelanguage", "googleapis", "com"].join(".");
        const p = ["v1beta", "models", "gemini-3.5-flash:generateContent"].join("/");
        const apiRes = await fetch(`https://${h}/${p}?key=${env.GEMINI_API_KEY}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        });
        const data = await apiRes.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || data?.error?.message || "No response from AI.";
        return new Response(JSON.stringify({ text }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ text: "Error: " + e.message }), {
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    const courseId = url.searchParams.get("course") || "home";
    const mode = url.searchParams.get("mode") || "notes";

    const courses = [
      {
        id: "pharmacology",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Pharmacology I & II (10%)",
        notes: [
          "Autonomic Nervous System (ANS): Cholinergic agonists (Pilocarpine for glaucoma, Bethanechol for urinary retention, Neostigmine/Pyridostigmine reversible AChE inhibitors for Myasthenia Gravis) & antagonists (Atropine for organophosphate poisoning & bradycardia; Scopolamine for motion sickness). Adrenergic agonists (Epinephrine 1:1000 IM for anaphylaxis, Norepinephrine first-line vasopressor for septic shock, Dobutamine β1-agonist for cardiogenic shock, Salbutamol β2-agonist for acute asthma) & antagonists (Propranolol non-selective β-blocker contraindicated in asthma/COPD, Metoprolol/Bisoprolol β1-selective, Prazosin α1-blocker causing first-dose orthostatic hypotension).",
          "Cardiovascular & Renal Drugs: ACE inhibitors (Enalapril, Lisinopril - inhibit ACE, reduce Angiotensin II & aldosterone, increase bradykinin causing dry cough & angioedema; cause hyperkalemia; strictly contraindicated in pregnancy), ARBs (Losartan, Valsartan - block AT1 receptors without dry cough), CCBs (Amlodipine/Nifedipine dihydropyridines -> peripheral edema, reflex tachycardia; Verapamil/Diltiazem non-dihydropyridines -> bradycardia, AV block, constipation), Diuretics (Furosemide loop diuretic -> inhibits NKCC2 in thick ascending limb, causes hypokalemia, hypomagnesemia, hypocalcemia, ototoxicity; Hydrochlorothiazide -> inhibits Na+/Cl- in DCT, causes hypokalemia, hypercalcemia, hyperuricemia, hyperglycemia; Spironolactone -> aldosterone antagonist, causes hyperkalemia, gynecomastia).",
          "CNS Pharmacology: SSRIs (Fluoxetine, Sertraline, Citalopram - first-line for MDD/GAD/OCD; risk of Serotonin Syndrome with MAOIs/Tramadol), SNRIs (Venlafaxine, Duloxetine - also used in neuropathic pain), TCAs (Amitriptyline - blocks NE/5-HT reuptake + anticholinergic/α1/H1 blockade; cardiotoxicity/QRS widening in overdose treated with Sodium Bicarbonate), Antipsychotics (Haloperidol typical D2 blocker -> EPS, acute dystonia treated with Benztropine/Diphenhydramine, tardive dyskinesia, Neuroleptic Malignant Syndrome treated with Dantrolene; Clozapine atypical -> highest efficacy in refractory schizophrenia but causes agranulocytosis requiring weekly ANC monitoring & myocarditis), Antiepileptics (Valproate -> broad spectrum, causes hepatotoxicity, pancreatitis, neural tube defects; Carbamazepine -> focal seizures/trigeminal neuralgia, causes SIADH, aplastic anemia, Stevens-Johnson syndrome in HLA-B*1502; Phenytoin -> gingival hyperplasia, nystagmus, zero-order kinetics).",
          "Chemotherapy & Antimicrobials: Beta-lactams (Penicillins, Cephalosporins, Carbapenems - inhibit bacterial cell wall synthesis via PBPs; Ceftriaxone covers meningitis/gonorrhea, Cefepime covers Pseudomonas), Glycopeptides (Vancomycin - MRSA & C. difficile [oral]; rapid IV infusion causes histamine-mediated Red Man Syndrome), Aminoglycosides (Gentamicin, Amikacin - 30S ribosomal inhibitor, bactericidal, concentration-dependent; causes nephrotoxicity & irreversible ototoxicity), Fluoroquinolones (Ciprofloxacin, Levofloxacin - inhibit DNA gyrase/topoisomerase IV; cause tendinitis/tendon rupture, QT prolongation, contraindicated in pregnancy & children), Macrolides (Azithromycin, Clarithromycin - 50S inhibitor; atypical pneumonia, QT prolongation), Antituberculars (Isoniazid -> inhibits mycolic acid, causes hepatotoxicity & peripheral neuropathy prevented by Vitamin B6/Pyridoxine; Rifampin -> inhibits RNA polymerase, causes orange-red discoloration of urine/tears & potent CYP450 induction; Pyrazinamide -> hepatotoxicity & hyperuricemia/gout; Ethambutol -> retrobulbar optic neuritis causing red-green color blindness).",
          "Endocrine Pharmacology: Insulins (Rapid-acting: Lispro, Aspart, Glulisine [onset 15 min]; Short-acting: Regular [onset 30-60 min, only insulin given IV for DKA]; Intermediate: NPH [cloudy suspension]; Long-acting: Glargine, Detemir [peakless basal]), Oral Hypoglycemics (Metformin -> decreases hepatic gluconeogenesis, first-line T2DM, weight neutral, risk of lactic acidosis if eGFR < 30 mL/min; Sulfonylureas [Glibenclamide, Glimepiride] -> stimulate β-cell insulin release, cause hypoglycemia & weight gain; SGLT2 inhibitors [Empagliflozin, Dapagliflozin] -> block renal glucose reabsorption, cardio-renal protective, risk of genital mycotic infections & euglycemic DKA), Thyroid (Levothyroxine T4 -> hypothyroidism, taken on empty stomach 30-60 min before breakfast; Propylthiouracil [PTU] -> inhibits TPO & peripheral T4-to-T3 conversion, preferred in 1st trimester pregnancy & thyroid storm; Methimazole -> preferred in 2nd/3rd trimester)."
        ],
        quiz: [
          {
            q: "Which antihypertensive drug class is contraindicated in pregnancy due to fetal renal toxicity?",
            options: ["A. Methyldopa", "B. Labetalol", "C. Lisinopril (ACE inhibitor)", "D. Nifedipine"],
            ans: "C. Lisinopril (ACE inhibitor)",
            exp: "ACE inhibitors and ARBs cause fetal renal dysplasia, anuria, and oligohydramnios and are strictly contraindicated throughout pregnancy."
          },
          {
            q: "What is the primary mechanism of action of loop diuretics like Furosemide?",
            options: ["A. Inhibits Na+/Cl- cotransporter in DCT", "B. Inhibits Na+/K+/2Cl- cotransporter in thick ascending limb", "C. Blocks aldosterone receptors", "D. Inhibits carbonic anhydrase"],
            ans: "B. Inhibits Na+/K+/2Cl- cotransporter in thick ascending limb",
            exp: "Loop diuretics act on the thick ascending limb of the Loop of Henle to block the NKCC2 cotransporter."
          },
          {
            q: "Which antitubercular medication requires co-administration of Pyridoxine (Vitamin B6) to prevent peripheral neuropathy?",
            options: ["A. Rifampin", "B. Isoniazid", "C. Pyrazinamide", "D. Ethambutol"],
            ans: "B. Isoniazid",
            exp: "Isoniazid increases urinary excretion of pyridoxine, leading to peripheral neuropathy; Vitamin B6 supplementation prevents this."
          }
        ]
      },
      {
        id: "analysis",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Pharmaceutical Analysis I & II (10%)",
        notes: [
          "Titrimetric Analysis: Acid-base titrations (weak acid vs strong base -> phenolphthalein indicator [pH 8.3-10]; strong acid vs weak base -> methyl orange [pH 3.1-4.4]), Redox titrations (Permanganometry - KMnO4 is self-indicator; Iodometry - indirect titration of liberated I2 with sodium thiosulfate using starch indicator), Complexometric titrations (Disodium EDTA with Eriochrome Black T or Murexide indicator for Ca2+/Mg2+ water hardness & metal assay), Non-aqueous titrations (0.1N Perchloric acid in glacial acetic acid with crystal violet indicator for weak organic bases like amines).",
          "Spectroscopy: UV-Visible Spectroscopy (Beer-Lambert Law: A = εbc, where A = absorbance, ε = molar absorptivity, b = path length, c = concentration; chromophores vs auxochromes; bathochromic/red shift to longer wavelength vs hypsochromic/blue shift to shorter wavelength), IR Spectroscopy (identifies functional groups: O-H broad peak at 3200-3600 cm⁻¹, N-H at 3300-3500 cm⁻¹, C=O sharp peak at 1650-1750 cm⁻¹), Atomic Absorption Spectroscopy (AAS - quantifies trace metal elements).",
          "Chromatography: HPLC (Normal Phase: polar silica stationary phase, non-polar mobile phase; Reverse Phase [RP-HPLC]: non-polar C18 stationary phase, polar mobile phase [water/acetonitrile/methanol], polar analytes elute first; Resolution Rs ≥ 1.5 indicates complete baseline peak separation; Tailing factor T ≤ 2.0), Gas Chromatography (GC - requires volatile, thermally stable analytes; FID or ECD detectors), Thin Layer Chromatography (TLC - Retardation factor Rf = distance traveled by compound / distance traveled by solvent front, always 0 to 1).",
          "Quality Control & Method Validation (ICH Q2): Accuracy (closeness of measured value to true value, expressed as % recovery), Precision (closeness among replicate measurements: repeatability, intermediate precision, reproducibility; %RSD ≤ 2.0%), Specificity (ability to assess analyte unequivocally in presence of impurities/excipients), Limit of Detection (LOD = 3.3σ/S), Limit of Quantification (LOQ = 10σ/S), Linearity (correlation coefficient r² ≥ 0.999)."
        ],
        quiz: [
          {
            q: "In Reverse-Phase HPLC, which statement is true?",
            options: ["A. Stationary phase is polar, mobile phase is non-polar", "B. Stationary phase is non-polar (e.g., C18), mobile phase is polar", "C. Polar compounds elute last", "D. Only gaseous samples can be analyzed"],
            ans: "B. Stationary phase is non-polar (e.g., C18), mobile phase is polar",
            exp: "In RP-HPLC, a non-polar stationary phase (like octadecylsilane C18) and polar mobile phase (water/methanol/acetonitrile) are used; polar analytes elute first."
          },
          {
            q: "According to ICH validation guidelines, what is the formula for Limit of Quantification (LOQ) based on standard deviation (σ) and slope (S)?",
            options: ["A. 3.3σ / S", "B. 10σ / S", "C. 1.5σ / S", "D. 5σ / S"],
            ans: "B. 10σ / S",
            exp: "LOD is 3.3σ/S while LOQ is 10σ/S."
          }
        ]
      },
      {
        id: "pharmaceutics",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Physical Pharmacy & Pharmaceutics I & II (12.5%)",
        notes: [
          "Preformulation: Henderson-Hasselbalch Equation (Weak acid: pH = pKa + log([Ionized]/[Unionized]); Weak base: pH = pKa + log([Unionized]/[Ionized]); unionized form crosses lipid membranes), Biopharmaceutics Classification System (BCS Class I: High solubility/High permeability; Class II: Low solubility/High permeability; Class III: High solubility/Low permeability; Class IV: Low/Low), Polymorphism (different crystalline forms of same drug; metastable polymorphs have lower melting point and higher solubility/dissolution).",
          "Dosage Forms: Tablets (Excipients: Diluents [lactose, MCC], Binders [PVP, HPMC, starch], Disintegrants [croscarmellose sodium, sodium starch glycolate], Lubricants [magnesium stearate - hydrophobic, over-blending delays disintegration/dissolution], Glidants [colloidal silicon dioxide]; Tablet Defects: Capping = upper crown separates, Lamination = splits into horizontal layers, Picking = material sticks to punch face, Mottling = unequal color distribution), Emulsions (HLB 1-3 antifoaming, 3-6 W/O emulsifier, 7-9 wetting agent, 8-16 O/W emulsifier, 13-15 detergents).",
          "Sterile Products: Parenterals must be sterile, pyrogen-free (Limulus Amebocyte Lysate [LAL] test detects bacterial endotoxins), and isotonic (0.9% NaCl equivalent). Sterilization Methods: Moist heat autoclaving (121°C at 15 psi for 15-20 min - destroys bacterial spores via protein coagulation), Dry heat oven (160-170°C for 2 hours - for fixed oils, powders, glassware), Membrane filtration (0.22 µm pore size - for heat-labile solutions).",
          "Biopharmaceutics & Pharmacokinetics: Absolute Bioavailability (F = [AUC_oral × Dose_IV] / [AUC_IV × Dose_oral]), Volume of Distribution (Vd = Dose / C0; high Vd indicates extensive tissue binding), Clearance (Cl = ke × Vd), Elimination Half-Life (t1/2 = 0.693 / ke = [0.693 × Vd] / Cl; 94-97% of steady-state plasma concentration is reached after 4 to 5 half-lives)."
        ],
        quiz: [
          {
            q: "Which HLB value range is most suitable for an Oil-in-Water (O/W) emulsifying agent?",
            options: ["A. 1 - 3", "B. 3 - 6", "C. 8 - 16", "D. 16 - 18"],
            ans: "C. 8 - 16",
            exp: "Surfactants with HLB values between 8 and 16 are hydrophilic enough to stabilize Oil-in-Water (O/W) emulsions."
          },
          {
            q: "What pore size membrane filter is standardly used for cold sterilization of heat-sensitive parenteral solutions?",
            options: ["A. 0.45 µm", "B. 0.22 µm", "C. 1.2 µm", "D. 5.0 µm"],
            ans: "B. 0.22 µm",
            exp: "A 0.22 µm sterilizing-grade membrane filter effectively removes bacteria including Pseudomonas diminuta."
          }
        ]
      },
      {
        id: "pharmacognosy",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Pharmacognosy (5%)",
        notes: [
          "Secondary Metabolites: Alkaloids (basic nitrogen-containing compounds derived from amino acids; tested with Dragendorff's reagent -> orange/reddish-brown ppt, Mayer's -> cream ppt, Wagner's -> reddish-brown ppt, Hager's -> yellow ppt; examples: Atropine/Hyoscine from Atropa belladonna, Quinine/Quinidine from Cinchona bark, Morphine/Codeine from Papaver somniferum, Vincristine/Vinblastine from Catharanthus roseus), Cardiac Glycosides (Digoxin/Digitoxin from Digitalis lanata/purpurea; Keller-Kiliani test detects digitoxose sugar; Legal & Baljet tests detect lactone ring), Anthraquinone Glycosides (Senna, Aloe, Cascara; Borntrager's test gives pink/red color in ammonia layer).",
          "Extraction & Isolation: Maceration (soaking coarse drug in solvent at room temperature with occasional shaking), Percolation (continuous downward displacement of solvent through packed drug bed), Soxhlet Extraction (continuous hot extraction using volatile organic solvent), Steam Distillation / Hydrodistillation (for volatile/essential oils like clove oil, eucalyptus oil).",
          "Evaluation of Crude Drugs: Organoleptic (morphology, color, odor, taste), Microscopic (stomata types: paracytic in Senna, anisocytic in Belladonna; trichomes, starch grains, calcium oxalate crystals), Physical Constants (Total ash, Acid-insoluble ash to detect silica/earthy matter, Water-soluble ash, Swelling index for mucilage-containing drugs like Psyllium)."
        ],
        quiz: [
          {
            q: "Which reagent is commonly used to detect alkaloids by forming a reddish-brown precipitate?",
            options: ["A. Dragendorff's reagent", "B. Fehling's reagent", "C. Ferric chloride", "D. Molisch's reagent"],
            ans: "A. Dragendorff's reagent",
            exp: "Dragendorff's reagent (potassium bismuth iodide) produces an orange or reddish-brown precipitate with alkaloids."
          },
          {
            q: "Which chemical test is specifically used to identify anthraquinone glycosides such as Sennosides?",
            options: ["A. Keller-Kiliani test", "B. Borntrager's test", "C. Shinoda test", "D. Biuret test"],
            ans: "B. Borntrager's test",
            exp: "Borntrager's test produces a rose-pink to red color in the aqueous ammonia layer when free anthraquinones are present."
          }
        ]
      },
      {
        id: "industrial",
        theme: "1. Pharmaceutical Sciences & Technology (42.5%)",
        title: "Industrial Pharmacy (5%)",
        notes: [
          "cGMP (Current Good Manufacturing Practice): Quality Assurance (QA - proactive system ensuring quality is built into product) vs Quality Control (QC - reactive sampling & testing of raw materials, in-process, and finished products), Standard Operating Procedures (SOPs), Batch Manufacturing Record (BMR), Cleanroom Classifications (ISO Class 5 / EU Grade A laminar airflow for aseptic filling; HEPA filters remove 99.97% of particles ≥ 0.3 µm).",
          "Validation: Installation Qualification (IQ - equipment installed per specs), Operational Qualification (OQ - equipment operates within limits), Performance Qualification (PQ - consistent performance under real conditions), Process Validation (Prospective before marketing, Concurrent during routine production, Retrospective from historical data), Cleaning Validation.",
          "Packaging & Containers: Type I Glass (Borosilicate glass - highest hydrolytic resistance, no leaching, used for all buffered/unbuffered aqueous parenterals), Type II Glass (Treated soda-lime glass - surface de-alkalized with sulfur dioxide, suitable for acidic and neutral parenterals), Type III Glass (Regular soda-lime glass - for non-parenterals and dry powders for reconstitution), Type IV Glass (NP general-purpose soda-lime - for oral/topical products only)."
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
          "Cardiovascular: Hypertension (General first-line: Thiazide diuretic, CCB, ACEi, or ARB; Diabetes/CKD with albuminuria -> ACEi/ARB; Pregnancy -> Methyldopa, Labetalol, Nifedipine ER; Hypertensive emergency -> IV Labetalol, Nicardipine, Nitroprusside), Heart Failure with Reduced Ejection Fraction (HFrEF 4 Pillars of GDMT: 1. ARNI [Sacubitril/Valsartan] or ACEi/ARB + 2. Evidence-based Beta-blocker [Carvedilol, Metoprolol succinate, Bisoprolol] + 3. MRA [Spironolactone] + 4. SGLT2 inhibitor [Dapagliflozin/Empagliflozin]).",
          "Infectious Diseases: Community-Acquired Pneumonia (Outpatient healthy: Amoxicillin 1g TID or Doxycycline; Outpatient with comorbidities: Amoxicillin/Clavulanate + Azithromycin/Doxycycline or Respiratory Fluoroquinolone; Inpatient non-ICU: Ceftriaxone + Azithromycin), Tuberculosis (Drug-susceptible TB: 2 months RHZE intensive phase + 4 months RH continuation phase), HIV/AIDS (First-line adult ART in Ethiopia: TDF + 3TC + DTG; Cotrimoxazole preventive therapy if CD4 < 350 cells/mm³ or WHO Stage 3/4).",
          "Endocrine & Renal: Type 2 Diabetes (Metformin first-line; add SGLT2i or GLP-1 RA if established ASCVD, HF, or CKD), Diabetic Ketoacidosis (DKA - Triad: Hyperglycemia > 250 mg/dL, Metabolic acidosis pH < 7.3 / HCO3 < 18 mEq/L, Ketonemia; Management order: 1. IV 0.9% Normal Saline fluid resuscitation -> 2. Potassium replacement if K+ 3.3-5.2 mEq/L [hold insulin if K+ < 3.3!] -> 3. IV Regular Insulin 0.1 units/kg/hr), Reference Ranges (Serum Na+: 135-145 mEq/L, K+: 3.5-5.0 mEq/L, SCr: 0.6-1.2 mg/dL, HbA1c diabetic goal: < 7.0%).",
          "Respiratory & GI: Asthma Stepwise Management (Track 1 preferred: low-dose ICS-Formoterol as both maintenance and reliever therapy; acute severe exacerbation: Oxygen + inhaled SABA + Ipratropium + systemic corticosteroids), Peptic Ulcer Disease (H. pylori Bismuth Quadruple Therapy: PPI + Bismuth subsalicylate + Metronidazole + Tetracycline for 14 days)."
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
          },
          {
            q: "In a patient presenting with Diabetic Ketoacidosis (DKA) whose initial serum potassium is 3.0 mEq/L (reference: 3.5-5.0 mEq/L), what is the immediate priority before starting IV insulin?",
            options: [
              "A. Start IV regular insulin bolus immediately",
              "B. Administer IV fluids and potassium replacement until K+ ≥ 3.3 mEq/L",
              "C. Administer IV sodium bicarbonate",
              "D. Give subcutaneous glargine"
            ],
            ans: "B. Administer IV fluids and potassium replacement until K+ ≥ 3.3 mEq/L",
            exp: "Insulin drives potassium into cells; starting insulin when K+ < 3.3 mEq/L can precipitate fatal cardiac arrhythmias."
          }
        ]
      },
      {
        id: "internal_med",
        theme: "2. Pharmaceutical Care (35%)",
        title: "Internal Medicine Clerkship (5%)",
        notes: [
          "Patient Care Process (SOAP): Subjective (chief complaint, HPI, past medical/medication history, allergies), Objective (vital signs, physical exam, laboratory values, imaging), Assessment (problem list, etiology, severity, DTP identification), Plan (therapeutic goals, drug/dose/route/frequency/duration, efficacy & toxicity monitoring parameters, patient education).",
          "Drug Therapy Problems (DTPs - 7 Categories): 1. Unnecessary drug therapy (no valid indication/duplicate therapy), 2. Needs additional drug therapy (untreated condition/prophylaxis), 3. Ineffective drug product, 4. Dosage too low, 5. Adverse drug reaction (ADR), 6. Dosage too high, 7. Non-adherence.",
          "Inpatient Monitoring & Anticoagulation: Cockcroft-Gault CrCl = [(140 - age) × IBW (kg)] / (72 × SCr) [× 0.85 if female]. Warfarin Anticoagulation: Target INR 2.0-3.0 (DVT/PE/AFib) or 2.5-3.5 (mechanical mitral valve); Management of Elevated INR: INR 4.5-10 with no bleeding -> hold warfarin (consider oral Vitamin K 1-2.5 mg if high bleeding risk); INR > 10 with no bleeding -> hold warfarin + oral Vitamin K 2.5-5 mg; Serious/Major bleeding at any INR -> hold warfarin + IV Vitamin K 10 mg + 4-factor PCC (or FFP)."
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
          "Pediatric Pharmacokinetics: Neonates have higher total body water (~75-80% vs 60% in adults -> larger Vd and higher mg/kg loading dose for hydrophilic drugs like aminoglycosides), lower plasma protein binding (higher free fraction of phenytoin/bilirubin), immature hepatic UDP-glucuronosyltransferase (Chloramphenicol accumulates -> Gray Baby Syndrome), and immature GFR (reaches adult capacity around 12 months of age).",
          "Weight-Based Dosing & Pediatric Contraindications: Calculate mg/kg/day accurately and never exceed maximum adult daily dose. Contraindicated drugs: Tetracyclines in children < 8 years (permanent tooth staining & enamel hypoplasia), Fluoroquinolones (cartilage/joint arthropathy), Aspirin in children/adolescents with viral infections (Reye's syndrome: encephalopathy + fatty liver), Ceftriaxone in hyperbilirubinemic neonates (displaces bilirubin from albumin -> kernicterus).",
          "Common Pediatric Conditions: Acute Otitis Media (High-dose Amoxicillin 80-90 mg/kg/day divided BID), Acute Watery Diarrhea (Low-osmolarity ORS + Oral Zinc 20 mg/day for 10-14 days [10 mg/day for infants < 6 months]), Severe Acute Malnutrition (SAM - Phase 1 stabilization with F-75 therapeutic milk; Phase 2 rehabilitation with F-100 or RUTF [Plumpy'Nut])."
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
          "Chronic Disease Management: Outpatient follow-up for Dyslipidemia (High-intensity statin: Atorvastatin 40-80 mg or Rosuvastatin 20-40 mg for clinical ASCVD, LDL ≥ 190 mg/dL, or high-risk diabetes), Hypertension (lifestyle DASH diet + sodium restriction < 2g/day + pharmacotherapy to target < 130/80 mmHg), Asthma/COPD inhaler technique checks (shake MDI, slow deep inhalation, 10-sec breath hold, rinse mouth after ICS to prevent oral candidiasis).",
          "Medication Therapy Management (MTM): 5 Core Elements: 1. Medication Therapy Review (MTR), 2. Personal Medication Record (PMR), 3. Medication-Related Action Plan (MAP), 4. Intervention and/or Referral, 5. Documentation and Follow-up.",
          "Preventive Care & Immunizations: Live attenuated vaccines (MMR, Varicella, BCG, Oral Polio, Yellow Fever, Rotavirus) are contraindicated during pregnancy and in severely immunocompromised patients."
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
          "Prescription Handling & Good Dispensing Practice: 1. Receive & validate prescription (prescriber details, date, patient age/weight, drug name/strength/dosage form/quantity) -> 2. Interpret & check clinical appropriateness (dose, interactions, allergies, LASA drugs) -> 3. Prepare & label medication (patient name, drug name/strength, clear directions, expiration date, auxiliary labels) -> 4. Issue & counsel patient -> 5. Record & document.",
          "Pharmaceutical Calculations: Percentage w/v = grams of solute per 100 mL solution; Alligation Alternate (calculates parts of higher and lower strength preparations needed to make an intermediate strength); Milliequivalents (mEq = [mg × valence] / molecular weight); IV Flow Rate (drops/min = [Volume in mL × Drop factor in gtt/mL] / Time in minutes).",
          "Patient Counseling (Indian Health Service Three Prime Questions): 1. What did your doctor tell you the medication is for? 2. How did your doctor tell you to take it? 3. What did your doctor tell you to expect? (Followed by Final Verification / Teach-back)."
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
          "Drug Information Resources Hierarchy: Tertiary Resources (general, quick-access synthesized summaries: UpToDate, Lexicomp, Micromedex, Ethiopian Standard Treatment Guidelines [STG], Martindale, Dipiro's Pharmacotherapy), Secondary Resources (indexing and abstracting systems used to locate primary literature: PubMed/MEDLINE, Embase, Scopus, Cochrane Library), Primary Resources (original peer-reviewed research: Randomized Controlled Trials [RCTs], cohort studies, case-control studies, case reports).",
          "Modified Systematic Approach to DI Requests: Step 1: Secure requestor demographics -> Step 2: Obtain pertinent background information -> Step 3: Determine & categorize the ultimate question -> Step 4: Develop search strategy (start with Tertiary -> Secondary -> Primary) -> Step 5: Perform evaluation, analysis & synthesis -> Step 6: Formulate & provide response -> Step 7: Conduct follow-up & documentation.",
          "Biostatistics & Evidence-Based Medicine: Absolute Risk Reduction (ARR = CER - EER), Relative Risk Reduction (RRR = ARR / CER), Number Needed to Treat (NNT = 1 / ARR, always rounded UP to the next whole number), p-value < 0.05 indicates statistical significance (rejects null hypothesis)."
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
          "Patient-Centered Communication: Active listening (eye contact, nodding, paraphrasing), Empathy (acknowledging patient feelings without judgment), Open-ended questions ('What questions do you have?' rather than 'Do you have any questions?'), Teach-Back Method (asking the patient to explain in their own words how they will take their medicine), Avoiding complex medical jargon.",
          "Barriers to Communication: Environmental barriers (lack of counseling privacy, counter glass, background noise), Patient barriers (low health literacy, language differences, hearing/visual impairment, acute pain/anxiety), Pharmacist barriers (time pressure, interrupting, stereotyping).",
          "Interprofessional Communication (SBAR): Structured clinical communication tool with physicians and nurses: S = Situation (identify yourself, patient, and current problem), B = Background (relevant diagnosis, allergies, current meds), A = Assessment (your clinical evaluation/DTP identified), R = Recommendation (specific actionable drug/dose change requested)."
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
          "Pharmaceutical Logistics Cycle: Product Selection (based on National Essential Medicines List & STGs) -> Quantification -> Procurement -> Inventory Management & Storage -> Distribution -> Rational Use (all linked by Management Support & LMIS [Logistics Management Information System - Bin Cards, Stock Cards, RRF]).",
          "Inventory Classification (ABC & VEN): ABC Analysis (based on annual monetary consumption value / Pareto principle: Class A = ~10-20% of items accounting for ~70-80% of budget; Class B = ~20% items / ~15-20% budget; Class C = ~60-70% items / ~5-10% budget), VEN Analysis (Vital = life-saving/essential for basic health services, never allow stockout; Essential = effective against less severe conditions; Non-essential = minor/self-limiting conditions, lowest priority when funds are limited).",
          "Quantification & Stock Management: Consumption Method (uses historical Average Monthly Consumption [AMC] adjusted for stockout days), Morbidity Method (uses disease incidence and standard treatment protocols), Proxy Consumption. Store Management: FEFO (First Expiry, First Out), FIFO (First In, First Out), Minimum Stock Level, Maximum Stock Level, Emergency Order Point (EOP)."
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
          "Pharmacoeconomic Evaluation Methods: 1. Cost-Minimization Analysis (CMA - compares alternatives with proven equal clinical efficacy/safety to find the lowest cost), 2. Cost-Effectiveness Analysis (CEA - outcomes measured in natural clinical units such as mmHg blood pressure reduced, cases cured, or life-years gained; uses ICER = [Cost A - Cost B] / [Effect A - Effect B]), 3. Cost-Utility Analysis (CUA - outcomes measured in Quality-Adjusted Life Years [QALYs] or DALYs), 4. Cost-Benefit Analysis (CBA - both costs and clinical benefits expressed in monetary terms [Birr/Dollars]).",
          "Healthcare Cost Categories: Direct Medical Costs (medications, lab tests, physician visits, hospitalization), Direct Non-Medical Costs (patient transportation, food/lodging during care), Indirect Costs (lost productivity/wages due to illness or premature death), Intangible Costs (pain, anxiety, reduced quality of life).",
          "Medical Supplies & Cold Chain Management: Vaccine Cold Chain temperature must be strictly maintained between +2°C and +8°C in an Ice-Lined Refrigerator (ILR). Freeze-sensitive vaccines (Hepatitis B, DPT-HepB-Hib [Pentavalent], PCV, IPV, Tetanus Toxoid) must NEVER be frozen; the Shake Test is performed to detect freezing damage. Vaccine Vial Monitor (VVM) indicates cumulative heat exposure."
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
          "Regulatory Framework in Ethiopia: Ethiopian Food and Drug Authority (EFDA - established under Food and Medicine Administration Proclamation No. 1112/2019) mandates marketing authorization/registration of medicines, licensing of pharmacy professionals and premises (community pharmacies, drug stores, rural drug vendors, wholesalers, manufacturers), Good Distribution Practice (GDP), and pharmacovigilance (ADR reporting).",
          "Controlled Substances Regulation: Narcotic Drugs and Psychotropic Substances (NDPS - e.g., Morphine, Pethidine, Fentanyl, Diazepam, Phenobarbital) require special serialized prescriptions, storage in a secure double-locked cabinet/safe, dispensing only by a licensed pharmacist, and meticulous daily balance register documentation.",
          "Bioethical Principles in Pharmacy: 1. Autonomy (respecting patient's right to make informed decisions about their own healthcare & informed consent), 2. Beneficence (acting in the best clinical interest of the patient), 3. Non-maleficence ('Primum non nocere' - first, do no harm; preventing medication errors & ADRs), 4. Justice (fair, equitable distribution of healthcare resources and medicines), 5. Veracity (truthfulness) & Confidentiality (protecting patient health records)."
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
    body { font-family: system-ui, -apple-system, sans-serif; background: #f4f7f9; color: #1e293b; margin: 0; padding: 0; line-height: 1.65; }
    header { background: #0f766e; color: #fff; padding: 16px; text-align: center; }
    header h1 { margin: 0; font-size: 1.3rem; }
    header p { margin: 4px 0 0; font-size: 0.85rem; opacity: 0.9; }
    .container { max-width: 800px; margin: 16px auto; padding: 0 12px 40px; }
    .card { background: #fff; border-radius: 10px; padding: 16px; margin-bottom: 14px; box-shadow: 0 2px 6px rgba(0,0,0,0.06); }
    .theme-badge { display: inline-block; background: #ccfbf1; color: #0f766e; font-size: 0.78rem; font-weight: 700; padding: 3px 8px; border-radius: 5px; margin-bottom: 6px; }
    .course-link { display: block; text-decoration: none; color: #0f172a; font-weight: 600; font-size: 1.05rem; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
    .course-link:last-child { border-bottom: none; }
    .course-link:hover { color: #0f766e; }
    .nav-bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .btn { text-decoration: none; padding: 8px 14px; border-radius: 6px; font-weight: 600; font-size: 0.9rem; background: #e2e8f0; color: #1e293b; border: none; cursor: pointer; }
    .btn-active { background: #0f766e; color: #fff; }
    .btn-ai { background: #2563eb; color: #fff; width: 100%; padding: 12px; font-size: 0.95rem; margin-top: 12px; border-radius: 8px; font-weight: 700; cursor: pointer; border: none; }
    .btn-ai:disabled { opacity: 0.6; cursor: not-allowed; }
    .ai-box { margin-top: 14px; padding: 14px; background: #f8fafc; border-left: 4px solid #2563eb; border-radius: 8px; white-space: pre-wrap; font-size: 0.95rem; display: none; }
    ul { padding-left: 20px; }
    li { margin-bottom: 12px; }
    details { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; margin-top: 8px; }
    summary { font-weight: 700; color: #0f766e; cursor: pointer; }
    .footer-note { font-size: 0.8rem; color: #64748b; text-align: center; margin-top: 24px; }
  </style>
</head>
<body>
  <header>
    <h1>🇪🇹 Pharmacy Exit Exam Blueprint Hub</h1>
    <p>15 Core B.Pharm Courses • Comprehensive Study Notes & Practice MCQs</p>
  </header>
  <div class="container">`;

    const htmlFooter = `
    <div class="footer-note">
      This is for informational purposes only. For medical advice or diagnosis, consult a professional. AI responses may include mistakes.
    </div>
  </div>
  <script>
    async function loadAI(type) {
      const btn = document.getElementById("ai-btn");
      const box = document.getElementById("ai-output");
      btn.disabled = true;
      box.style.display = "block";
      box.textContent = type === "note"
        ? "⏳ Generating comprehensive detailed study guide... Please wait..."
        : "⏳ Generating 5 new clinical case MCQs with explanations... Please wait...";
      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: window.COURSE_TITLE,
            topics: window.COURSE_TOPICS,
            type: type
          })
        });
        const data = await res.json();
        box.textContent = data.text;
      } catch (e) {
        box.textContent = "⚠️ Network error: " + e.message;
      } finally {
        btn.disabled = false;
      }
    }
  </script>
</body>
</html>`;

    let bodyContent = "";

    if (!selected) {
      const themes = [...new Set(courses.map(c => c.theme))];
      bodyContent += `<div class="card"><p>Select any of the <strong>15 Pharmacy Blueprint Courses</strong> below to read detailed high-yield study notes and test yourself with MCQs:</p></div>`;
      for (const theme of themes) {
        const group = courses.filter(c => c.theme === theme);
        bodyContent += `<div class="card"><div class="theme-badge">${theme}</div>`;
        for (const item of group) {
          bodyContent += `<a class="course-link" href="/?course=${item.id}&mode=notes">📘 ${item.title} →</a>`;
        }
        bodyContent += `</div>`;
      }
    } else {
      const safeTitle = JSON.stringify(selected.title);
      const safeTopics = JSON.stringify(selected.notes.join(" | "));
      bodyContent += `
        <script>
          window.COURSE_TITLE = ${safeTitle};
          window.COURSE_TOPICS = ${safeTopics};
        </script>
        <div class="nav-bar">
          <a class="btn" href="/">← All 15 Courses</a>
          <a class="btn ${mode === "notes" ? "btn-active" : ""}" href="/?course=${selected.id}&mode=notes">📖 Comprehensive Study Notes</a>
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
        bodyContent += `
          <button id="ai-btn" class="btn-ai" onclick="loadAI('quiz')">🤖 Generate 5 More Clinical Case MCQs</button>
          <div id="ai-output" class="ai-box"></div>`;
      } else {
        bodyContent += `
          <ul>${selected.notes.map(n => `<li><strong>${n.split(":")[0]}:</strong>${n.substring(n.indexOf(":") + 1)}</li>`).join("")}</ul>
          <button id="ai-btn" class="btn-ai" onclick="loadAI('note')">🤖 Read Full Detailed Study Note (AI)</button>
          <div id="ai-output" class="ai-box"></div>`;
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
