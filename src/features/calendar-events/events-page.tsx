import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { CalendarPlus, RefreshCw } from 'lucide-react'
import { ApiRequestError } from '@/api/types'
import { Badge } from '@/components/ui/badge'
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
import { listCalendarEvents } from './api'

export function CalendarEventsPage() {
  const search = useSearch({ from: '/_authenticated/events/' })
  const navigate = useNavigate({ from: '/events/' })
  const query = useQuery({
    queryKey: ['calendar-events', search],
    queryFn: () => listCalendarEvents(search),
  })
  const events = query.data?.data ?? []
  const forbidden =
    query.error instanceof ApiRequestError && query.error.status === 403
  const updateSearch = (next: Partial<typeof search>) =>
    void navigate({ search: (previous) => ({ ...previous, ...next }) })
  const hasActiveFilters =
    search.scope !== 'all' ||
    search.status !== 'all' ||
    search.category !== 'all'

  return (
    <>
      <Header />
      <Main>
        <PageHeader
          eyebrow='Agenda operasional'
          title='Agenda'
          description='Kelola agenda dan jadwal kegiatan Amtsilati pada satu ruang kerja.'
          actions={
            <Button asChild>
              <Link
                to='/events/new'
                search={{
                  page: 1,
                  limit: 20,
                  scope: 'all',
                  category: 'all',
                  status: 'all',
                }}
              >
                <CalendarPlus />
                Tambah agenda
              </Link>
            </Button>
          }
        />
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center justify-between'>
              <span>Daftar event</span>
              <Button
                variant='ghost'
                size='icon'
                aria-label='Muat ulang'
                onClick={() => void query.refetch()}
                disabled={query.isFetching}
              >
                <RefreshCw className={query.isFetching ? 'animate-spin' : ''} />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <TableToolbar
              hasActiveFilters={hasActiveFilters}
              onResetFilters={() =>
                updateSearch({
                  scope: 'all',
                  status: 'all',
                  category: 'all',
                  page: 1,
                })
              }
            >
              <Select
                value={search.scope}
                onValueChange={(value) =>
                  updateSearch({ scope: value as typeof search.scope, page: 1 })
                }
              >
                <SelectTrigger aria-label='Filter scope' className='w-40'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Semua scope</SelectItem>
                  <SelectItem value='NATIONAL'>Nasional</SelectItem>
                  <SelectItem value='PESANTREN'>Pesantren</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={search.status}
                onValueChange={(value) =>
                  updateSearch({
                    status: value as typeof search.status,
                    page: 1,
                  })
                }
              >
                <SelectTrigger aria-label='Filter status' className='w-40'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Semua status</SelectItem>
                  <SelectItem value='DRAFT'>Draft</SelectItem>
                  <SelectItem value='PUBLISHED'>Published</SelectItem>
                  <SelectItem value='ARCHIVED'>Archived</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={search.category}
                onValueChange={(value) =>
                  updateSearch({
                    category: value as typeof search.category,
                    page: 1,
                  })
                }
              >
                <SelectTrigger aria-label='Filter kategori' className='w-44'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Semua kategori</SelectItem>
                  {[
                    'ISLAMIC',
                    'NATIONAL',
                    'ACADEMIC',
                    'PESANTREN',
                    'PAYMENT',
                    'HOLIDAY',
                    'ANNOUNCEMENT',
                    'OTHER',
                  ].map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TableToolbar>
            {query.isPending ? (
              <div className='space-y-3'>
                <Skeleton className='h-10 w-full' />
                <Skeleton className='h-10 w-full' />
                <Skeleton className='h-10 w-full' />
              </div>
            ) : forbidden ? (
              <State
                title='Akses ditolak'
                message='Anda tidak memiliki permission events.manage.'
              />
            ) : query.isError ? (
              <State
                title='Gagal memuat event'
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
            ) : events.length === 0 ? (
              <State
                title='Belum ada event'
                message='Tidak ada event untuk filter yang dipilih.'
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Scope</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='text-end'>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>
                          <div className='font-medium'>{event.title}</div>
                          <div className='text-xs text-muted-foreground'>
                            {event.code}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant='outline'>
                            {event.category.icon ??
                              categoryFallback[event.category.code].icon}{' '}
                            {event.category.label ??
                              categoryFallback[event.category.code].label}
                          </Badge>
                        </TableCell>
                        <TableCell>{event.scope}</TableCell>
                        <TableCell>
                          <StatusBadge
                            tone={
                              event.status === 'PUBLISHED'
                                ? 'success'
                                : event.status === 'DRAFT'
                                  ? 'warning'
                                  : 'neutral'
                            }
                          >
                            {event.status}
                          </StatusBadge>
                        </TableCell>
                        <TableCell className='text-end'>
                          <Button asChild variant='outline' size='sm'>
                            <Link
                              to='/events/$id'
                              params={{ id: event.id }}
                              search={{
                                page: 1,
                                limit: 20,
                                scope: 'all',
                                category: 'all',
                                status: 'all',
                              }}
                            >
                              Detail
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <TablePagination
                  totalLabel={`${(query.data?.pagination?.total_records ?? events.length).toLocaleString('id-ID')} agenda`}
                  currentPage={
                    query.data?.pagination?.current_page ?? search.page
                  }
                  totalPages={query.data?.pagination?.total_pages ?? 1}
                  hasPrev={Boolean(query.data?.pagination?.prev_page)}
                  hasNext={Boolean(query.data?.pagination?.next_page)}
                  onPrev={() =>
                    updateSearch({
                      page: query.data?.pagination?.prev_page ?? 1,
                    })
                  }
                  onNext={() =>
                    updateSearch({
                      page: query.data?.pagination?.next_page ?? search.page,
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

function State({
  title,
  message,
  action,
}: {
  title: string
  message: string
  action?: React.ReactNode
}) {
  return (
    <div className='rounded-lg border border-dashed p-8 text-center'>
      <p className='font-medium'>{title}</p>
      <p className='mt-1 text-sm text-muted-foreground'>{message}</p>
      {action && <div className='mt-4'>{action}</div>}
    </div>
  )
}

const categoryFallback = {
  ISLAMIC: { icon: '☪', label: 'Islamic' },
  NATIONAL: { icon: '旗', label: 'National' },
  ACADEMIC: { icon: '✎', label: 'Academic' },
  PESANTREN: { icon: '⌂', label: 'Pesantren' },
  PAYMENT: { icon: '¤', label: 'Payment' },
  HOLIDAY: { icon: '☀', label: 'Holiday' },
  ANNOUNCEMENT: { icon: '!', label: 'Announcement' },
  OTHER: { icon: '•', label: 'Other' },
} as const
