import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Plus, RefreshCw } from 'lucide-react'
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
import { listStoreProducts } from './api'

export function StoreProductsPage() {
  const search = useSearch({ from: '/_authenticated/store/products/' })
  const navigate = useNavigate({ from: '/store/products/' })
  const [searchText, setSearchText] = useState(search.search)
  const debouncedSearch = useDebouncedValue(searchText)
  useEffect(() => {
    if (debouncedSearch === search.search) return
    void navigate({
      search: (previous) => ({ ...previous, search: debouncedSearch, page: 1 }),
    })
  }, [debouncedSearch, navigate, search.search])
  const query = useQuery({
    queryKey: ['store-products', search],
    queryFn: () => listStoreProducts(search),
  })
  const products = query.data?.data ?? []
  const pagination = query.data?.pagination
  const forbidden =
    query.error instanceof ApiRequestError && query.error.status === 403
  const updateSearch = (next: Partial<typeof search>) =>
    void navigate({ search: (previous) => ({ ...previous, ...next }) })
  return (
    <>
      <Header />
      <Main>
        <PageHeader
          eyebrow='Katalog digital'
          title='Produk Toko'
          description='Kelola katalog produk dan ketersediaan item Amtsilati.'
          actions={
            <Button asChild>
              <Link to='/store/products/new'>
                <Plus />
                Tambah produk
              </Link>
            </Button>
          }
        />
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center justify-between'>
              <span>Daftar produk</span>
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
              searchId='store-search'
              searchLabel='Cari produk'
              searchValue={searchText}
              searchPlaceholder='Cari nama atau deskripsi'
              onSearchChange={setSearchText}
              hasActiveFilters={Boolean(
                search.search || searchText || search.available !== 'all'
              )}
              onResetFilters={() => {
                setSearchText('')
                updateSearch({ search: '', available: 'all', page: 1 })
              }}
            >
              <Select
                value={search.available}
                onValueChange={(value) =>
                  updateSearch({
                    available: value as typeof search.available,
                    page: 1,
                  })
                }
              >
                <SelectTrigger
                  aria-label='Filter ketersediaan'
                  className='w-44'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Semua status</SelectItem>
                  <SelectItem value='true'>Tersedia</SelectItem>
                  <SelectItem value='false'>Tidak tersedia</SelectItem>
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
                message='Anda tidak memiliki permission store.manage.'
              />
            ) : query.isError ? (
              <State
                title='Gagal memuat produk'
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
            ) : products.length === 0 ? (
              <State
                title='Belum ada produk'
                message={
                  search.search || search.available !== 'all'
                    ? 'Tidak ada produk yang cocok dengan filter.'
                    : 'Katalog produk masih kosong.'
                }
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produk</TableHead>
                      <TableHead>Harga</TableHead>
                      <TableHead>Max beli</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='text-end'>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className='font-medium'>{product.name}</div>
                          <div className='max-w-md truncate text-xs text-muted-foreground'>
                            {product.description}
                          </div>
                        </TableCell>
                        <TableCell>
                          Rp {product.price.toLocaleString('id-ID')}
                        </TableCell>
                        <TableCell>{product.maxBuy}</TableCell>
                        <TableCell>
                          <StatusBadge
                            tone={product.available ? 'success' : 'neutral'}
                          >
                            {product.available ? 'Tersedia' : 'Tidak tersedia'}
                          </StatusBadge>
                        </TableCell>
                        <TableCell className='text-end'>
                          <Button asChild variant='outline' size='sm'>
                            <Link
                              to='/store/products/$id'
                              params={{ id: String(product.id) }}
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
                  totalLabel={`${(pagination?.total_records ?? products.length).toLocaleString('id-ID')} produk`}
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
