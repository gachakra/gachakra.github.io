import { AnimatedSamplePreview } from './AnimatedSamplePreview'

/**
 * 研究とライブラリの紹介文、公開先、サンプルの掲載順をまとめる。
 * 各ギャラリーでは再生する例を kind で指定し、カードごとの再生制御は
 * {@link AnimatedSamplePreview} に、選択後の詳細表示は共通の SampleDialog に任せる。
 */
export function SoftwareProjects() {
  return (
      <section className="software-projects inner-container" aria-labelledby="software-projects-title">

        <h2 id="software-projects-title">Software Projects</h2>

        <div className="project-category"
             aria-labelledby="architecture-research"
             role="group"
        >

          <h3 id="architecture-research"
              className="project-category-title">Architecture Research
          </h3>

          <article className="software-project" data-project="nune">
            <div className="project-description">
              <h4>Nuxt / Next.js — CQ-Separated UseCases to UI-Oriented State Architecture</h4>
              <p lang="ja"
                 data-language="ja"
                 hidden
              >
                命令的な Application Operation を宣言的な UI に接続し、理解しやすく保守しやすい責務の構造を探求する Architecture Reference Implementation です。同じ旅行計画アプリを題材に、それぞれの Framework の特性を踏まえて設計・実装を進めています。
              </p>
              <p lang="en"
                 data-language="en">Living reference implementations exploring how to connect imperative application operations to declarative UI, and how to organize application responsibilities for clarity and maintainability. Both versions use the same travel planning application as a subject of research, while taking the characteristics of each framework into account.</p>
              <p lang="ja"
                 data-language="ja"
                 hidden
              >
                また、DDD / Clean Architecture の考え方も取り入れ、さまざまな責務が散らかりやすいフロントエンドにおいて、それらを意味や役割に沿って整理し、アプリケーション全体をどのように設計するかを探求しています。
              </p>
              <p lang="en"
                 data-language="en">Drawing on ideas from DDD and Clean Architecture, this research also explores how to organize the often scattered responsibilities of frontend development according to their meaning and purpose, and how to design the application as a whole.</p>
              <p lang="ja"
                 data-language="ja"
                 hidden
              >
                AI を活用した開発や、人間と AI Agent の協業による開発プロセスも研究対象としています。
              </p>
              <p lang="en"
                 data-language="en">AI-assisted development and collaboration between humans and AI agents are also part of this research.</p>
              <ul>
                <li>
                  <a href="https://github.com/gachakra/nuxt-cq-usecase-to-ui-state-architecture"
                     target="_blank"
                     rel="noopener noreferrer">Nuxt 4 / Vue 3 version on GitHub<span className="repository-link-mark repository-link-mark--github"
                                                         aria-hidden="true"/>
                    <span className="repository-link-emoji"
                          aria-hidden="true">&nbsp;🐈</span>
                  </a>
                </li>
                <li>
                  <a href="https://github.com/gachakra/next-cq-usecase-to-ui-state-architecture"
                     target="_blank"
                     rel="noopener noreferrer">Next.js / React version on GitHub<span className="repository-link-mark repository-link-mark--github"
                                                          aria-hidden="true"/>
                    <span className="repository-link-emoji"
                          aria-hidden="true">&nbsp;🐙</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="sample-gallery" aria-label="Architecture samples">
              <AnimatedSamplePreview kind="concept"/>
              <AnimatedSamplePreview kind="nuxt"/>

              <AnimatedSamplePreview kind="next"/>
            </div>
          </article>

        </div>

        <div className="project-category"
             aria-labelledby="open-source-libraries"
             role="group"
        >

          <h3 id="open-source-libraries" className="project-category-title">Open Source Libraries</h3>

          <article className="software-project" data-project="enumex">
            <div className="project-description">
              <h4>PHP EnumEx</h4>
              <p lang="ja"
                 data-language="ja"
                 hidden><strong>Same enum, different behavior.</strong> PHP 8.4 以降を対象とした、ネイティブ Enum の拡張、コレクション、コンポジット、再利用可能な Trait、クラスベース Enum のためのライブラリです。</p>
              <p lang="en"
                 data-language="en"><strong>Same enum, different behavior.</strong> Native enum extensions, collections, composites, reusable traits, and class-based enums for PHP 8.4 and later.</p>
              <p lang="ja"
                 data-language="ja"
                 hidden
              >
                ネイティブ Enum の定義を変更することなく扱える、3つの相補的な Abstraction を提供しています。
              </p>
              <p lang="en"
                 data-language="en">Three complementary abstractions work with native enums without changing their definitions.</p>
              <ul lang="ja"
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
              <p lang="ja"
                 data-language="ja"
                 hidden>EnumComposite を継承すると、共通の振る舞いを引き継ぎながら、ドメインごとに判定ルールや既定の Policy を定義できます。</p>
              <p lang="en"
                 data-language="en">Subclasses of EnumComposite can share behavior while defining their own domain rules and default policies.</p>
              <p><a href="https://github.com/gachakra/php-enumex" target="_blank" rel="noopener noreferrer">GitHub<span className="repository-link-mark repository-link-mark--github" aria-hidden="true"/><span className="repository-link-emoji" aria-hidden="true">&nbsp;🐈</span></a> / <a href="https://packagist.org/packages/notonza/php-enumex" target="_blank" rel="noopener noreferrer">Packagist<span className="repository-link-mark repository-link-mark--packagist" aria-hidden="true"/><span className="repository-link-emoji" aria-hidden="true">&nbsp;🐘</span></a></p>
            </div>

            <div className="sample-gallery sample-gallery--enum" aria-label="EnumEx samples">
              <AnimatedSamplePreview kind="byte-unit"/>

              <AnimatedSamplePreview kind="combat-combo"/>

              <AnimatedSamplePreview kind="enum-abstractions"/>
            </div>
          </article>

          <article className="software-project" data-project="uriex">
            <div className="project-description">
              <h4>PHP UriEx</h4>
              <p lang="ja"
                 data-language="ja"
                 hidden><strong>One URI, multiple compositions.</strong> PHP 8.5 以降（ext-uri）を対象とした、イミュータブルな URI オブジェクト、コンポーネント単位の操作、構造的な URI の組み立てを扱うライブラリです。</p>
              <p lang="en"
                 data-language="en"><strong>One URI, multiple compositions.</strong> Immutable URI objects, component-level operations, and structured composition for PHP 8.5 and later (ext-uri).</p>
              <p lang="ja"
                 data-language="ja"
                 hidden
              >
                PHP ネイティブの RFC 3986 URI 実装をベースに、URI を単なる文字列ではなく構造化された値として扱います。
              </p>
              <p lang="en"
                 data-language="en">Built on PHP's native RFC 3986 URI implementation, UriEx treats a URI as a structured value rather than just a string.</p>
              <ul lang="ja"
                  data-language="ja"
                  hidden
              >
                <li><strong>Composition</strong> — 一つの URI から用途に応じた構成要素を選択し、Origin や Path_Query などの URI を組み立てる。</li>
                <li><strong>UriPath / UriQuery</strong> — パスとクエリを独立したイミュータブルな値として扱い、クエリの元の表記や順序、重複するキー、値のないフィールドを保つ。</li>
                <li><strong>Replacement / Overlay</strong> — 構成要素を明示的に置換する操作と、存在する構成要素だけを重ねる操作を区別し、元の URI を変更せずに新たな値を得る。</li>
                <li><strong>Behavioral Policies / Comparison</strong> — URI の構造と振る舞いを分離し、表記や構築時の Policy と、比較対象・比較条件を明示的に扱う。</li>
              </ul>
              <ul lang="en" data-language="en">
                <li><strong>Composition</strong> — Select components of one URI to construct values for different purposes, such as Origin and Path_Query.</li>
                <li><strong>UriPath / UriQuery</strong> — Work with paths and queries as independent immutable values, preserving the original spelling and order of query fields, including repeated keys and fields without values.</li>
                <li><strong>Replacement / Overlay</strong> — Distinguish exact component replacement from applying only present components, producing new values without modifying the original URI.</li>
                <li><strong>Behavioral Policies / Comparison</strong> — Separate URI structure from behavior, with explicit representation, construction policies, comparison scopes and conditions.</li>
              </ul>
              <p>
                <a href="https://github.com/gachakra/php-uriex"
                   target="_blank"
                   rel="noopener noreferrer">GitHub<span className="repository-link-mark repository-link-mark--github" aria-hidden="true"/><span className="repository-link-emoji" aria-hidden="true">&nbsp;🐙</span></a> / <a href="https://packagist.org/packages/notonza/php-uriex" target="_blank" rel="noopener noreferrer">Packagist<span className="repository-link-mark repository-link-mark--packagist" aria-hidden="true"/><span className="repository-link-emoji" aria-hidden="true">&nbsp;🐘</span></a>
              </p>
              <p>
                <small>
                  <a href="https://github.com/gachakra/kotlin-uriex"
                     target="_blank"
                     rel="noopener noreferrer">Kotlin UriEx</a>
                  <span lang="ja" data-language="ja" hidden> も、ひっそり開発中です。</span>
                  <span lang="en" data-language="en"> is quietly taking shape, too.</span>
                </small>
              </p>
            </div>

            <div className="sample-gallery" aria-label="UriEx samples">
              <AnimatedSamplePreview kind="uri-components"/>

              <AnimatedSamplePreview kind="uri-legacy"/>

              <AnimatedSamplePreview kind="uri-path-query"/>
            </div>
          </article>

        </div>

      </section>
  )
}
