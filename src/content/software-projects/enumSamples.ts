// v4.0.0 README の Playing with bits から抜粋。Wrapper 定義は Dialog に残し、
// 狭い Preview ではシフト量やメソッド名の途中で折り返さないように分ける。
export const byteUnitPreviewLines = [
  [
    `<span class="syntax-keyword">enum</span> <span class="syntax-type">ByteUnit</span>:`,
    ` <span class="syntax-keyword">int</span> {`,
  ],
  [
    `    <span class="syntax-keyword">case</span> <span class="syntax-type">BYTE</span>`,
    `     = <span class="syntax-number">1</span>;`,
  ],
  [
    `    <span class="syntax-keyword">case</span> <span class="syntax-type">KIBIBYTE</span>`,
    ` = <span class="syntax-number">1</span> &lt;&lt; <span class="syntax-number">10</span>;`,
  ],
  [
    `    <span class="syntax-keyword">case</span> <span class="syntax-type">MEBIBYTE</span>`,
    ` = <span class="syntax-number">1</span> &lt;&lt; <span class="syntax-number">20</span>;`,
  ],
  [
    `    <span class="syntax-keyword">case</span> <span class="syntax-type">GIBIBYTE</span>`,
    ` = <span class="syntax-number">1</span> &lt;&lt; <span class="syntax-number">30</span>;`,
  ],
  ['}'],
  [],
  [
    `<span class="syntax-variable">$units</span> = `,
    `<span class="syntax-type">EnumCollection</span>`,
    `::<span class="syntax-function">of</span>(`,
    `<span class="syntax-type">ByteUnit</span>`,
    `::<span class="syntax-keyword">class</span>);`,
  ],
  [],
  [
    `<span class="syntax-variable">$decimal</span> = <span class="syntax-variable">$units</span>`,
    `-&gt;<span class="syntax-function">wrapCasesAs</span>(`,
    `<span class="syntax-type">ByteUnitDecimal</span>`,
    `::<span class="syntax-function">from</span>(...));`,
  ],
  [
    `<span class="syntax-variable">$hex</span>     = <span class="syntax-variable">$units</span>`,
    `-&gt;<span class="syntax-function">wrapCasesAs</span>(`,
    `<span class="syntax-type">ByteUnitHex</span>`,
    `::<span class="syntax-function">from</span>(...));`,
  ],
  [],
  [
    `<span class="syntax-variable">$name</span> =`,
    ` <span class="syntax-type">ByteUnit</span>`,
    `::<span class="syntax-type byte-selected">MEBIBYTE</span>`,
    `-&gt;name;`,
  ],
  [
    `<span class="syntax-comment">// Same case, </span>`,
    `<span class="syntax-comment">different behavior</span>`,
  ],
  [
    `<span class="syntax-variable">$decimal</span>`,
    `-&gt;<span class="syntax-function">fromName</span>(<span class="syntax-variable">$name</span>)`,
    `-&gt;<span class="syntax-function">format</span>();`,
    ` <span class="syntax-comment">// '<span class="byte-result">1,048,576</span>'</span>`,
  ],
  [
    `<span class="syntax-variable">$hex</span>`,
    `-&gt;<span class="syntax-function">fromName</span>(<span class="syntax-variable">$name</span>)`,
    `-&gt;<span class="syntax-function">format</span>();`,
    `     <span class="syntax-comment">// '<span class="byte-result">0x100000</span>'</span>`,
  ],
] as const

// v4.0.0 README の二つのコードブロックを結合した抜粋。
// Preview は同じ位置の case を対にして表示し、Dialog では一行ずつ読める形を保つ。
const combatEnums = [
  { name: 'Attack', cases: ['Punch', 'Kick', 'Slash'] },
  { name: 'Skill', cases: ['Dash', 'Jump', 'Guard'] },
] as const

function combatEnumDefinitions(view: 'preview' | 'dialog') {
  return combatEnums.map(({ name, cases }) => {
    const declarations = cases.map((value, index) => {
      const code = `<span class="syntax-keyword">case</span> <span class="syntax-type">${value}</span>;`
      return view === 'preview' ? `<span data-combat-case="${index}">${code}</span>` : code
    })
    const body = declarations.join(view === 'preview' ? ' ' : '\n    ')
    return `<span class="syntax-keyword">enum</span> <span class="syntax-type">${name}</span> {
    ${body}
}`
  }).join(view === 'preview' ? '\n' : '\n\n')
}

