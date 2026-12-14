import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'

type ModulePlaceholderProps = { title: string; description: string }

export function ModulePlaceholder({
  title,
  description,
}: ModulePlaceholderProps) {
  return (
    <>
      <Header />
      <Main>
        <PageHeader title={title} description={description} />
        <p className='rounded-lg border border-dashed p-6 text-sm text-muted-foreground'>
          Modul ini disiapkan pada fase implementasi berikutnya.
        </p>
      </Main>
    </>
  )
}
