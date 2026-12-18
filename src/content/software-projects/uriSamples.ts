// 現行の URI 図を README の Composition と対応させる。Preview と Dialog で共有する。
export const uriCompositionMarkup = `
<span class="uri-composition">
  <span class="uri-composition-group">
    <span class="uri-composition-heading">One URI</span>
    <span class="uri-example"><span class="uri-scheme">https://</span><span class="uri-userinfo">reader@</span><span class="uri-host">example.com</span><span class="uri-port">:8443</span><span class="uri-path">/products/</span><span class="uri-query">?page=2</span><span class="uri-fragment">#details</span></span>
    <span class="uri-legend"><span class="uri-scheme">Scheme</span><span class="uri-userinfo">UserInfo</span><span class="uri-host">Host</span><span class="uri-port">Port</span><span class="uri-path">Path</span><span class="uri-query">Query</span><span class="uri-fragment">Fragment</span></span>
  </span>
  <span class="uri-composition-arrow" aria-hidden="true">↓</span>
  <span class="uri-composition-group">
    <span class="uri-composition-heading">Multiple compositions</span>
    <span class="uri-composition-results">
      <span class="uri-composition-result"><span>Origin</span><span class="uri-composition-value"><span class="uri-scheme">https://</span><span class="uri-host">example.com</span><span class="uri-port">:8443</span></span></span>
      <span class="uri-composition-result"><span>Authority</span><span class="uri-composition-value">//<span class="uri-userinfo">reader@</span><span class="uri-host">example.com</span><span class="uri-port">:8443</span></span></span>
      <span class="uri-composition-result"><span>Path_Query</span><span class="uri-composition-value"><span class="uri-path">/products/</span><span class="uri-query">?page=2</span></span></span>
    </span>
  </span>
</span>
`

// v1.2.0 README の掲載コード。Preview は Import を省略し、Dialog では Alias を含めた Import を表示する。
const uriLegacyImportsMarkup = "<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">HttpUri</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">HttpUriComponent</span> <span class=\"syntax-keyword\">as</span> <span class=\"syntax-type\">Component</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">HttpUriComposition</span> <span class=\"syntax-keyword\">as</span> <span class=\"syntax-type\">Composition</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">RepeatedPathSlashes</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">SchemeAndHostCase</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">UriSlash</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">WhenRelativePathWithHost</span>;"

export const uriLegacyMarkup = `<span class="syntax-variable">$origin</span>   = <span class="syntax-string">'HTTPS://LIBRARY.EXAMPLE.COM:8443'</span>; <span class="syntax-comment">// From the CAPS LOCK era</span>
<span class="syntax-variable">$imported</span> = <span class="syntax-type">HttpUri</span>::<span class="syntax-function">parse</span>(<span class="syntax-string">'../Catalog//Books/?lang=ja#results'</span>); <span class="syntax-comment">// Old-school PATH</span>

<span class="syntax-variable">$fields</span> = [<span class="syntax-type">Component</span>::<span class="syntax-type">Path</span>, <span class="syntax-type">Component</span>::<span class="syntax-type">Query</span>, <span class="syntax-type">Component</span>::<span class="syntax-type">Fragment</span>];

<span class="syntax-variable">$preserved</span> = <span class="syntax-type">HttpUri</span>::<span class="syntax-function">parse</span>(<span class="syntax-variable">$origin</span>)
    -&gt;<span class="syntax-function">replaceFrom</span>(<span class="syntax-variable">$imported</span>, ...<span class="syntax-variable">$fields</span>);

<span class="syntax-variable">$published</span> = <span class="syntax-type">HttpUri</span>::<span class="syntax-function">parse</span>(
    <span class="syntax-variable">$origin</span>,
    <span class="syntax-type">WhenRelativePathWithHost</span>::<span class="syntax-type">ToAbsoluteRemovingDots</span>,
    <span class="syntax-type">SchemeAndHostCase</span>::<span class="syntax-type">LowerCase</span>,
    <span class="syntax-type">RepeatedPathSlashes</span>::<span class="syntax-type">Collapse</span>,
)-&gt;<span class="syntax-function">replaceFrom</span>(<span class="syntax-variable">$imported</span>, ...<span class="syntax-variable">$fields</span>);

<span class="syntax-variable">$preserved</span>-&gt;<span class="syntax-function">value</span>();
<span class="syntax-comment">// 'HTTPS://LIBRARY.EXAMPLE.COM:8443/../Catalog//Books/?lang=ja#results'</span>

<span class="syntax-variable">$published</span>-&gt;<span class="syntax-function">value</span>();
<span class="syntax-comment">// 'https://library.example.com:8443/Catalog/Books/?lang=ja#results'</span>

<span class="syntax-variable">$published</span>-&gt;<span class="syntax-function">as</span>(<span class="syntax-type">Composition</span>::<span class="syntax-type">Path_Query_Fragment</span>)-&gt;<span class="syntax-function">value</span>();
<span class="syntax-comment">// '/Catalog/Books/?lang=ja#results'</span>

<span class="syntax-variable">$published</span>-&gt;<span class="syntax-function">as</span>(<span class="syntax-type">Composition</span>::<span class="syntax-type">Origin_Path_Query</span>)-&gt;<span class="syntax-function">value</span>(without: <span class="syntax-type">UriSlash</span>::<span class="syntax-type">Trailing</span>);
<span class="syntax-comment">// 'https://library.example.com:8443/Catalog/Books?lang=ja'</span>

<span class="syntax-variable">$preserved</span>-&gt;<span class="syntax-function">equalsOnly</span>(
    <span class="syntax-variable">$published</span>,
    <span class="syntax-type">Component</span>::<span class="syntax-type">Query</span>,
    <span class="syntax-type">Component</span>::<span class="syntax-type">Fragment</span>,
); <span class="syntax-comment">// true</span>`

