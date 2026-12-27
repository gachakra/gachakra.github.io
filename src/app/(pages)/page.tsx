import { Shell } from '@/ui/layouts/Shell/Shell'
import { BusinessCard } from '@/ui/components/BusinessCard/BusinessCard'
import { Profile } from '@/ui/components/Profile/Profile'
import { SoftwareProjects } from '@/ui/components/SoftwareProjects/SoftwareProjects'
import { ArtworkGallery } from '@/ui/components/ArtworkGallery/ArtworkGallery'
import { Colophon } from '@/ui/components/Colophon/Colophon'
import { samples } from '@/content/software-projects/samples'
import { SampleDialog } from '@/ui/widgets/SampleDialog/SampleDialog'
import { LegacyInteractions } from '@/app/_composition/LegacyInteractions'

export default function HomePage() {
  return (
      <>
        <div className="card-scroll-track">
          <Shell>
            <BusinessCard/>
            <Profile/>
            <SoftwareProjects/>
            <ArtworkGallery/>
            <Colophon/>
          </Shell>
        </div>

        <SampleDialog samples={samples}/>

        <LegacyInteractions page="home"/>
      </>
  )
}
