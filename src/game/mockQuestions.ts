/* ============================================================
   The mock question bank for this phase.
   5 subjects × 3 difficulties × 2 questions = 30 questions.

   Shape matches the Question interface exactly, so a future
   Gemini API provider can return identical objects.
   ============================================================ */
import type { Question } from './types'

export const mockQuestions: Question[] = [
  /* ================= BIOLOGY ================= */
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
