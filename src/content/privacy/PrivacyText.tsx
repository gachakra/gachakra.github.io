/**
 * ホームへのリンク、表題、本文を日英で用意し、言語切替の対象を data-language で示す。
 * 表題の ID は両言語で共通とし、PrivacyPolicy の main から参照できるようにする。
 */
export function PrivacyText() {
  return (
      <>
        <p className="privacy-home-link">
          <a href="/">
            <span lang="en" data-language="en">Back to home</span>
            <span lang="ja"
                  data-language="ja"
                  hidden
            >
              ホームへ戻る
            </span>
          </a>
        </p>
        <h2 id="privacy-title">
          <span lang="en" data-language="en">Privacy Policy</span>
          <span lang="ja"
                data-language="ja"
                hidden
          >
            プライバシーポリシー
          </span>
        </h2>

        <article lang="en" data-language="en">
          <p>This policy explains how Notonza (のとんざ商會) handles information in connection with notonza.dev.</p>

          <h3>1. Information and purposes</h3>
          <p>We use information about website visits to understand how the site is found and used and to improve its content and usability. When you contact us by email, we use your address, message and any information you choose to provide to respond, communicate with you and manage the inquiry.</p>

          <h3>2. Google Analytics</h3>
          <p>We use Google Analytics 4, provided by Google, to measure website visits, traffic sources and usage. Google Analytics uses cookies and similar technologies and may collect page URLs, referral information, device and browser characteristics, approximate location, interactions and online identifiers. This information is sent to and processed by Google, which may process it outside your country. We use Analytics for audience measurement, not advertising personalization.</p>
          <p>For details, see <a href="https://policies.google.com/privacy?hl=en">Google's Privacy Policy</a> and <a href="https://policies.google.com/technologies/partner-sites?hl=en">how Google uses information from sites and apps that use its services</a>. You can restrict cookies through your browser or use the <a href="https://tools.google.com/dlpage/gaoptout?hl=en">Google Analytics Opt-out Browser Add-on</a> where supported.</p>

          <h3>3. Site preferences and external services</h3>
          <p>The site stores your chosen language and color theme in your browser's local storage (notonza.language and notonza.theme) to remember your preferences. If you turn off Google Analytics on this site, we also store that choice (notonza.analyticsOptOut) in this browser. Clearing the site's data removes these preferences, including the opt-out.</p>
          <p>To resume the business card animation when you return from another page on this site, we temporarily store its progress in this tab’s sessionStorage (notonza.cardPlayback.v1). Where supported, we also save the playback position and completion status in this tab’s history. This information stays in your browser. Reloading the home page resets the animation.</p>
          <p>GitHub Pages hosts the site and may process connection information such as IP addresses for delivery and security. Google Fonts and Adobe Fonts deliver web fonts; your browser connects to their servers, which may receive IP addresses and other request information. These services may process information outside your country.</p>
          <ul>
            <li>
              <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a>
            </li>
            <li>
              <a href="https://developers.google.com/fonts/faq/privacy">Google Fonts privacy FAQ</a>
            </li>
            <li>
              <a href="https://www.adobe.com/privacy/policies/adobe-fonts.html">Adobe Fonts privacy information</a>
            </li>
          </ul>
          <p>External links lead to sites governed by their own privacy policies.</p>

          <h3>4. Handling and retention</h3>
          <p>We limit use of information to the purposes described above and retain inquiry information for as long as reasonably necessary for correspondence, recordkeeping or legal obligations. Analytics retention is governed by the applicable property settings and Google's processing terms. We may use service providers to operate the site and handle communications, or disclose information when required by law.</p>

          <h3>5. Your choices and contact</h3>
          <p>For questions about this policy, complaints, or requests concerning your personal information (including access, correction or deletion where applicable), please contact the operator using the email contact link on <a href="/">notonza.dev</a>. We will respond in accordance with applicable law.</p>

          <h3>6. Changes</h3>
          <p>We may revise this policy as the site's features and information handling change. The current version is published on this page.</p>
        </article>

        <article
            lang="ja"
            data-language="ja"
            hidden
        >
          <p>本ポリシーは、のとんざ商會が運営する notonza.dev における情報の取り扱いについて説明するものです。</p>

          <h3>1. 取得する情報と利用目的</h3>
          <p>当サイトでは、訪問経路や利用状況を把握し、コンテンツおよび使いやすさを改善するため、アクセスに関する情報を利用します。メールでお問い合わせいただいた場合は、メールアドレス、本文および任意に提供いただいた情報を、回答、連絡およびお問い合わせの管理に利用します。</p>

          <h3>2. Google Analytics</h3>
          <p>当サイトでは、訪問状況、流入元および利用状況を計測するため、Google が提供する Google Analytics 4 を利用します。Google Analytics は Cookie 等の技術を使用し、閲覧ページの URL、参照元、端末・ブラウザの情報、おおよその地域、操作情報、オンライン識別子等を収集する場合があります。これらの情報は Google に送信・処理され、利用者の所在国以外で処理される場合があります。当サイトではアクセス解析を目的として利用し、広告のパーソナライズには利用しません。</p>
          <p>詳しくは <a href="https://policies.google.com/privacy?hl=ja">Google プライバシーポリシー</a>および<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Google のサービスを使用するサイトやアプリから収集した情報の Google による使用</a>をご確認ください。ブラウザの設定で Cookie を制限することや、対応ブラウザでは <a href="https://tools.google.com/dlpage/gaoptout?hl=ja">Google Analytics オプトアウト アドオン</a>を利用することができます。</p>

          <h3>3. サイト設定と外部サービス</h3>
          <p>当サイトでは、選択した言語と配色を保持するため、ブラウザの localStorage（notonza.language、notonza.theme）を使用します。当サイトで Google Analytics の計測を停止した場合は、その設定（notonza.analyticsOptOut）も同じブラウザに保存します。サイトデータを削除すると、計測の停止を含むこれらの設定が解除されます。</p>
          <p>サイト内の別のページから戻ったときに名刺のアニメーションを続きから再生できるよう、タブごとの sessionStorage（notonza.cardPlayback.v1）に再生状況を一時保存します。対応ブラウザでは、同じタブの履歴にも再生位置と完了状態を記録します。この情報は外部に送信しません。トップページを再読み込みすると、再生状況はリセットされます。</p>
          <p>当サイトは GitHub Pages で公開しており、配信やセキュリティのため IP アドレス等の通信情報が処理される場合があります。また、Google Fonts および Adobe Fonts による Web フォントの配信時には、利用者のブラウザが各サービスのサーバーに接続し、IP アドレス等の通信情報が送信される場合があります。各サービスでは、利用者の所在国以外で情報が処理される場合があります。</p>
          <ul>
            <li>
              <a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">GitHub プライバシーステートメント</a>
            </li>
            <li>
              <a href="https://developers.google.com/fonts/faq/privacy?hl=ja">Google Fonts のプライバシーに関する説明</a>
            </li>
            <li>
              <a href="https://www.adobe.com/jp/privacy/policies/adobe-fonts.html">Adobe Fonts のプライバシーに関する説明</a>
            </li>
          </ul>
          <p>外部リンク先での情報の取り扱いには、各サイトのプライバシーポリシーが適用されます。</p>

          <h3>4. 情報の管理と保存</h3>
          <p>取得した情報は上記の目的に必要な範囲で取り扱い、お問い合わせ情報は連絡、記録の管理または法令上の義務に必要な期間保存します。アクセス解析データの保存は、該当するプロパティの設定および Google のデータ処理規約に従います。サイト運営や連絡のため外部サービスを利用する場合、および法令に基づく場合には、必要な範囲で情報を取り扱い、提供することがあります。</p>

          <h3>5. 利用者の選択とお問い合わせ</h3>
          <p>本ポリシーに関するご質問、苦情、個人情報の開示・訂正・削除等のご請求については、<a href="/">notonza.dev</a> のメール連絡用リンクから運営者へお問い合わせください。適用される法令に従って対応します。</p>

          <h3>6. 改定</h3>
          <p>当サイトの機能や情報の取り扱いの変更に応じ、本ポリシーを改定する場合があります。最新版は本ページに掲載します。</p>
        </article>
      </>
  )
}