export const combatEnumPreviewMarkup = combatEnumDefinitions('preview')
export const combatComboSections = {
  intro: `<span class="syntax-keyword">final</span> <span class="syntax-keyword">readonly</span> <span class="syntax-keyword">class</span> <span class="syntax-type">CombatCombo</span> <span class="syntax-keyword">extends</span> <span class="syntax-type">EnumComposite</span> {
    <span class="syntax-keyword">use</span> <span class="syntax-type">InheritedCompositeFactories</span>;

    <span class="syntax-comment">// ...</span>`,

  sequenceBonus: `    <span class="syntax-keyword">private</span> <span class="syntax-keyword">function</span> <span class="syntax-function">sequenceBonus</span>(): <span class="syntax-keyword">int</span> {
        <span class="syntax-keyword">return</span> <span class="syntax-keyword">match</span> (<span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">unwrap</span>()) {
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>]                             =&gt;   <span class="syntax-number">350</span>,
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>]                             =&gt;   <span class="syntax-number">720</span>,
            [<span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>]               =&gt; <span class="syntax-number">1_850</span>,
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>]              =&gt; <span class="syntax-number">4_200</span>,
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>] =&gt; <span class="syntax-number">8_650</span>,
            <span class="syntax-keyword">default</span>                                                   =&gt;     <span class="syntax-number">0</span>,
        };
    }`,

  combinationBonus: `    <span class="syntax-keyword">private</span> <span class="syntax-keyword">function</span> <span class="syntax-function">combinationBonus</span>(): <span class="syntax-keyword">int</span> {
        <span class="syntax-keyword">return</span> <span class="syntax-keyword">match</span> (<span class="syntax-keyword">true</span>) {
            <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">equalsIgnoringOrder</span>(<span class="syntax-type">EnumComposite</span>::<span class="syntax-function">of</span>(
                <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>,
            )) =&gt; <span class="syntax-number">2_750</span>,

            <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">equalsIgnoringOrder</span>(<span class="syntax-type">EnumComposite</span>::<span class="syntax-function">of</span>(
                <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>,
            )) =&gt; <span class="syntax-number">950</span>,

            <span class="syntax-keyword">default</span> =&gt; <span class="syntax-number">0</span>,
        };
    }`,

  bonus: `    <span class="syntax-keyword">public</span> <span class="syntax-keyword">function</span> <span class="syntax-function">bonus</span>(): <span class="syntax-keyword">int</span> {
        <span class="syntax-keyword">return</span> <span class="syntax-keyword">match</span> (<span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">orderPolicy</span>()) {
            <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Sensitive</span>   =&gt; <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">sequenceBonus</span>(),
            <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Insensitive</span> =&gt; <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">combinationBonus</span>(),
        };
    }`,

  classEnd: `    <span class="syntax-comment">// ...</span>
}`,

  actions: `<span class="syntax-variable">$actions</span> = [
    <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>,
    <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>,
    <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>,
    <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>,
];`,

  dashFinisher: `<span class="syntax-variable">$dashFinisher</span> = <span class="syntax-type">CombatCombo</span>::<span class="syntax-function">of</span>(...<span class="syntax-variable">$actions</span>);`,
}

export const combatComboPolicies = [
  `<span class="syntax-comment">// Freestyle: perform the chosen actions in any order, including every repeated action.</span>
<span class="syntax-variable">$freestyleCombo</span> = <span class="syntax-type">CombatCombo</span>::<span class="syntax-function">as</span>(
    <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Insensitive</span>,
    <span class="syntax-type">CompositeDuplicates</span>::<span class="syntax-type">Preserve</span>,
)-&gt;<span class="syntax-function">of</span>(...<span class="syntax-variable">$actions</span>);`,

  `<span class="syntax-comment">// Variety: reward distinct action types rather than repetitions; each is required once.</span>
<span class="syntax-variable">$varietyCombo</span> = <span class="syntax-type">CombatCombo</span>::<span class="syntax-function">as</span>(
    <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Insensitive</span>,
    <span class="syntax-type">CompositeDuplicates</span>::<span class="syntax-type">Remove</span>,
)-&gt;<span class="syntax-function">of</span>(...<span class="syntax-variable">$actions</span>);`,
]

export const combatComboResults = `<span class="syntax-variable">$dashFinisher</span>-&gt;<span class="syntax-function">bonus</span>();    <span class="syntax-comment">// 8_650</span>
<span class="syntax-variable">$freestyleCombo</span>-&gt;<span class="syntax-function">bonus</span>();  <span class="syntax-comment">// 2_750</span>
<span class="syntax-variable">$varietyCombo</span>-&gt;<span class="syntax-function">bonus</span>();    <span class="syntax-comment">//   950</span>`

export const combatComboMarkup = [
  combatEnumDefinitions('dialog'),
  ...Object.values(combatComboSections),
  ...combatComboPolicies,
  '\n' + combatComboResults,
].join('\n\n')

export const enumAbstractionsMarkup = "<span class=\"enum-abstractions\"><span><span class=\"enum-shape enum-shape--case\"><i></i></span><span>Case</span></span><span><span class=\"enum-shape\"><i></i><i></i><i></i></span><span>Collection</span></span><span><span class=\"enum-shape\"><i></i><i class=\"enum-other\"></i><i></i></span><span>Composite</span></span></span>"
