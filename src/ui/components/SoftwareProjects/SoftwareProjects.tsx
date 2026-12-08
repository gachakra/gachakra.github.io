export function SoftwareProjects() {
  return (
      <section className="software-projects inner-container" aria-labelledby="software-projects-title">

        <h2 id="software-projects-title">Software Projects</h2>

        <div
            className="project-category"
            aria-labelledby="architecture-research"
            role="group"
        >

          <h3 id="architecture-research"
              className="project-category-title">Architecture Research
          </h3>

          <article className="software-project">
            <div className="project-description">
              <h4>Nuxt / Next.js — CQ-Separated UseCases to UI-Oriented State Architecture</h4>
              <p
                  lang="ja"
                  data-language="ja"
                  hidden
              >
                命令的な Application Operation を宣言的な UI に接続し、理解しやすく保守しやすい責務の構造を探求する Architecture Reference Implementation です。同じ旅行計画アプリを題材に、それぞれの Framework の特性を踏まえて設計・実装を進めています。
              </p>
              <p lang="en"
                 data-language="en">Living reference implementations exploring how to connect imperative application operations to declarative UI, and how to organize application responsibilities for clarity and maintainability. Both versions use the same travel planning application as a subject of research, while taking the characteristics of each framework into account.</p>
              <p
                  lang="ja"
                  data-language="ja"
                  hidden
              >
                また、DDD / Clean Architecture の考え方も取り入れ、さまざまな責務が散らかりやすいフロントエンドにおいて、それらを意味や役割に沿って整理し、アプリケーション全体をどのように設計するかを探求しています。
              </p>
              <p lang="en"
                 data-language="en">Drawing on ideas from DDD and Clean Architecture, this research also explores how to organize the often scattered responsibilities of frontend development according to their meaning and purpose, and how to design the application as a whole.</p>
              <p
                  lang="ja"
                  data-language="ja"
                  hidden
              >
                AI を活用した開発や、人間と AI Agent の協業による開発プロセスも研究対象としています。
              </p>
              <p lang="en"
                 data-language="en">AI-assisted development and collaboration between humans and AI agents are also part of this research.</p>
              <ul>
                <li>
                  <a
                      href="https://github.com/gachakra/nuxt-cq-usecase-to-ui-state-architecture"
                      target="_blank"
                      rel="noopener noreferrer"
                  >Nuxt 4 / Vue 3 version on GitHub<span className="repository-link-mark repository-link-mark--github"
                                                         aria-hidden="true"/>
                    <span
                        className="repository-link-emoji"
                        aria-hidden="true">&nbsp;🐈</span>
                  </a>
                </li>
                <li>
                  <a
                      href="https://github.com/gachakra/next-cq-usecase-to-ui-state-architecture"
                      target="_blank"
                      rel="noopener noreferrer"
                  >Next.js / React version on GitHub<span className="repository-link-mark repository-link-mark--github"
                                                          aria-hidden="true"/>
                    <span
                        className="repository-link-emoji"
                        aria-hidden="true">&nbsp;🐙</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="sample-gallery" aria-label="Architecture samples">
              <button
                  type="button"
                  className="sample-card sample-card--wide"
                  data-sample="sample-architecture"
                  data-sample-title="Architecture Concept"
                  aria-haspopup="dialog"
              >
                <span className="sample-kicker">Concept diagram</span>
                <span className="sample-title">Architecture Concept</span>
                <span className="sample-preview" aria-hidden="true">
                  <span className="concept-flow">
                    <span className="concept-node">Imperative CQ UseCases</span>
                    <span className="concept-arrow">↓</span>
                    <span className="concept-node">Reactive Execution State</span>
                    <span className="concept-arrow">↓</span>
                    <span className="concept-node">Declarative UI</span>
                  </span>
                </span>
                <span className="sample-open" aria-hidden="true">↗️</span>
              </button>
              <button
                  type="button"
                  className="sample-card"
                  data-sample="sample-nuxt"
                  data-sample-title="Query / Command Execution"
                  aria-haspopup="dialog"
              >
                <span className="sample-kicker">TypeScript · Nuxt</span>
                <span className="sample-title">Query / Command Execution</span>
                <span className="sample-preview sample-preview--code" aria-hidden="true">
                  <code
                      className="sample-code"
                      dangerouslySetInnerHTML={{ __html: "<span class=\"syntax-keyword\">const</span> planFindQuery = <span class=\"syntax-function\">createQueryExecution</span>(\n  <span class=\"syntax-string\">`travel-plan:detail:${planId}`</span>,\n  planFindUseCase,\n  () =&gt; ({ id: planId }),\n  { initial: <span class=\"syntax-string\">'server'</span> },\n)\n\n<span class=\"syntax-keyword\">const</span> planUpdateCommand =\n  <span class=\"syntax-function\">createCommandExecution</span>(planUpdateUseCase)" }}
                  />
                </span>
                <span className="sample-open" aria-hidden="true">↗️</span>
              </button>
              <button
                  type="button"
                  className="sample-card"
                  data-sample="sample-next"
                  data-sample-title="Query Execution"
                  aria-haspopup="dialog"
              >
                <span className="sample-kicker">TypeScript · Next.js</span>
                <span className="sample-title">Query Execution</span>
                <span className="sample-preview sample-preview--code" aria-hidden="true">
                  <code
                      className="sample-code"
                      dangerouslySetInnerHTML={{ __html: "<span class=\"syntax-keyword\">const</span> useCase = <span class=\"syntax-function\">useTravelPlanListUseCase</span>()\n<span class=\"syntax-keyword\">const</span> {\n  data,\n  isPending: loading,\n  isSuccess,\n  isError:   failed,\n  failureId,\n  refresh:   refreshPlans,\n} = <span class=\"syntax-function\">useQueryExecution</span>(useCase)" }}
                  />
                </span>
                <span className="sample-open" aria-hidden="true">↗️</span>
              </button>
            </div>
          </article>

        </div>

        <div
            className="project-category"
            aria-labelledby="open-source-libraries"
            role="group"
        >

          <h3 id="open-source-libraries" className="project-category-title">Open Source Libraries</h3>

          <article className="software-project">
            <div className="project-description">
              <h4>PHP EnumEx</h4>
              <p
                  lang="ja"
                  data-language="ja"
                  hidden
              ><strong>Same enum, different behavior.</strong> PHP 8.4 以降を対象とした、ネイティブ Enum の拡張、コレクション、コンポジット、再利用可能な Trait、クラスベース Enum のためのライブラリです。</p>
              <p lang="en" data-language="en"><strong>Same enum, different behavior.</strong> Native enum extensions, collections, composites, reusable traits, and class-based enums for PHP 8.4 and later.</p>
              <p
                  lang="ja"
                  data-language="ja"
                  hidden
              >
                ネイティブ Enum の定義を変更することなく扱える、3つの相補的な Abstraction を提供しています。
              </p>
              <p lang="en" data-language="en">Three complementary abstractions work with native enums without changing their definitions.</p>
              <ul
                  lang="ja"
                  data-language="ja"
                  hidden
              >
                <li><strong>Case</strong> — 1つの Enum Case をラップし、その同一性を保ちながら、コンテキストに応じた振る舞いや状態を追加する。</li>
                <li><strong>Collection</strong> — 1つの Enum に定義された全 Case を扱い、共通の Wrapper Factory による振る舞いの拡張も可能にする。</li>
                <li><strong>Composite</strong> — 異なる Enum 型も含めた複数の Case を、順序や重複の扱いを明示して1つの構造化された値に組み立てる。</li>
              </ul>
              <ul lang="en" data-language="en">
                <li><strong>Case</strong> — Wraps a single enum case, preserving its identity while adding context-specific behavior or state.</li>
                <li><strong>Collection</strong> — Works with all declared cases of one enum, optionally extending their behavior through a shared wrapper factory.</li>
                <li><strong>Composite</strong> — Combines multiple cases, potentially from different enum types, into one structured value with explicit order and duplicate policies.</li>
              </ul>
              <p><a href="https://github.com/gachakra/php-enumex" target="_blank" rel="noopener noreferrer">GitHub<span className="repository-link-mark repository-link-mark--github" aria-hidden="true"></span><span className="repository-link-emoji" aria-hidden="true">&nbsp;🐈</span></a> / <a href="https://packagist.org/packages/notonza/php-enumex" target="_blank" rel="noopener noreferrer">Packagist<span className="repository-link-mark repository-link-mark--packagist" aria-hidden="true"></span><span className="repository-link-emoji" aria-hidden="true">&nbsp;🐘</span></a></p>
            </div>

            <div className="sample-gallery" aria-label="EnumEx samples">
              <button
                  type="button"
                  className="sample-card"
                  data-sample="sample-byte-unit"
                  data-sample-title="ByteUnit"
                  aria-haspopup="dialog"
              >
                <span className="sample-kicker">PHP · Playing with Bits</span>
                <span className="sample-title">ByteUnit</span>
                <span className="sample-preview sample-preview--code" aria-hidden="true">
                  <code
                      className="sample-code"
                      dangerouslySetInnerHTML={{ __html: "<span class=\"syntax-keyword\">enum</span> <span class=\"syntax-type\">ByteUnit</span>: <span class=\"syntax-keyword\">int</span> {\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">BYTE</span>     = <span class=\"syntax-number\">1</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">KIBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">10</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">MEBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">20</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">GIBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">30</span>;\n}\n\n<span class=\"syntax-comment\">// Same case, different behavior</span>\n<span class=\"syntax-comment\">// '1,048,576' / '0x100000'</span>" }}
                  />
                </span>
                <span className="sample-open" aria-hidden="true">↗️</span>
              </button>
              <button
                  type="button"
                  className="sample-card"
                  data-sample="sample-file-permission"
                  data-sample-title="FilePermission"
                  aria-haspopup="dialog"
              >
                <span className="sample-kicker">PHP · Playing with Bits</span>
                <span className="sample-title">FilePermission</span>
                <span className="sample-preview sample-preview--code" aria-hidden="true">
                  <code
                      className="sample-code"
                      dangerouslySetInnerHTML={{ __html: "<span class=\"syntax-keyword\">enum</span> <span class=\"syntax-type\">FilePermission</span>: <span class=\"syntax-keyword\">int</span> {\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">READ</span>    = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">0</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">WRITE</span>   = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">1</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">EXECUTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">2</span>;\n}\n\n<span class=\"syntax-comment\">// Context-specific selection</span>\n<span class=\"syntax-comment\">// ['READ', 'WRITE']</span>\n<span class=\"syntax-comment\">// ['EXECUTE']</span>" }}
                  />
                </span>
                <span className="sample-open" aria-hidden="true">↗️</span>
              </button>
              <button
                  type="button"
                  className="sample-card sample-card--wide"
                  data-sample="sample-enum-abstractions"
                  data-sample-title="Core Abstractions"
                  aria-haspopup="dialog"
              >
                <span className="sample-kicker">Concept diagram</span>
                <span className="sample-title">Core Abstractions</span>
                <span className="sample-preview" aria-hidden="true">
                  <span className="enum-abstractions">
                    <span>
                      <span className="enum-shape enum-shape--case">
                        <i></i>
                      </span>
                      <span>Case</span>
                    </span>
                    <span>
                      <span className="enum-shape">
                        <i></i>
                        <i></i>
                        <i></i>
                      </span>
                      <span>Collection</span>
                    </span>
                    <span>
                      <span className="enum-shape">
                        <i></i>
                        <i className="enum-other"></i>
                        <i></i>
                      </span>
                      <span>Composite</span>
                    </span>
                  </span>
                </span>
                <span className="sample-open" aria-hidden="true">↗️</span>
              </button>
            </div>
          </article>

          <article className="software-project">
            <div className="project-description">
              <h4>PHP UriEx</h4>
              <p
                  lang="ja"
                  data-language="ja"
                  hidden
              ><strong>One URI, multiple compositions.</strong> PHP 8.5 以降を対象とした、イミュータブルな URI オブジェクト、コンポーネント単位の操作、構造的な URI の組み立てを扱うライブラリです。開発中。</p>
              <p lang="en" data-language="en"><strong>One URI, multiple compositions.</strong> Immutable URI objects, component-level operations, and structured composition for PHP 8.5 and later. Under active development.</p>
              <p
                  lang="ja"
                  data-language="ja"
                  hidden
              >
                未リリース。
              </p>
              <p lang="en" data-language="en">Not yet released.</p>
              <p>
                <a
                    href="https://github.com/gachakra/php-uriex"
                    target="_blank"
                    rel="noopener noreferrer"
                >GitHub<span className="repository-link-mark repository-link-mark--github" aria-hidden="true"></span><span className="repository-link-emoji" aria-hidden="true">&nbsp;🐙</span></a>
              </p>
            </div>

            <div className="sample-gallery" aria-label="UriEx samples">
              <button
                  type="button"
                  className="sample-card sample-card--wide"
                  data-sample="sample-uri-components"
                  data-sample-title="URI Composition"
                  aria-haspopup="dialog"
              >
                <span className="sample-kicker">Concept diagram · Unreleased</span>
                <span className="sample-title">URI Composition</span>
                <span className="sample-preview" aria-hidden="true">
                  <span className="uri-example">
                    <span className="uri-scheme">https://</span>
                    <span className="uri-host">example.com</span>
                    <span className="uri-path">/plans</span>
                    <span className="uri-query">?sort=date</span>
                    <span className="uri-fragment">#details</span>
                  </span>
                  <span className="uri-legend">
                    <span className="uri-scheme">Scheme</span>
                    <span className="uri-host">Host</span>
                    <span className="uri-path">Path</span>
                    <span className="uri-query">Query</span>
                    <span className="uri-fragment">Fragment</span>
                  </span>
                </span>
                <span className="sample-open" aria-hidden="true">↗️</span>
              </button>
            </div>
          </article>

        </div>

      </section>
  )
}
