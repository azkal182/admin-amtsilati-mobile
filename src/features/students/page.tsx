import { useEffect, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Eye, RefreshCw } from 'lucide-react'
import { ApiRequestError } from '@/api/types'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { StatusBadge } from '@/components/status-badge'
import { TablePagination, TableToolbar } from '@/components/table-controls'
import { listStudents } from './api'

export function StudentsPage() {
  const search = useSearch({ from: '/_authenticated/students' })
  const navigate = useNavigate({ from: '/students' })
  const [searchText, setSearchText] = useState(search.search)
  const debouncedSearch = useDebouncedValue(searchText)
  const query = useQuery({
    queryKey: ['students', search],
    queryFn: () => listStudents(search),
  })
  const students = query.data?.data ?? []
  const pagination = query.data?.pagination
  const forbidden =
    query.error instanceof ApiRequestError && query.error.status === 403
  useEffect(() => {
    if (debouncedSearch === search.search) return
    void navigate({
      search: (previous) => ({ ...previous, search: debouncedSearch, page: 1 }),
    })
  }, [debouncedSearch, navigate, search.search])
  function updateSearch(next: Partial<typeof search>) {
    void navigate({ search: (previous) => ({ ...previous, ...next }) })
  }

  return (
    <>
      <Header />
      <Main>
        <PageHeader
          eyebrow='Data santri'
          title='Santri'
          description='Snapshot data santri untuk kebutuhan operasional (hanya baca).'
        />
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center justify-between gap-3'>
              <span>Daftar santri</span>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => void query.refetch()}
                disabled={query.isFetching}
                aria-label='Muat ulang'
              >
                <RefreshCw className={query.isFetching ? 'animate-spin' : ''} />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <TableToolbar
              searchId='student-search'
              searchLabel='Cari santri'
              searchValue={searchText}
              searchPlaceholder='Cari ID, NIS, atau nama'
              onSearchChange={setSearchText}
              hasActiveFilters={Boolean(
                search.search || searchText || search.status
              )}
              onResetFilters={() => {
                setSearchText('')
                updateSearch({ search: '', status: '', page: 1 })
              }}
            >
              <Select
                value={search.status || 'all'}
                onValueChange={(status) =>
                  updateSearch({
                    status: status === 'all' ? '' : status,
                    page: 1,
                  })
                }
              >
                <SelectTrigger aria-label='Filter status' className='w-40'>
                  <SelectValue placeholder='Semua status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Semua status</SelectItem>
                  <SelectItem value='aktif'>Aktif</SelectItem>
                  <SelectItem value='nonaktif'>Nonaktif</SelectItem>
                </SelectContent>
              </Select>
            </TableToolbar>
            {query.isPending ? (
              <Loading />
            ) : forbidden ? (
              <StateMessage
                title='Akses ditolak'
                message='Anda tidak memiliki permission students.read.'
              />
            ) : query.isError ? (
              <StateMessage
                title='Gagal memuat santri'
                message={query.error.message}
                action={
                  <Button
                    variant='outline'
                    onClick={() => void query.refetch()}
                  >
                    Coba lagi
                  </Button>
                }
              />
            ) : students.length === 0 ? (
              <StateMessage
                title='Tidak ada data santri'
                message={
                  search.search || search.status
                    ? 'Tidak ada hasil yang cocok dengan filter.'
                    : 'Snapshot santri belum tersedia.'
                }
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID Santri</TableHead>
                      <TableHead>NIS</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='text-end'>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.idSantri}>
                        <TableCell className='font-medium'>
                          {student.idSantri}
                        </TableCell>
                        <TableCell>{student.nis}</TableCell>
                        <TableCell>{student.nama}</TableCell>
                        <TableCell>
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
                        </TableCell>
                        <TableCell className='text-end'>
                          <Button asChild variant='outline' size='sm'>
                            <Link
                              to='/students/$idSantri'
                              params={{ idSantri: student.idSantri }}
                              search={{
                                page: 1,
                                limit: 20,
                                search: '',
                                status: '',
                              }}
                            >
                              <Eye />
                              Detail
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <TablePagination
                  totalLabel={`${(pagination?.total_records ?? students.length).toLocaleString('id-ID')} santri`}
                  currentPage={pagination?.current_page ?? search.page}
                  totalPages={pagination?.total_pages ?? 1}
                  hasPrev={Boolean(pagination?.prev_page)}
                  hasNext={Boolean(pagination?.next_page)}
                  onPrev={() =>
                    updateSearch({ page: pagination?.prev_page ?? 1 })
                  }
                  onNext={() =>
                    updateSearch({
                      page: pagination?.next_page ?? search.page,
                    })
                  }
                  limit={search.limit}
                  onLimitChange={(limit) => updateSearch({ limit, page: 1 })}
                />
              </>
            )}
          </CardContent>
        </Card>
      </Main>
    </>
  )
}

function Loading() {
  return (
    <div className='space-y-3'>
      <Skeleton className='h-10 w-full' />
      <Skeleton className='h-10 w-full' />
      <Skeleton className='h-10 w-full' />
    </div>
  )
}
function StateMessage({
  title,
  message,
  action,
}: {
  title: string
  message: string
  action?: ReactNode
}) {
  return (
    <div className='rounded-lg border border-dashed p-8 text-center'>
      <p className='font-medium'>{title}</p>
      <p className='mt-1 text-sm text-muted-foreground'>{message}</p>
      {action && <div className='mt-4'>{action}</div>}
    </div>
  )
}
