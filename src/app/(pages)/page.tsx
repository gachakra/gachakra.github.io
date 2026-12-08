import { Shell } from '@/ui/layouts/Shell/Shell'
import { BusinessCard } from '@/ui/components/BusinessCard/BusinessCard'
import { Profile } from '@/ui/components/Profile/Profile'
import { SoftwareProjects } from '@/ui/components/SoftwareProjects/SoftwareProjects'
import { ArtworkGallery } from '@/ui/components/ArtworkGallery/ArtworkGallery'
import { Colophon } from '@/ui/components/Colophon/Colophon'
import { SampleDialog } from '@/ui/widgets/SampleDialog/SampleDialog'
import { SampleTemplates } from '@/ui/widgets/SampleDialog/SampleTemplates'
import { LegacyInteractions } from '@/app/_composition/LegacyInteractions'

export default function HomePage() {
    return (
        <>
            <Shell>
                <BusinessCard/>
                <Profile/>
                <SoftwareProjects/>
                <ArtworkGallery/>
                <Colophon/>
            </Shell>
            <SampleDialog/>
            <SampleTemplates/>
            <LegacyInteractions page="home"/>
        </>
    )
}
