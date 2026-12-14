import { RotateCcw, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type TableToolbarProps = {
  searchId?: string
  searchLabel?: string
  searchValue?: string
  searchPlaceholder?: string
  onSearchChange?: (value: string) => void
  hasActiveFilters?: boolean
  onResetFilters?: () => void
  children?: React.ReactNode
  className?: string
}

export function TableToolbar({
  searchId,
  searchLabel = 'Cari data',
  searchValue,
  searchPlaceholder = 'Cari...',
  onSearchChange,
  hasActiveFilters = false,
  onResetFilters,
  children,
  className,
}: TableToolbarProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {onSearchChange !== undefined && (
        <div className='relative w-full min-w-[200px] sm:max-w-xs'>
          {searchId && (
            <Label htmlFor={searchId} className='sr-only'>
              {searchLabel}
            </Label>
          )}
          <Search
            className='pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground'
            aria-hidden='true'
          />
          <Input
            id={searchId}
            value={searchValue ?? ''}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className='pr-8 pl-8'
          />
          {searchValue && (
            <Button
              type='button'
              variant='ghost'
              size='icon'
              aria-label='Hapus pencarian'
              className='absolute top-1/2 right-1 size-6 -translate-y-1/2 text-muted-foreground hover:text-foreground'
              onClick={() => onSearchChange('')}
            >
              <X className='size-3.5' />
            </Button>
          )}
        </div>
      )}
      {children}
      {hasActiveFilters && onResetFilters && (
        <Button
          type='button'
          variant='ghost'
          size='sm'
          onClick={onResetFilters}
          className='text-muted-foreground hover:text-foreground'
        >
          <RotateCcw className='size-3.5' />
          Reset filter
        </Button>
      )}
    </div>
  )
}

type TablePaginationProps = {
  totalLabel: string
  currentPage: number
  totalPages: number
  hasPrev: boolean
  hasNext: boolean
  onPrev: () => void
  onNext: () => void
  limit?: number
  onLimitChange?: (limit: number) => void
  limitOptions?: number[]
}

export function TablePagination({
  totalLabel,
  currentPage,
  totalPages,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  limit,
  onLimitChange,
  limitOptions = [10, 20, 50],
}: TablePaginationProps) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm text-muted-foreground'>
      <div className='flex flex-wrap items-center gap-3'>
        <span>{totalLabel}</span>
        {limit !== undefined && onLimitChange && (
          <div className='flex items-center gap-2'>
            <span className='hidden text-xs sm:inline'>Per halaman</span>
            <Select
              value={String(limit)}
              onValueChange={(value) => onLimitChange(Number(value))}
            >
              <SelectTrigger
                aria-label='Jumlah baris per halaman'
                className='h-8 w-[72px]'
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {limitOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          disabled={!hasPrev}
          onClick={onPrev}
        >
          Sebelumnya
        </Button>
        <span className='px-1.5 text-xs sm:text-sm'>
          Halaman {currentPage} dari {Math.max(1, totalPages)}
        </span>
        <Button
          variant='outline'
          size='sm'
          disabled={!hasNext}
          onClick={onNext}
        >
          Berikutnya
        </Button>
      </div>
    </div>
  )
}
