import { Fragment } from 'react'
import { aboutMe, professionalExperience, technicalStack } from '@/content/profile/profile'

const languages = ['ja', 'en'] as const

export function Profile() {
  return (
      <>

        <section className="inner-container profile-section profile-section--left about-me">
          <h2>About Me</h2>

          {languages.map(language => (
              <div
                  key={language}
                  lang={language}
                  data-language={language}
                  hidden={language !== 'en'}
              >
                {aboutMe[language].map((paragraph, index) => (
                    <p key={index}>
                      {paragraph.map((line, lineIndex) => (
                          <Fragment key={lineIndex}>
                            {lineIndex > 0 && <br/>}
                            {line}
                          </Fragment>
                      ))}
                    </p>
                ))}
              </div>
          ))}
        </section>

        <section className="inner-container profile-section profile-section--left professional-experience">
          <h2>Professional Experience</h2>

          {languages.map(language => (
              <ul
                  key={language}
                  lang={language}
                  data-language={language}
                  hidden={language !== 'en'}
              >
                {professionalExperience[language].map(item => <li key={item}>{item}</li>)}
              </ul>
          ))}
        </section>

        <section className="inner-container profile-section profile-section--right technical-stack">
          <h2>Technical Stack</h2>

          <dl>
            {technicalStack.map(([label, value]) => (
                <Fragment key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </Fragment>
            ))}
          </dl>
        </section>

      </>
  )
}
