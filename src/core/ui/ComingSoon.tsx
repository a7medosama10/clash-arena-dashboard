import type { LucideIcon } from 'lucide-react'
import { Construction } from 'lucide-react'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { EmptyState } from '@/core/ui/EmptyState'

export function ComingSoon({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon?: LucideIcon
}) {
  return (
    <PageContainer>
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={icon ?? Construction}
        title="Coming soon"
        description="This section is planned for an upcoming build phase."
      />
    </PageContainer>
  )
}
