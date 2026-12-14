import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CircleX,
  Clock3,
  ContactRound,
  CreditCard,
  GraduationCap,
  LoaderCircle,
  Package,
  RefreshCw,
  Users,
} from 'lucide-react'
import { ApiRequestError } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { StatusBadge, type StatusTone } from '@/components/status-badge'
import { listAdminUsers } from '@/features/admin-users/api'
import { listCalendarEvents } from '@/features/calendar-events/api'
import { notificationApi } from '@/features/notifications/api'
import { getPaymentSummary } from '@/features/payments/api'
import { listStoreProducts } from '@/features/store/api'
import { listStudents } from '@/features/students/api'
import { syahriyahApi } from '@/features/syahriyah/api'

const dashboardQueries = {
  users: ['dashboard', 'users'],
  students: ['dashboard', 'students'],
  products: ['dashboard', 'products'],
  events: ['dashboard', 'events'],
  sync: ['dashboard', 'sync'],
  payments: ['dashboard', 'payments'],
  notifications: ['dashboard', 'notifications'],
} as const

export function Dashboard() {
  const queries = {
    users: useQuery({
      queryKey: dashboardQueries.users,
      queryFn: () => listAdminUsers({ page: 1, limit: 1, search: '' }),
    }),
    students: useQuery({
      queryKey: dashboardQueries.students,
      queryFn: () =>
        listStudents({ page: 1, limit: 1, search: '', status: '' }),
    }),
    products: useQuery({
      queryKey: dashboardQueries.products,
      queryFn: () =>
        listStoreProducts({ page: 1, limit: 1, search: '', available: 'all' }),
    }),
    events: useQuery({
      queryKey: dashboardQueries.events,
      queryFn: () =>
        listCalendarEvents({
          page: 1,
          limit: 1,
          scope: 'all',
          category: 'all',
          status: 'all',
        }),
    }),
    sync: useQuery({
      queryKey: dashboardQueries.sync,
      queryFn: syahriyahApi.syncStatus,
    }),
    payments: useQuery({
      queryKey: dashboardQueries.payments,
      queryFn: getPaymentSummary,
    }),
    notifications: useQuery({
      queryKey: dashboardQueries.notifications,
      queryFn: notificationApi.summary,
    }),
  }
  const queryList = Object.values(queries)
  const isRefreshing = queryList.some((query) => query.isFetching)
  const allPending = queryList.every((query) => query.isPending)
  const serverErrorCount = queryList.filter(
    (query) =>
      query.isError &&
      !(query.error instanceof ApiRequestError && query.error.status === 403)
  ).length
  const connectionStatus: { label: string; tone: StatusTone } = allPending
    ? { label: 'Memeriksa koneksi...', tone: 'warning' }
    : serverErrorCount === queryList.length
      ? { label: 'Koneksi terganggu', tone: 'danger' }
      : serverErrorCount > 0
        ? { label: 'Sebagian data gagal dimuat', tone: 'warning' }
        : { label: 'Sistem terhubung', tone: 'success' }
  const refresh = () =>
    void Promise.all(queryList.map((query) => query.refetch()))

  const paymentData = queries.payments.data?.data
  const paymentSummaryText = paymentData
    ? `${(paymentData.invoicePending ?? 0).toLocaleString('id-ID')} pending · ${(paymentData.invoicePaid ?? 0).toLocaleString('id-ID')} lunas`
    : undefined

  const notifData = queries.notifications.data?.data
  const notifSummaryText = notifData
    ? `${(notifData.deliveryAccepted ?? 0).toLocaleString('id-ID')} terkirim · ${(notifData.deliveryDeadLetter ?? 0).toLocaleString('id-ID')} gagal`
    : undefined

  return (
    <>
      <Header>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Muat ulang ringkasan'
          onClick={refresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={isRefreshing ? 'animate-spin' : ''} />
        </Button>
      </Header>
      <Main>
        <PageHeader
          eyebrow='Amtsilati Admin'
          title='Ringkasan operasional'
          description='Pantau data utama dan lanjutkan pekerjaan administrasi dari satu ruang kendali.'
          actions={
            <StatusBadge tone={connectionStatus.tone} className='py-1.5'>
              {connectionStatus.label}
            </StatusBadge>
          }
        />

        <section aria-labelledby='dashboard-metrics' className='space-y-4'>
          <h2 id='dashboard-metrics' className='sr-only'>
            Metrik operasional
          </h2>
          <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
            <MetricCard
              title='Pengguna Admin'
              description='Pengguna internal'
              icon={Users}
              query={queries.users}
              href='/admin-users'
            />
            <MetricCard
              title='Santri'
              description='Snapshot santri'
              icon={GraduationCap}
              query={queries.students}
              href='/students'
            />
            <MetricCard
              title='Produk'
              description='Katalog produk'
              icon={Package}
              query={queries.products}
              href='/store/products'
            />
            <MetricCard
              title='Agenda'
              description='Agenda terdaftar'
              icon={CalendarDays}
              query={queries.events}
              href='/events'
            />
          </div>
        </section>

        <div className='mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Activity className='size-5 text-primary' aria-hidden='true' />
                Status operasional
              </CardTitle>
            </CardHeader>
            <CardContent className='grid gap-3 sm:grid-cols-2'>
              <StatusItem
                icon={Activity}
                label='Sync santri'
                query={queries.sync}
                value={queries.sync.data?.data.status}
                href='/syahriyah'
              />
              <StatusItem
                icon={Clock3}
                label='Snapshot pembayaran'
                description='Periksa periode pada halaman Syahriyah'
                href='/syahriyah'
              />
              <StatusItem
                icon={CreditCard}
                label='Pembayaran'
                query={queries.payments}
                description={paymentSummaryText}
                href='/payments'
              />
              <StatusItem
                icon={Bell}
                label='Notifikasi'
                query={queries.notifications}
                description={notifSummaryText}
                href='/notifications'
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Aksi cepat</CardTitle>
            </CardHeader>
            <CardContent className='grid gap-2'>
              <QuickAction
                href='/payments'
                icon={CreditCard}
                label='Monitoring pembayaran'
              />
              <QuickAction
                href='/notifications'
                icon={Bell}
                label='Operasional notifikasi'
              />
              <QuickAction
                href='/store/products/new'
                icon={Package}
                label='Tambah produk'
              />
              <QuickAction
                href='/events/new'
                icon={CalendarDays}
                label='Tambah agenda'
              />
              <QuickAction
                href='/contact-directory'
                icon={ContactRound}
                label='Direktori kontak'
              />
              <QuickAction
                href='/admin-users'
                icon={Users}
                label='Kelola pengguna admin'
              />
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}

type DashboardQuery = ReturnType<typeof useQuery>

function MetricCard({
  title,
  description,
  icon: Icon,
  query,
  href,
}: {
  title: string
  description: string
  icon: typeof Users
  query: DashboardQuery & {
    data?: { data?: unknown[]; pagination?: { total_records: number } }
  }
  href: string
}) {
  const forbidden =
    query.error instanceof ApiRequestError && query.error.status === 403
  const total =
    query.data?.pagination?.total_records ?? query.data?.data?.length
  return (
    <Card className='transition-colors hover:border-primary/40'>
      <CardContent className='p-5'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
            <Icon className='size-5' aria-hidden='true' />
          </div>
          <Button
            asChild
            variant='ghost'
            size='icon'
            aria-label={`Buka ${title}`}
          >
            <Link to={href}>
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <div className='mt-5 space-y-1'>
          <p className='text-sm text-muted-foreground'>{description}</p>
          <p className='text-2xl font-semibold tracking-tight'>
            {query.isPending ? (
              <Skeleton className='h-8 w-16' />
            ) : forbidden ? (
              <span className='text-sm font-medium text-muted-foreground'>
                Terbatas
              </span>
            ) : query.isError ? (
              <span className='text-sm font-medium text-destructive'>
                Gagal dimuat
              </span>
            ) : (
              (total ?? 0).toLocaleString('id-ID')
            )}
          </p>
          <p className='font-medium'>{title}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function StatusItem({
  icon: Icon,
  label,
  value,
  description,
  href,
  query,
}: {
  icon: typeof Activity
  label: string
  value?: string
  description?: string
  href?: string
  query?: DashboardQuery
}) {
  const forbidden =
    query?.error instanceof ApiRequestError && query.error.status === 403
  const content = (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 ${
        href ? 'transition-colors group-hover:border-primary/50' : ''
      }`}
    >
      <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary'>
        <Icon className='size-4' aria-hidden='true' />
      </div>
      <div className='min-w-0 space-y-1'>
        <p className='font-medium'>{label}</p>
        {query?.isPending ? (
          <Skeleton className='h-5 w-24' />
        ) : forbidden ? (
          <p className='text-sm text-muted-foreground'>Akses terbatas</p>
        ) : query?.isError ? (
          <p className='text-sm text-muted-foreground'>Status tidak tersedia</p>
        ) : value ? (
          <StatusValue value={value} />
        ) : (
          <p className='text-sm text-muted-foreground'>{description ?? '—'}</p>
        )}
      </div>
    </div>
  )
  return href ? (
    <Link to={href} className='group block rounded-xl'>
      {content}
    </Link>
  ) : (
    content
  )
}

function StatusValue({ value }: { value: string }) {
  const normalized = value.toLowerCase()
  const Icon =
    normalized === 'success'
      ? CheckCircle2
      : normalized === 'failed'
        ? CircleX
        : normalized === 'running'
          ? LoaderCircle
          : CircleAlert
  const color =
    normalized === 'success'
      ? 'text-success'
      : normalized === 'failed'
        ? 'text-destructive'
        : normalized === 'running'
          ? 'animate-spin text-warning'
          : 'text-muted-foreground'

  return (
    <div className='flex items-center gap-2'>
      <Icon className={`size-4 ${color}`} aria-hidden='true' />
      <span className='text-sm capitalize'>{value}</span>
    </div>
  )
}

function QuickAction({
  href,
  icon: Icon,
  label,
}: {
  href: string
  icon: typeof Users
  label: string
}) {
  return (
    <Button asChild variant='outline' className='justify-between'>
      <Link to={href}>
        <span className='flex items-center gap-2'>
          <Icon className='size-4 text-primary' aria-hidden='true' />
          {label}
        </span>
        <ArrowUpRight
          className='size-4 text-muted-foreground'
          aria-hidden='true'
        />
      </Link>
    </Button>
  )
}
