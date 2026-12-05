/* ============================================================
   The mock question bank for this phase.
   5 subjects × 3 difficulties × 4 questions = 60 questions.

   Shape matches the Question interface exactly, so a future
   Gemini API provider can return identical objects.
   ============================================================ */
import type { Question } from './types'

export const mockQuestions: Question[] = [
  /* ================= BIOLOGY ================= */
  {
    id: 'bio-e3',
    subject: 'biology',
    difficulty: 'easy',
    question: 'Which part of the plant absorbs water and minerals from the soil?',
    options: ['Leaf', 'Root', 'Flower', 'Stem'],
    correctAnswer: 'Root',
    hints: [
      'It is the part that grows underground.',
      'It anchors the plant in place.',
      'Root hairs increase its surface area for absorption.',
    ],
    explanation:
      'Roots absorb water and dissolved minerals from the soil; root hairs greatly increase the absorbing surface area.',
  },
  {
    id: 'bio-e4',
    subject: 'biology',
    difficulty: 'easy',
    question: 'How many chambers does the human heart have?',
    options: ['Two', 'Three', 'Four', 'Five'],
    correctAnswer: 'Four',
    hints: [
      'It has the same number of chambers as the word "fourth" suggests.',
      'Two are atria and two are ventricles.',
      'Birds and mammals all share this number.',
    ],
    explanation:
      'The human heart has four chambers: the right and left atria receive blood, and the right and left ventricles pump it out.',
  },
  {
    id: 'bio-e1',
    subject: 'biology',
    difficulty: 'easy',
    question: 'Which organelle is known as the "powerhouse of the cell"?',
    options: ['Ribosome', 'Mitochondrion', 'Nucleus', 'Chloroplast'],
    correctAnswer: 'Mitochondrion',
    hints: [
      'It is where energy is produced.',
      'It performs cellular respiration.',
      'It is called the powerhouse because it makes ATP.',
    ],
    explanation:
      'The mitochondrion produces ATP through cellular respiration, earning it the nickname "powerhouse of the cell".',
  },
  {
    id: 'bio-e2',
    subject: 'biology',
    difficulty: 'easy',
    question: 'What gas do plants absorb from the air for photosynthesis?',
    options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
    correctAnswer: 'Carbon dioxide',
    hints: [
      'It is the gas humans exhale.',
      'Its chemical formula is CO2.',
      'Plants take it in through tiny pores called stomata.',
    ],
    explanation:
      'Plants absorb carbon dioxide through their stomata and use it, with water and sunlight, to make glucose during photosynthesis.',
  },
  {
    id: 'bio-m1',
    subject: 'biology',
    difficulty: 'medium',
    question: 'During which phase of mitosis do sister chromatids separate?',
    options: ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'],
    correctAnswer: 'Anaphase',
    hints: [
      'It happens after the chromatids line up in the middle.',
      'The spindle fibres shorten during this phase.',
      'It begins with the letter A and involves moving apart.',
    ],
    explanation:
      'In anaphase, spindle fibres pull sister chromatids apart toward opposite poles of the cell.',
  },
  {
    id: 'bio-m2',
    subject: 'biology',
    difficulty: 'medium',
    question: 'Which blood vessel carries oxygenated blood away from the heart?',
    options: ['Vena cava', 'Pulmonary artery', 'Aorta', 'Coronary vein'],
    correctAnswer: 'Aorta',
    hints: [
      'It is the largest artery in the body.',
      'It leaves the left ventricle.',
      'Its name starts with the same letter as "artery".',
    ],
    explanation:
      'The aorta is the body\'s largest artery; it carries oxygenated blood from the left ventricle to the rest of the body.',
  },
  {
    id: 'bio-m3',
    subject: 'biology',
    difficulty: 'medium',
    question: 'Which enzyme in saliva begins the digestion of starch?',
    options: ['Pepsin', 'Lipase', 'Amylase', 'Trypsin'],
    correctAnswer: 'Amylase',
    hints: [
      'Its name comes from "amylum", the Latin word for starch.',
      'It breaks starch into maltose.',
      'Pepsin digests protein and lipase digests fat — not this one.',
    ],
    explanation:
      'Salivary amylase hydrolyses starch into maltose, starting carbohydrate digestion in the mouth.',
  },
  {
    id: 'bio-m4',
    subject: 'biology',
    difficulty: 'medium',
    question: 'In the human circulatory system, which side of the heart pumps blood to the lungs?',
    options: ['Left side', 'Right side', 'Both sides equally', 'Neither — the lungs pump it'],
    correctAnswer: 'Right side',
    hints: [
      'It is the side that receives deoxygenated blood.',
      'The pulmonary artery carries blood away from this side.',
      'The left side pumps to the whole body, not here.',
    ],
    explanation:
      'The right ventricle pumps deoxygenated blood through the pulmonary artery to the lungs for oxygenation.',
  },
  {
    id: 'bio-h1',
    subject: 'biology',
    difficulty: 'hard',
    question: 'In an ecosystem, what happens to the total energy as it moves up trophic levels?',
    options: [
      'It increases',
      'It stays constant',
      'It decreases',
      'It doubles at each level',
    ],
    correctAnswer: 'It decreases',
    hints: [
      'Think about what happens when organisms respire.',
      'Energy is lost as heat at every level.',
      'Only about 10% passes to the next level.',
    ],
    explanation:
      'Energy decreases at each trophic level because roughly 90% is lost as heat through respiration and life processes; only about 10% passes on.',
  },
  {
    id: 'bio-h3',
    subject: 'biology',
    difficulty: 'hard',
    question: 'Which hormone lowers blood glucose concentration by promoting glucose uptake into cells?',
    options: ['Glucagon', 'Insulin', 'Adrenaline', 'Thyroxine'],
    correctAnswer: 'Insulin',
    hints: [
      'It is secreted by the beta cells of the pancreas.',
      'A deficiency of it causes diabetes mellitus.',
      'Glucagon does the opposite — it raises blood glucose.',
    ],
    explanation:
      'Insulin, released by pancreatic beta cells, promotes glucose uptake by cells and lowers blood glucose; glucagon raises it.',
  },
  {
    id: 'bio-h4',
    subject: 'biology',
    difficulty: 'hard',
    question: 'In DNA, adenine always pairs with which nitrogenous base?',
    options: ['Guanine', 'Cytosine', 'Thymine', 'Uracil'],
    correctAnswer: 'Thymine',
    hints: [
      'The pairing follows the base-complementary rule (A with T, G with C).',
      'There are two hydrogen bonds in this pair.',
      'Uracil replaces this base in RNA, not DNA.',
    ],
    explanation:
      'In DNA, adenine pairs with thymine via two hydrogen bonds (in RNA, adenine pairs with uracil instead).',
  },
  {
    id: 'bio-h2',
    subject: 'biology',
    difficulty: 'hard',
    question: 'Which process directly produces genetic variation during meiosis?',
    options: ['Cytokinesis', 'Crossing over', 'Interphase', 'Cell growth'],
    correctAnswer: 'Crossing over',
    hints: [
      'It happens during prophase I.',
      'Homologous chromosomes swap sections.',
      'It mixes up maternal and paternal alleles.',
    ],
    explanation:
      'Crossing over during prophase I exchanges genetic material between homologous chromosomes, creating new allele combinations.',
  },

  /* ================= CHEMISTRY ================= */
  {
    id: 'che-e1',
    subject: 'chemistry',
    difficulty: 'easy',
    question: 'What is the chemical symbol for potassium?',
    options: ['P', 'Po', 'K', 'Pt'],
    correctAnswer: 'K',
    hints: [
      'It comes from a Latin name.',
      'The Latin name is "kalium".',
      'It is the first letter of kalium.',
    ],
    explanation:
      'Potassium\'s symbol K comes from its Latin name "kalium".',
  },
  {
    id: 'che-e2',
    subject: 'chemistry',
    difficulty: 'easy',
    question: 'What is the pH of a neutral solution at 25°C?',
    options: ['0', '7', '10', '14'],
    correctAnswer: '7',
    hints: [
      'It is in the middle of the pH scale.',
      'Pure water has this pH.',
      'Acids are below it and bases are above it.',
    ],
    explanation:
      'A neutral solution like pure water has a pH of 7 at 25°C; acids are below 7 and bases above.',
  },
  {
    id: 'che-e3',
    subject: 'chemistry',
    difficulty: 'easy',
    question: 'What is the lightest element on the periodic table?',
    options: ['Helium', 'Carbon', 'Hydrogen', 'Lithium'],
    correctAnswer: 'Hydrogen',
    hints: [
      'It is the first element on the periodic table.',
      'Its atomic number is 1.',
      'Stars like the Sun are mostly made of it.',
    ],
    explanation:
      'Hydrogen is element number 1, with only one proton, making it the lightest element in the universe.',
  },
  {
    id: 'che-e4',
    subject: 'chemistry',
    difficulty: 'easy',
    question: 'Which state of matter has a fixed volume but takes the shape of its container?',
    options: ['Solid', 'Liquid', 'Gas', 'Plasma'],
    correctAnswer: 'Liquid',
    hints: [
      'Its particles can slide past each other but stay close together.',
      'Solids keep their own shape, so not that one.',
      'Water is the most common example.',
    ],
    explanation:
      'Liquid particles are close together (fixed volume) but can move past one another, so a liquid takes the shape of its container.',
  },
  {
    id: 'che-m1',
    subject: 'chemistry',
    difficulty: 'medium',
    question: 'How many moles are in 36 g of water (H2O, molar mass 18 g/mol)?',
    options: ['1 mole', '2 moles', '3 moles', '0.5 mole'],
    correctAnswer: '2 moles',
    hints: [
      'Use the formula: moles = mass ÷ molar mass.',
      'Divide 36 by 18.',
      'The answer is exactly double one mole.',
    ],
    explanation: 'Moles = 36 g ÷ 18 g/mol = 2 moles of water.',
  },
  {
    id: 'che-m2',
    subject: 'chemistry',
    difficulty: 'medium',
    question: 'Which particle determines the atomic number of an element?',
    options: ['Neutron', 'Electron', 'Proton', 'Nucleon'],
    correctAnswer: 'Proton',
    hints: [
      'It has a positive charge.',
      'It sits inside the nucleus.',
      'Elements are listed in the periodic table by this count.',
    ],
    explanation:
      'The atomic number equals the number of protons in the nucleus, which defines the element.',
  },
  {
    id: 'che-m3',
    subject: 'chemistry',
    difficulty: 'medium',
    question: 'What type of bond forms when sodium (Na) reacts with chlorine (Cl)?',
    options: ['Covalent bond', 'Ionic bond', 'Metallic bond', 'Hydrogen bond'],
    correctAnswer: 'Ionic bond',
    hints: [
      'One atom donates an electron and the other accepts it.',
      'Oppositely charged ions attract each other.',
      'Covalent bonds share electrons — this one transfers them.',
    ],
    explanation:
      'Sodium transfers its outer electron to chlorine, forming Na⁺ and Cl⁻ ions that attract each other — an ionic bond (NaCl).',
  },
  {
    id: 'che-m4',
    subject: 'chemistry',
    difficulty: 'medium',
    question: 'What is the concentration of a solution with 0.5 moles of solute in 250 cm³ of solution?',
    options: ['1.0 mol/dm³', '2.0 mol/dm³', '0.125 mol/dm³', '4.0 mol/dm³'],
    correctAnswer: '2.0 mol/dm³',
    hints: [
      'Concentration = moles ÷ volume in dm³.',
      'Convert first: 250 cm³ = 0.25 dm³.',
      'Divide 0.5 by 0.25.',
    ],
    explanation:
      '250 cm³ = 0.25 dm³, so concentration = 0.5 mol ÷ 0.25 dm³ = 2.0 mol/dm³.',
  },
  {
    id: 'che-h1',
    subject: 'chemistry',
    difficulty: 'hard',
    question: 'What is the oxidation number of sulphur in H2SO4?',
    options: ['+2', '+4', '+6', '-2'],
    correctAnswer: '+6',
    hints: [
      'Set up an equation: 2(+1) + S + 4(-2) = 0.',
      'Hydrogen is +1 and oxygen is -2 here.',
      'Solve for S: 2 - 8 + S = 0.',
    ],
    explanation:
      'With H = +1 and O = -2: (2 × +1) + S + (4 × -2) = 0, so S = +6.',
  },
  {
    id: 'che-h3',
    subject: 'chemistry',
    difficulty: 'hard',
    question: 'Which element has the highest first ionisation energy among the second-period elements?',
    options: ['Lithium', 'Carbon', 'Neon', 'Fluorine'],
    correctAnswer: 'Neon',
    hints: [
      'Ionisation energy generally increases across a period.',
      'Full outer shells resist losing electrons the most.',
      'Noble gases sit at the far right of the period.',
    ],
    explanation:
      'Neon, a noble gas with a complete octet, has the highest first ionisation energy in period 2 — its electrons are held most tightly.',
  },
  {
    id: 'che-h4',
    subject: 'chemistry',
    difficulty: 'hard',
    question: 'In an electrolytic cell, oxidation occurs at which electrode?',
    options: ['Cathode', 'Anode', 'Both electrodes', 'Neither electrode'],
    correctAnswer: 'Anode',
    hints: [
      'Remember the mnemonic: OIL RIG — Oxidation Is Loss of electrons.',
      'In electrolysis, the anode is positive.',
      'Reduction happens at the cathode, so not that one.',
    ],
    explanation:
      'Oxidation (loss of electrons) always occurs at the anode; in an electrolytic cell the anode is the positive electrode.',
  },
  {
    id: 'che-h2',
    subject: 'chemistry',
    difficulty: 'hard',
    question: 'According to Le Chatelier\'s principle, increasing pressure on N2 + 3H2 ⇌ 2NH3 shifts equilibrium to…',
    options: ['The left', 'The right', 'No shift', 'Depends on temperature'],
    correctAnswer: 'The right',
    hints: [
      'Pressure favours the side with fewer gas molecules.',
      'Count molecules: 4 on the left, 2 on the right.',
      'Fewer molecules means less volume — the product side.',
    ],
    explanation:
      'There are 4 gas molecules on the left and only 2 on the right, so higher pressure shifts equilibrium toward the right (more NH3).',
  },

  /* ================= PHYSICS ================= */
  {
    id: 'phy-e3',
    subject: 'physics',
    difficulty: 'easy',
    question: 'What is the SI unit of power?',
    options: ['Newton', 'Watt', 'Joule', 'Ampere'],
    correctAnswer: 'Watt',
    hints: [
      'It equals one joule per second.',
      'Light bulbs are rated using this unit.',
      'It is named after James Watt of steam-engine fame.',
    ],
    explanation:
      'Power is measured in watts (W); 1 W = 1 joule of energy transferred per second.',
  },
  {
    id: 'phy-e4',
    subject: 'physics',
    difficulty: 'easy',
    question: 'Which type of energy is stored in a stretched rubber band?',
    options: ['Kinetic energy', 'Gravitational potential energy', 'Elastic potential energy', 'Thermal energy'],
    correctAnswer: 'Elastic potential energy',
    hints: [
      'It is stored because of the object\u2019s shape or stretch.',
      'Springs store the same kind of energy when compressed.',
      'Kinetic energy is for moving objects — this one is not moving.',
    ],
    explanation:
      'A stretched rubber band stores elastic potential energy, which converts to kinetic energy when it snaps back.',
  },
  {
    id: 'phy-e1',
    subject: 'physics',
    difficulty: 'easy',
    question: 'What is the SI unit of force?',
    options: ['Joule', 'Watt', 'Newton', 'Pascal'],
    correctAnswer: 'Newton',
    hints: [
      'It is named after a famous physicist.',
      'It equals kg·m/s².',
      'His first name was Isaac.',
    ],
    explanation:
      'Force is measured in newtons (N), named after Sir Isaac Newton; 1 N = 1 kg·m/s².',
  },
  {
    id: 'phy-e2',
    subject: 'physics',
    difficulty: 'easy',
    question: 'A car speeds up from 0 to 20 m/s in 5 s. What is its acceleration?',
    options: ['2 m/s²', '4 m/s²', '5 m/s²', '100 m/s²'],
    correctAnswer: '4 m/s²',
    hints: [
      'Use a = (v - u) / t.',
      'The change in velocity is 20 m/s.',
      'Divide 20 by 5.',
    ],
    explanation: 'a = (20 - 0) m/s ÷ 5 s = 4 m/s².',
  },
  {
    id: 'phy-m1',
    subject: 'physics',
    difficulty: 'medium',
    question: 'Which quantity is conserved in an elastic collision?',
    options: ['Only momentum', 'Only kinetic energy', 'Both momentum and kinetic energy', 'Velocity'],
    correctAnswer: 'Both momentum and kinetic energy',
    hints: [
      'Two quantities are conserved, not one.',
      'Momentum is always conserved in collisions.',
      'In *elastic* collisions, energy of motion is also kept.',
    ],
    explanation:
      'Momentum is conserved in all collisions; elastic collisions additionally conserve kinetic energy.',
  },
  {
    id: 'phy-m2',
    subject: 'physics',
    difficulty: 'medium',
    question: 'A 5 kg mass is lifted 2 m in 10 s. What is the power? (g = 10 m/s²)',
    options: ['1 W', '5 W', '10 W', '100 W'],
    correctAnswer: '10 W',
    hints: [
      'Power = work ÷ time, and work = mgh.',
      'Work = 5 × 10 × 2 = 100 J.',
      'Divide 100 J by 10 s.',
    ],
    explanation: 'Work = mgh = 5 × 10 × 2 = 100 J. Power = 100 J ÷ 10 s = 10 W.',
  },
  {
    id: 'phy-m3',
    subject: 'physics',
    difficulty: 'medium',
    question: 'According to Ohm\u2019s law, what is the current through a 12 Ω resistor connected to a 24 V battery?',
    options: ['0.5 A', '2 A', '12 A', '288 A'],
    correctAnswer: '2 A',
    hints: [
      'Use I = V ÷ R.',
      'Divide 24 by 12.',
      'The answer is an even whole number of amps.',
    ],
    explanation: 'Ohm\u2019s law: I = V/R = 24 V ÷ 12 Ω = 2 A.',
  },
  {
    id: 'phy-m4',
    subject: 'physics',
    difficulty: 'medium',
    question: 'Which wave property determines the pitch of a sound?',
    options: ['Amplitude', 'Frequency', 'Wavelength speed', 'Volume'],
    correctAnswer: 'Frequency',
    hints: [
      'Higher values of it mean a higher-pitched sound.',
      'It counts how many waves pass per second.',
      'Amplitude determines loudness, not pitch.',
    ],
    explanation:
      'Pitch is determined by frequency: more vibrations per second produce a higher-pitched sound, while amplitude controls loudness.',
  },
  {
    id: 'phy-h1',
    subject: 'physics',
    difficulty: 'hard',
    question: 'A satellite orbits Earth at constant speed. Is it accelerating?',
    options: [
      'No, its speed is constant',
      'Yes, its direction changes',
      'Only when it speeds up',
      'Only at the highest point',
    ],
    correctAnswer: 'Yes, its direction changes',
    hints: [
      'Acceleration is about velocity, not just speed.',
      'Velocity is a vector — it has direction.',
      'Circular motion constantly changes direction.',
    ],
    explanation:
      'In circular orbit the velocity direction changes continuously, so the satellite is accelerating (centripetal acceleration) even at constant speed.',
  },
  {
    id: 'phy-h3',
    subject: 'physics',
    difficulty: 'hard',
    question: 'An object floats in water. What can be said about its density compared to water?',
    options: [
      'It is greater than water\u2019s density',
      'It is less than water\u2019s density',
      'It is exactly equal to water\u2019s density',
      'Density does not affect floating',
    ],
    correctAnswer: 'It is less than water\u2019s density',
    hints: [
      'Archimedes\u2019 principle compares upthrust with weight.',
      'Wood floats; iron sinks — what differs between them?',
      'Less dense substances sit above more dense ones.',
    ],
    explanation:
      'An object floats when its density is lower than the fluid\u2019s, so the upthrust (weight of displaced fluid) balances its weight at equilibrium.',
  },
  {
    id: 'phy-h4',
    subject: 'physics',
    difficulty: 'hard',
    question: 'What does a transformer do in an alternating-current circuit?',
    options: [
      'Converts AC into DC',
      'Changes the voltage of AC',
      'Stores electrical energy',
      'Increases the current always',
    ],
    correctAnswer: 'Changes the voltage of AC',
    hints: [
      'It works by mutual induction between two coils.',
      'Step-up and step-down are its two types.',
      'It cannot change the frequency of the supply.',
    ],
    explanation:
      'A transformer changes the voltage of an alternating current via mutual induction between its primary and secondary coils, stepping it up or down.',
  },
  {
    id: 'phy-h2',
    subject: 'physics',
    difficulty: 'hard',
    question: 'What happens to the resistance of a wire if its cross-sectional area doubles?',
    options: ['Doubles', 'Halves', 'Stays the same', 'Quadruples'],
    correctAnswer: 'Halves',
    hints: [
      'R = ρL/A.',
      'A is in the denominator.',
      'Bigger area means more room for electrons to flow.',
    ],
    explanation:
      'Resistance R = ρL/A is inversely proportional to area, so doubling A halves R.',
  },

  /* ================= MATHEMATICS ================= */
  {
    id: 'mat-e1',
    subject: 'mathematics',
    difficulty: 'easy',
    question: 'Solve: 3x + 6 = 21. What is x?',
    options: ['3', '5', '7', '9'],
    correctAnswer: '5',
    hints: [
      'Subtract 6 from both sides first.',
      'That gives 3x = 15.',
      'Divide both sides by 3.',
    ],
    explanation: '3x + 6 = 21 → 3x = 15 → x = 5.',
  },
  {
    id: 'mat-e2',
    subject: 'mathematics',
    difficulty: 'easy',
    question: 'What is 15% of 80?',
    options: ['8', '10', '12', '15'],
    correctAnswer: '12',
    hints: [
      '10% of 80 is 8.',
      '5% of 80 is 4.',
      'Add those two together.',
    ],
    explanation: '15% = 10% + 5% = 8 + 4 = 12.',
  },
  {
    id: 'mat-e3',
    subject: 'mathematics',
    difficulty: 'easy',
    question: 'What is the value of 7² − 4 × 3?',
    options: ['9', '37', '72', '21'],
    correctAnswer: '37',
    hints: [
      'Follow the order of operations: powers first, then multiplication.',
      '7² = 49.',
      'Then compute 49 − 12.',
    ],
    explanation: '7² = 49 and 4 × 3 = 12, so 49 − 12 = 37.',
  },
  {
    id: 'mat-e4',
    subject: 'mathematics',
    difficulty: 'easy',
    question: 'A rectangle is 8 cm long and 5 cm wide. What is its perimeter?',
    options: ['13 cm', '26 cm', '40 cm', '20 cm'],
    correctAnswer: '26 cm',
    hints: [
      'Perimeter is the total distance around the shape.',
      'Add up all four sides: 8 + 5 + 8 + 5.',
      'Double the sum of length and width.',
    ],
    explanation: 'Perimeter = 2 × (8 + 5) = 2 × 13 = 26 cm.',
  },
  {
    id: 'mat-m1',
    subject: 'mathematics',
    difficulty: 'medium',
    question: 'Factorise: x² - 9',
    options: ['(x-3)(x+3)', '(x-3)²', '(x+3)²', '(x-9)(x+1)'],
    correctAnswer: '(x-3)(x+3)',
    hints: [
      'It is a difference of two squares.',
      '9 is 3².',
      'a² - b² = (a-b)(a+b).',
    ],
    explanation: 'x² - 9 = x² - 3² = (x - 3)(x + 3), the difference of two squares.',
  },
  {
    id: 'mat-m2',
    subject: 'mathematics',
    difficulty: 'medium',
    question: 'The angles of a triangle are x, 2x and 60°. What is x?',
    options: ['20°', '30°', '40°', '60°'],
    correctAnswer: '40°',
    hints: [
      'Angles in a triangle add to 180°.',
      'So x + 2x + 60 = 180.',
      'Solve 3x = 120.',
    ],
    explanation: 'x + 2x + 60 = 180 → 3x = 120 → x = 40°.',
  },
  {
    id: 'mat-m3',
    subject: 'mathematics',
    difficulty: 'medium',
    question: 'Solve the simultaneous equations: x + y = 10 and x − y = 2. What is y?',
    options: ['3', '4', '6', '8'],
    correctAnswer: '4',
    hints: [
      'Add the two equations together to eliminate y.',
      'That gives 2x = 12, so x = 6.',
      'Substitute x = 6 back into x + y = 10.',
    ],
    explanation: 'Adding the equations: 2x = 12 → x = 6. Then y = 10 − 6 = 4.',
  },
  {
    id: 'mat-m4',
    subject: 'mathematics',
    difficulty: 'medium',
    question: 'What is the gradient of the line passing through (1, 2) and (4, 11)?',
    options: ['2', '3', '4', '9'],
    correctAnswer: '3',
    hints: [
      'Gradient = (y₂ − y₁) ÷ (x₂ − x₁).',
      'The change in y is 11 − 2 = 9.',
      'The change in x is 4 − 1 = 3, so divide 9 by 3.',
    ],
    explanation: 'Gradient = (11 − 2) ÷ (4 − 1) = 9 ÷ 3 = 3.',
  },
  {
    id: 'mat-h1',
    subject: 'mathematics',
    difficulty: 'hard',
    question: 'If log₂(x) = 5, what is x?',
    options: ['10', '25', '32', '64'],
    correctAnswer: '32',
    hints: [
      'Rewrite in exponential form: x = 2^5.',
      '2 × 2 × 2 × 2 × 2.',
      'It is 16 doubled.',
    ],
    explanation: 'log₂(x) = 5 means x = 2⁵ = 32.',
  },
  {
    id: 'mat-h3',
    subject: 'mathematics',
    difficulty: 'hard',
    question: 'What is the sum of the interior angles of a hexagon?',
    options: ['540°', '620°', '720°', '900°'],
    correctAnswer: '720°',
    hints: [
      'Use the formula (n − 2) × 180°.',
      'A hexagon has 6 sides.',
      'So compute 4 × 180°.',
    ],
    explanation: 'Sum of interior angles = (n − 2) × 180° = (6 − 2) × 180° = 720°.',
  },
  {
    id: 'mat-h4',
    subject: 'mathematics',
    difficulty: 'hard',
    question: 'Given f(x) = 2x² − 3x, what is f(−2)?',
    options: ['2', '10', '14', '-14'],
    correctAnswer: '14',
    hints: [
      'Substitute x = −2 carefully, keeping the signs.',
      '2(−2)² = 2 × 4 = 8.',
      'Then subtract 3 × (−2), which adds 6.',
    ],
    explanation: 'f(−2) = 2(−2)² − 3(−2) = 8 + 6 = 14.',
  },
  {
    id: 'mat-h2',
    subject: 'mathematics',
    difficulty: 'hard',
    question: 'A bag has 4 red and 6 blue marbles. Two are drawn without replacement. P(both red) = ?',
    options: ['4/25', '2/15', '1/5', '16/25'],
    correctAnswer: '2/15',
    hints: [
      'Multiply P(first red) by P(second red).',
      'P(first) = 4/10; after removing one, P(second) = 3/9.',
      'Compute 4/10 × 3/9.',
    ],
    explanation: 'P(both red) = 4/10 × 3/9 = 12/90 = 2/15.',
  },

  /* ================= HISTORY ================= */
  {
    id: 'his-e1',
    subject: 'history',
    difficulty: 'easy',
    question: 'Who was the first Prime Minister of Malaya?',
    options: ['Tunku Abdul Rahman', 'Datuk Onn Jaafar', 'Tun Abdul Razak', 'Tun Mahathir'],
    correctAnswer: 'Tunku Abdul Rahman',
    hints: [
      'He is known as the Father of Independence.',
      'He led the Merdeka delegation to London.',
      'He proclaimed independence in 1957.',
    ],
    explanation:
      'Tunku Abdul Rahman became the first Prime Minister of Malaya in 1957 and is celebrated as the Father of Independence (Bapa Kemerdekaan).',
  },
  {
    id: 'his-e2',
    subject: 'history',
    difficulty: 'easy',
    question: 'In which year did Malaya gain independence?',
    options: ['1948', '1955', '1957', '1963'],
    correctAnswer: '1957',
    hints: [
      'It is a year in the 1950s.',
      'The date was 31 August.',
      'Tunku shouted "Merdeka!" seven times this year.',
    ],
    explanation: 'Malaya gained independence from Britain on 31 August 1957.',
  },
  {
    id: 'his-e3',
    subject: 'history',
    difficulty: 'easy',
    question: 'What does "Merdeka" mean?',
    options: ['Freedom', 'Unity', 'Prosperity', 'Victory'],
    correctAnswer: 'Freedom',
    hints: [
      'It is the shout Tunku made seven times in 1957.',
      'It comes from the Sanskrit word for independence.',
      'It celebrates independence from British rule.',
    ],
    explanation:
      '"Merdeka" means freedom or independence — it was chanted by Tunku Abdul Rahman during the independence proclamation on 31 August 1957.',
  },
  {
    id: 'his-e4',
    subject: 'history',
    difficulty: 'easy',
    question: 'Which Malayan state is famous for the historical city of Melaka (Malacca)?',
    options: ['Penang', 'Perak', 'Melaka', 'Kelantan'],
    correctAnswer: 'Melaka',
    hints: [
      'The state shares its name with the city.',
      'It was the centre of a famous sultanate founded around 1400.',
      'Parameswara was its founder.',
    ],
    explanation:
      'The state of Melaka takes its name from the historic city, once the heart of the Melaka Sultanate and a major spice-trading port.',
  },
  {
    id: 'his-m1',
    subject: 'history',
    difficulty: 'medium',
    question: 'The Pangkor Treaty of 1874 was signed between the British and which state?',
    options: ['Johor', 'Perak', 'Selangor', 'Kedah'],
    correctAnswer: 'Perak',
    hints: [
      'The treaty involved the succession dispute of a Sultan.',
      'The state is on the west coast, rich in tin.',
      'Its capital is Ipoh.',
    ],
    explanation:
      'The Pangkor Treaty of 1874 was signed in Perak, beginning British residential rule in the state.',
  },
  {
    id: 'his-m2',
    subject: 'history',
    difficulty: 'medium',
    question: 'Which agreement led to the formation of Malaysia in 1963?',
    options: ['Cobbold Agreement', 'Pangkor Treaty', 'Anglo-Dutch Treaty', 'Burney Treaty'],
    correctAnswer: 'Cobbold Agreement',
    hints: [
      'It assessed the views of people in Sabah and Sarawak.',
      'It was named after a British Lord.',
      'It preceded the Malaysia Declaration on 16 September 1963.',
    ],
    explanation:
      'The Cobbold Commission (1962) confirmed support for Sabah and Sarawak joining Malaysia, formed on 16 September 1963.',
  },
  {
    id: 'his-m3',
    subject: 'history',
    difficulty: 'medium',
    question: 'Who founded the Melaka Sultanate around 1400?',
    options: ['Hang Tuah', 'Parameswara', 'Sultan Mansur Shah', 'Tun Perak'],
    correctAnswer: 'Parameswara',
    hints: [
      'He was a prince from Palembang (Sumatra).',
      'He converted to Islam and took the name Iskandar Shah.',
      'A mouse deer kicking his hunting dog showed him the spot.',
    ],
    explanation:
      'Parameswara, a Sumatran prince, founded Melaka around 1400 and later converted to Islam, becoming Iskandar Shah.',
  },
  {
    id: 'his-m4',
    subject: 'history',
    difficulty: 'medium',
    question: 'The Malayan Union was introduced by the British in which year?',
    options: ['1945', '1946', '1948', '1957'],
    correctAnswer: '1946',
    hints: [
      'It came right after the end of World War II.',
      'Its announcement sparked mass opposition led by Datuk Onn Jaafar.',
      'It was replaced by the Federation of Malaya in 1948.',
    ],
    explanation:
      'The Malayan Union was introduced on 1 April 1946; widespread Malay opposition led by Datuk Onn Jaafar caused its replacement by the Federation of Malaya in 1948.',
  },
  {
    id: 'his-h1',
    subject: 'history',
    difficulty: 'hard',
    question: 'Which paramilitary organisation fought the British during the Malayan Emergency (1948-1960)?',
    options: ['Force 136', 'Malayan Peoples\' Anti-Japanese Army', 'Malayan Communist Party army', 'Home Guard'],
    correctAnswer: 'Malayan Communist Party army',
    hints: [
      'It was led by Chin Peng.',
      'Its members lived in jungle camps.',
      'It was the military arm of the MCP.',
    ],
    explanation:
      'The Malayan National Liberation Army, the military arm of the Malayan Communist Party led by Chin Peng, fought British and Commonwealth forces during the Emergency.',
  },
  {
    id: 'his-h3',
    subject: 'history',
    difficulty: 'hard',
    question: 'Which agreement in 1895 formed the Federated Malay States?',
    options: ['Pangkor Treaty', 'Federated Malay States Agreement', 'Burney Treaty', 'Anglo-Dutch Treaty'],
    correctAnswer: 'Federated Malay States Agreement',
    hints: [
      'It united four states under one British administration.',
      'The four states were Perak, Selangor, Negeri Sembilan and Pahang.',
      'Kuala Lumpur became its administrative centre.',
    ],
    explanation:
      'The 1895 agreement federated Perak, Selangor, Negeri Sembilan and Pahang into the Federated Malay States, administered by a British Resident-General in Kuala Lumpur.',
  },
  {
    id: 'his-h4',
    subject: 'history',
    difficulty: 'hard',
    question: 'Who was the first Yang di-Pertuan Agong (King) of independent Malaya?',
    options: [
      'Sultan Abdul Samad',
      'Tuanku Abdul Rahman of Negeri Sembilan',
      'Sultan Abu Bakar of Johor',
      'Sultan Yusuf of Perak',
    ],
    correctAnswer: 'Tuanku Abdul Rahman of Negeri Sembilan',
    hints: [
      'He was elected by the Conference of Rulers in 1957.',
      'He was the Yamtuan Besar of Negeri Sembilan.',
      'Kuala Lumpur\u2019s main stadium and a stadium station are named after him.',
    ],
    explanation:
      'Tuanku Abdul Rahman ibni Almarhum Tuanku Muhammad, the Yamtuan Besar of Negeri Sembilan, was elected the first Yang di-Pertuan Agong in 1957.',
  },
  {
    id: 'his-h2',
    subject: 'history',
    difficulty: 'hard',
    question: 'What was the main objective of the Burney Treaty of 1826?',
    options: [
      'To divide Borneo',
      'To settle Siamese-Malay relations with Britain',
      'To end the Java War',
      'To form the Federated Malay States',
    ],
    correctAnswer: 'To settle Siamese-Malay relations with Britain',
    hints: [
      'It involved Siam (Thailand) and Britain.',
      'It concerned northern Malay states like Kedah.',
      'Siam gave up claims to some states in exchange for trade.',
    ],
    explanation:
      'The Burney Treaty of 1826 between Britain and Siam settled relations over the northern Malay states: Siam renounced claims to Kedah while Britain gained trade access.',
  },
]
