/**
 * ByteUnit のコード例を行ごとにまとめ、行内ではタイプ入力の単位に分けたもの。
 * 最初の空行と byte-selected が文単位で表示する範囲を区切り、byte-result が強調する結果を示す。
 * EnumEx v4.0.0 の README「Playing with bits」から抜粋し、Wrapper の定義は Dialog に残す。
 * 狭い Preview でシフト量やメソッド名が分断されないように行を区切る。
 */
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

/**
 * 同じ技の一覧から、表示先に合わせた Enum 宣言を組み立てる。
 * Preview では列挙順を data-combat-case に記録し、Attack と Skill を対にして演出できるようにする。
 */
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

/**
 * CombatCombo の冒頭で二つの Enum を並行して見せるための宣言部分。
 */
export const combatEnumPreviewMarkup = combatEnumDefinitions('preview')

/**
 * CombatCombo のクラス定義から最初のコンボの生成までを、演出で参照する名前ごとに分けた抜粋。
 * 宣言順は Dialog の掲載順を兼ね、メソッド内の空行は Preview で分岐の区切りにも使う。
 */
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

/**
 * 技の順序を問わない二つのコンボ。入力をそろえて、重複を残す場合と取り除く場合を比較する。
 */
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

/**
 * 三通りのコンボの得点を生成順に並べた掲載例。Preview はコメント中の数値を個別に強調する。
 */
export const combatComboResults = `<span class="syntax-variable">$dashFinisher</span>-&gt;<span class="syntax-function">bonus</span>();    <span class="syntax-comment">// 8_650</span>
<span class="syntax-variable">$freestyleCombo</span>-&gt;<span class="syntax-function">bonus</span>();  <span class="syntax-comment">// 2_750</span>
<span class="syntax-variable">$varietyCombo</span>-&gt;<span class="syntax-function">bonus</span>();    <span class="syntax-comment">//   950</span>`

/**
 * Dialog で一続きに読んでコピーできるよう、Enum 宣言とクラス、使用例、結果をまとめた抜粋。
 */
export const combatComboMarkup = [
  combatEnumDefinitions('dialog'),
  ...Object.values(combatComboSections),
  ...combatComboPolicies,
  '\n' + combatComboResults,
].join('\n\n')

/**
 * Case・Collection・Composite の扱う要素を図形で示す。
 * Composite では異なる Enum 型の要素を含められることを中央の図形で表す。
 */
export const enumAbstractionsMarkup = "<span class=\"enum-abstractions\"><span><span class=\"enum-shape enum-shape--case\"><i></i></span><span>Case</span></span><span><span class=\"enum-shape\"><i></i><i></i><i></i></span><span>Collection</span></span><span><span class=\"enum-shape\"><i></i><i class=\"enum-other\"></i><i></i></span><span>Composite</span></span></span>"