export const uriLegacyDialogMarkup = uriLegacyImportsMarkup + '\n\n' + uriLegacyMarkup

const uriPathQueryImportsMarkup = "<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">HttpUri</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">HttpUriComponent</span> <span class=\"syntax-keyword\">as</span> <span class=\"syntax-type\">Component</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">HttpUriComposition</span> <span class=\"syntax-keyword\">as</span> <span class=\"syntax-type\">Composition</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">QueryKeyMatching</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpUriEx</span>\\<span class=\"syntax-type\">UriQuery</span>;"

export const uriPathQueryMarkup = `<span class="syntax-variable">$catalog</span> = <span class="syntax-type">HttpUri</span>::<span class="syntax-function">parse</span>(
    <span class="syntax-string">'https://library.example.com/catalog/books/?tag=php&amp;%74ag=uri&amp;includeArchived&amp;%70age=3#results'</span>,
);
<span class="syntax-variable">$query</span> = <span class="syntax-variable">$catalog</span>-&gt;<span class="syntax-function">uriQuery</span>() ?? <span class="syntax-type">UriQuery</span>::<span class="syntax-function">parse</span>(<span class="syntax-string">''</span>);

<span class="syntax-variable">$query</span>-&gt;<span class="syntax-function">decodedValues</span>(<span class="syntax-string">'tag'</span>); <span class="syntax-comment">// ['php', 'uri']</span>

<span class="syntax-variable">$filters</span> = <span class="syntax-variable">$query</span>-&gt;<span class="syntax-function">only</span>(
    [<span class="syntax-string">'tag'</span>, <span class="syntax-string">'includeArchived'</span>],
    <span class="syntax-type">QueryKeyMatching</span>::<span class="syntax-type">Decoded</span>,
);

<span class="syntax-variable">$path</span> = <span class="syntax-variable">$catalog</span>-&gt;<span class="syntax-function">uriPath</span>()
    -&gt;<span class="syntax-function">prepend</span>(<span class="syntax-string">'v2'</span>)
    -&gt;<span class="syntax-function">append</span>(<span class="syntax-string">'exports'</span>)
    -&gt;<span class="syntax-function">appendSegment</span>(<span class="syntax-string">'2026/12'</span>);

<span class="syntax-variable">$exportQuery</span> = <span class="syntax-variable">$filters</span>
    -&gt;<span class="syntax-function">append</span>(<span class="syntax-string">'format'</span>, <span class="syntax-string">'csv'</span>)
    -&gt;<span class="syntax-function">appendData</span>(<span class="syntax-string">'filename'</span>, <span class="syntax-string">'books &amp; journals.csv'</span>);

<span class="syntax-variable">$export</span> = <span class="syntax-variable">$catalog</span>
    -&gt;<span class="syntax-function">replaceFrom</span>(
        <span class="syntax-type">HttpUri</span>::<span class="syntax-function">parse</span>(<span class="syntax-string">'https://api.example.com'</span>),
        <span class="syntax-type">Component</span>::<span class="syntax-type">ORIGIN</span>,
    )
    -&gt;<span class="syntax-function">withPath</span>(<span class="syntax-variable">$path</span>-&gt;<span class="syntax-function">value</span>())
    -&gt;<span class="syntax-function">withQuery</span>(<span class="syntax-variable">$exportQuery</span>-&gt;<span class="syntax-function">value</span>())
    -&gt;<span class="syntax-function">as</span>(<span class="syntax-type">Composition</span>::<span class="syntax-type">Origin_Path_Query</span>);

<span class="syntax-variable">$export</span>-&gt;<span class="syntax-function">value</span>();
<span class="syntax-comment">// 'https://api.example.com/v2/catalog/books/exports/2026%2F12?tag=php&amp;%74ag=uri&amp;includeArchived&amp;format=csv&amp;filename=books%20%26%20journals.csv'</span>

<span class="syntax-variable">$export</span>-&gt;<span class="syntax-function">as</span>(<span class="syntax-type">Composition</span>::<span class="syntax-type">Path_Query</span>)-&gt;<span class="syntax-function">value</span>();
<span class="syntax-comment">// '/v2/catalog/books/exports/2026%2F12?tag=php&amp;%74ag=uri&amp;includeArchived&amp;format=csv&amp;filename=books%20%26%20journals.csv'</span>

<span class="syntax-variable">$catalog</span>-&gt;<span class="syntax-function">as</span>(<span class="syntax-type">Composition</span>::<span class="syntax-type">Path_Query_Fragment</span>)-&gt;<span class="syntax-function">value</span>();
<span class="syntax-comment">// '/catalog/books/?tag=php&amp;%74ag=uri&amp;includeArchived&amp;%70age=3#results'</span>`

export const uriPathQueryDialogMarkup = uriPathQueryImportsMarkup + '\n\n' + uriPathQueryMarkup
