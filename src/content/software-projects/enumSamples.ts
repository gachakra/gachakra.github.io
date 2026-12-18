// 既存の Preview 用の短い抜粋。Dialog の詳しい掲載コードとは区別する。
export const byteUnitPreviewMarkup = "<span class=\"syntax-keyword\">enum</span> <span class=\"syntax-type\">ByteUnit</span>: <span class=\"syntax-keyword\">int</span> {\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">BYTE</span>     = <span class=\"syntax-number\">1</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">KIBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">10</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">MEBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">20</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">GIBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">30</span>;\n}\n\n<span class=\"syntax-comment\">// Same case, different behavior</span>\n<span class=\"syntax-comment\">// '1,048,576' / '0x100000'</span>"

// v4.0.0 README の二つのコードブロックを結合した抜粋。Enum 定義は Dialog のみに掲載する。
const combatComboEnumDefinitionsMarkup = `<span class="syntax-keyword">enum</span> <span class="syntax-type">Attack</span> {
    <span class="syntax-keyword">case</span> <span class="syntax-type">Punch</span>;
    <span class="syntax-keyword">case</span> <span class="syntax-type">Kick</span>;
    <span class="syntax-keyword">case</span> <span class="syntax-type">Slash</span>;
}

<span class="syntax-keyword">enum</span> <span class="syntax-type">Skill</span> {
    <span class="syntax-keyword">case</span> <span class="syntax-type">Dash</span>;
    <span class="syntax-keyword">case</span> <span class="syntax-type">Jump</span>;
    <span class="syntax-keyword">case</span> <span class="syntax-type">Guard</span>;
}`

export const combatComboPreviewMarkup = `<span class="syntax-keyword">final</span> <span class="syntax-keyword">readonly</span> <span class="syntax-keyword">class</span> <span class="syntax-type">CombatCombo</span> <span class="syntax-keyword">extends</span> <span class="syntax-type">EnumComposite</span> {
    <span class="syntax-keyword">use</span> <span class="syntax-type">InheritedCompositeFactories</span>;

    <span class="syntax-comment">// ...</span>

    <span class="syntax-keyword">private</span> <span class="syntax-keyword">function</span> <span class="syntax-function">sequenceBonus</span>(): <span class="syntax-keyword">int</span> {
        <span class="syntax-keyword">return</span> <span class="syntax-keyword">match</span> (<span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">unwrap</span>()) {
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>]                             =&gt;   <span class="syntax-number">350</span>,
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>]                             =&gt;   <span class="syntax-number">720</span>,
            [<span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>]               =&gt; <span class="syntax-number">1_850</span>,
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>]              =&gt; <span class="syntax-number">4_200</span>,
            [<span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>] =&gt; <span class="syntax-number">8_650</span>,
            <span class="syntax-keyword">default</span>                                                   =&gt;     <span class="syntax-number">0</span>,
        };
    }

    <span class="syntax-keyword">private</span> <span class="syntax-keyword">function</span> <span class="syntax-function">combinationBonus</span>(): <span class="syntax-keyword">int</span> {
        <span class="syntax-keyword">return</span> <span class="syntax-keyword">match</span> (<span class="syntax-keyword">true</span>) {
            <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">equalsIgnoringOrder</span>(<span class="syntax-type">EnumComposite</span>::<span class="syntax-function">of</span>(
                <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>,
            )) =&gt; <span class="syntax-number">2_750</span>,

            <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">equalsIgnoringOrder</span>(<span class="syntax-type">EnumComposite</span>::<span class="syntax-function">of</span>(
                <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>, <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>, <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>,
            )) =&gt; <span class="syntax-number">950</span>,

            <span class="syntax-keyword">default</span> =&gt; <span class="syntax-number">0</span>,
        };
    }

    <span class="syntax-keyword">public</span> <span class="syntax-keyword">function</span> <span class="syntax-function">bonus</span>(): <span class="syntax-keyword">int</span> {
        <span class="syntax-keyword">return</span> <span class="syntax-keyword">match</span> (<span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">orderPolicy</span>()) {
            <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Sensitive</span>   =&gt; <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">sequenceBonus</span>(),
            <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Insensitive</span> =&gt; <span class="syntax-variable">$this</span>-&gt;<span class="syntax-function">combinationBonus</span>(),
        };
    }

    <span class="syntax-comment">// ...</span>
}

<span class="syntax-variable">$actions</span> = [
    <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>,
    <span class="syntax-type">Skill</span>::<span class="syntax-type">Dash</span>,
    <span class="syntax-type">Attack</span>::<span class="syntax-type">Kick</span>,
    <span class="syntax-type">Attack</span>::<span class="syntax-type">Punch</span>,
];

<span class="syntax-variable">$dashFinisher</span> = <span class="syntax-type">CombatCombo</span>::<span class="syntax-function">of</span>(...<span class="syntax-variable">$actions</span>);

<span class="syntax-comment">// Freestyle: perform the chosen actions in any order, including every repeated action.</span>
<span class="syntax-variable">$freestyleCombo</span> = <span class="syntax-type">CombatCombo</span>::<span class="syntax-function">as</span>(
    <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Insensitive</span>,
    <span class="syntax-type">CompositeDuplicates</span>::<span class="syntax-type">Preserve</span>,
)-&gt;<span class="syntax-function">of</span>(...<span class="syntax-variable">$actions</span>);

<span class="syntax-comment">// Variety: reward distinct action types rather than repetitions; each is required once.</span>
<span class="syntax-variable">$varietyCombo</span> = <span class="syntax-type">CombatCombo</span>::<span class="syntax-function">as</span>(
    <span class="syntax-type">CompositeOrder</span>::<span class="syntax-type">Insensitive</span>,
    <span class="syntax-type">CompositeDuplicates</span>::<span class="syntax-type">Remove</span>,
)-&gt;<span class="syntax-function">of</span>(...<span class="syntax-variable">$actions</span>);


<span class="syntax-variable">$dashFinisher</span>-&gt;<span class="syntax-function">bonus</span>();    <span class="syntax-comment">// 8_650</span>
<span class="syntax-variable">$freestyleCombo</span>-&gt;<span class="syntax-function">bonus</span>();  <span class="syntax-comment">// 2_750</span>
<span class="syntax-variable">$varietyCombo</span>-&gt;<span class="syntax-function">bonus</span>();    <span class="syntax-comment">//   950</span>`

export const combatComboMarkup = combatComboEnumDefinitionsMarkup + '\n\n' + combatComboPreviewMarkup

export const enumAbstractionsMarkup = "<span class=\"enum-abstractions\"><span><span class=\"enum-shape enum-shape--case\"><i></i></span><span>Case</span></span><span><span class=\"enum-shape\"><i></i><i></i><i></i></span><span>Collection</span></span><span><span class=\"enum-shape\"><i></i><i class=\"enum-other\"></i><i></i></span><span>Composite</span></span></span>"
