import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { ApiRequestError } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  EmptyState,
  ErrorState,
  ForbiddenState,
} from '@/components/feedback'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { StatusBadge } from '@/components/status-badge'
import { getStudent } from './api'

export function StudentDetailPage() {
  const { idSantri } = useParams({ from: '/_authenticated/students/$idSantri' })
  const query = useQuery({
    queryKey: ['student', idSantri],
    queryFn: () => getStudent(idSantri),
  })
  const student = query.data?.data
  const forbidden =
    query.error instanceof ApiRequestError && query.error.status === 403
  const notFound =
    query.error instanceof ApiRequestError && query.error.status === 404
  return (
    <>
      <Header />
      <Main>
        <div className='mb-8 flex flex-wrap items-center gap-3'>
          <Button
            asChild
            variant='outline'
            size='icon'
            aria-label='Kembali ke daftar santri'
          >
            <Link
              to='/students'
              search={{ page: 1, limit: 20, search: '', status: '' }}
            >
              <ArrowLeft />
            </Link>
          </Button>
          <div>
            <p className='text-sm font-medium text-primary'>Data santri</p>
            <h1 className='text-3xl font-semibold tracking-tight'>
              Detail Santri
            </h1>
            <p className='text-muted-foreground'>
              Snapshot santri bersifat hanya baca.
            </p>
          </div>
        </div>
        {query.isPending ? (
          <Card>
            <CardContent className='space-y-4 p-6'>
              <Skeleton className='h-6 w-48' />
              <Skeleton className='h-5 w-full' />
              <Skeleton className='h-5 w-full' />
            </CardContent>
          </Card>
        ) : forbidden ? (
          <ForbiddenState description='Anda tidak memiliki permission students.read.' />
        ) : notFound ? (
          <EmptyState
            title='Santri tidak ditemukan'
            description='Snapshot untuk ID santri tersebut tidak tersedia.'
          />
        ) : query.isError || !student ? (
          <ErrorState
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>{student.nama}</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className='grid gap-4 sm:grid-cols-2'>
                <Field label='ID Santri' value={student.idSantri} />
                <Field label='NIS' value={student.nis} />
                <Field label='Alamat' value={student.alamat} />
                <div>
                  <dt className='text-sm text-muted-foreground'>Status</dt>
                  <dd className='mt-1'>
                    <StatusBadge
                      tone={
                        student.status.toLowerCase() === 'aktif'
                          ? 'success'
                          : 'neutral'
                      }
                      className='capitalize'
                    >
                      {student.status}
                    </StatusBadge>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        )}
      </Main>
    </>
  )
}
function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className='text-sm text-muted-foreground'>{label}</dt>
      <dd className='mt-1'>{value || '—'}</dd>
    </div>
  )
}
