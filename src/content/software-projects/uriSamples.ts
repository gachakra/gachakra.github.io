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

// 実行可能な Examples (cac51ef2) の抜粋。Import / Bootstrap は省略する。
export const uriRouteComparisonMarkup = "<span class=\"syntax-variable\">$current</span> = <span class=\"syntax-type\">HttpUri</span>::<span class=\"syntax-function\">parse</span>(<span class=\"syntax-string\">'https://example.com/orders/?page=2'</span>);\n<span class=\"syntax-variable\">$link</span>    = <span class=\"syntax-type\">HttpUri</span>::<span class=\"syntax-function\">parse</span>(<span class=\"syntax-string\">'https://example.com/orders'</span>);\n<span class=\"syntax-variable\">$ignore</span>  = <span class=\"syntax-type\">TrailingSlashComparison</span>::Ignore;\n\n<span class=\"syntax-function\">assert</span>(!<span class=\"syntax-variable\">$current</span>-&gt;<span class=\"syntax-function\">equals</span>(<span class=\"syntax-variable\">$link</span>));\n<span class=\"syntax-function\">assert</span>(!<span class=\"syntax-variable\">$current</span>-&gt;<span class=\"syntax-function\">equalsWith</span>(<span class=\"syntax-variable\">$link</span>, <span class=\"syntax-variable\">$ignore</span>));\n<span class=\"syntax-function\">assert</span>(<span class=\"syntax-variable\">$current</span>-&gt;<span class=\"syntax-function\">equalsOnlyWith</span>(<span class=\"syntax-variable\">$link</span>, <span class=\"syntax-variable\">$ignore</span>, <span class=\"syntax-type\">HttpUriComponent</span>::ORIGIN, <span class=\"syntax-type\">HttpUriComponent</span>::Path));\n<span class=\"syntax-function\">assert</span>(<span class=\"syntax-variable\">$current</span>-&gt;<span class=\"syntax-function\">equalsExceptWith</span>(<span class=\"syntax-variable\">$link</span>, <span class=\"syntax-variable\">$ignore</span>, <span class=\"syntax-type\">HttpUriComponent</span>::Query));"

export const uriOverlayMarkup = "<span class=\"syntax-variable\">$base</span>  = <span class=\"syntax-type\">HttpUri</span>::<span class=\"syntax-function\">parse</span>(<span class=\"syntax-string\">'https://example.com/catalog?sort=name#results'</span>);\n<span class=\"syntax-variable\">$patch</span> = <span class=\"syntax-type\">HttpUri</span>::<span class=\"syntax-function\">parse</span>(<span class=\"syntax-string\">'?sort=price'</span>);\n\n<span class=\"syntax-function\">assert</span>(<span class=\"syntax-variable\">$base</span>-&gt;<span class=\"syntax-function\">overlay</span>(<span class=\"syntax-variable\">$patch</span>)-&gt;<span class=\"syntax-function\">value</span>() === <span class=\"syntax-string\">'https://example.com/catalog?sort=price#results'</span>);\n<span class=\"syntax-function\">assert</span>(<span class=\"syntax-variable\">$base</span>-&gt;<span class=\"syntax-function\">overlay</span>(<span class=\"syntax-type\">HttpUri</span>::<span class=\"syntax-function\">parse</span>(<span class=\"syntax-string\">'?'</span>))-&gt;<span class=\"syntax-function\">value</span>() === <span class=\"syntax-string\">'https://example.com/catalog?#results'</span>);"
