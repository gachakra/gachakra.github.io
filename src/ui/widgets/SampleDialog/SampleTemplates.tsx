import { samples } from '@/content/software-projects/samples'

export function SampleTemplates() {
  return (
      <>
        {samples.map(sample => (
            <template
                key={sample.id}
                id={sample.id}
                dangerouslySetInnerHTML={{ __html: sample.html }}
            />
        ))}
      </>
  )
}
