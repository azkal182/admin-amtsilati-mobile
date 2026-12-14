import { Fragment, useEffect, useState } from 'react'
import { Link, useLocation, type LinkProps } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  ref?: React.Ref<HTMLElement>
}

export function Header({
  className,
  fixed = true,
  children,
  ...props
}: HeaderProps) {
  const [offset, setOffset] = useState(0)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => {
      setOffset(document.body.scrollTop || document.documentElement.scrollTop)
    }

    document.addEventListener('scroll', onScroll, { passive: true })

    return () => document.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'z-50 h-16 transition-shadow',
        fixed && 'header-fixed peer/header sticky top-0 w-[inherit]',
        offset > 10 && fixed ? 'border-b shadow-xs' : 'shadow-none',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          'relative flex h-full items-center gap-3 p-4 sm:gap-4',
          offset > 10 &&
            fixed &&
            'after:absolute after:inset-0 after:-z-10 after:bg-background/80 after:backdrop-blur-md'
        )}
      >
        <SidebarTrigger variant='outline' className='max-md:scale-125' />
        <Separator orientation='vertical' className='h-6' />
        <HeaderContext pathname={pathname} />
        <div className='ms-auto flex min-w-0 flex-1 items-center justify-end gap-2'>
          <Search />
          {children}
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  )
}

type BreadcrumbItem = {
  label: string
  to?: LinkProps['to'] | (string & {})
}

function HeaderContext({ pathname }: { pathname: string }) {
  const crumbs = getBreadcrumbs(pathname)
  return (
    <nav
      aria-label='Lokasi halaman'
      className='hidden min-w-0 items-center gap-1.5 text-sm md:flex'
    >
      <Link
        to='/'
        className='text-muted-foreground transition-colors hover:text-foreground'
      >
        Amtsilati
      </Link>
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1
        return (
          <Fragment key={`${crumb.label}-${index}`}>
            <ChevronRight
              className='size-3.5 shrink-0 text-muted-foreground'
              aria-hidden='true'
            />
            {crumb.to && !isLast ? (
              <Link
                to={crumb.to}
                className='max-w-36 truncate text-muted-foreground transition-colors hover:text-foreground'
              >
                {crumb.label}
              </Link>
            ) : (
              <span
                className='max-w-44 truncate font-medium text-foreground'
                aria-current={isLast ? 'page' : undefined}
              >
                {crumb.label}
              </span>
            )}
          </Fragment>
        )
      })}
    </nav>
  )
}

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const clean = pathname.replace(/\/+$/, '') || '/'

  if (clean === '/') return [{ label: 'Dashboard' }]
  if (clean === '/admin-users') return [{ label: 'Pengguna Admin' }]
  if (clean === '/students') return [{ label: 'Santri' }]
  if (clean.startsWith('/students/'))
    return [{ label: 'Santri', to: '/students' }, { label: 'Detail Santri' }]
  if (clean === '/syahriyah') return [{ label: 'Syahriyah' }]
  if (clean === '/store/products') return [{ label: 'Produk Toko' }]
  if (clean === '/store/products/new')
    return [
      { label: 'Produk Toko', to: '/store/products' },
      { label: 'Tambah Produk' },
    ]
  if (clean.startsWith('/store/products/'))
    return [
      { label: 'Produk Toko', to: '/store/products' },
      { label: 'Detail Produk' },
    ]
  if (clean === '/events') return [{ label: 'Agenda' }]
  if (clean === '/events/new')
    return [{ label: 'Agenda', to: '/events' }, { label: 'Tambah Agenda' }]
  if (clean.startsWith('/events/'))
    return [{ label: 'Agenda', to: '/events' }, { label: 'Detail Agenda' }]
  if (clean === '/payments') return [{ label: 'Pembayaran' }]
  if (clean === '/payments/consumers')
    return [
      { label: 'Pembayaran', to: '/payments' },
      { label: 'Webhook Consumers' },
    ]
  if (clean === '/payments/methods')
    return [
      { label: 'Pembayaran', to: '/payments' },
      { label: 'Metode Pembayaran' },
    ]
  if (clean.startsWith('/payments/invoices/'))
    return [
      { label: 'Pembayaran', to: '/payments' },
      { label: 'Detail Invoice' },
    ]
  if (clean === '/notifications') return [{ label: 'Notifikasi' }]
  if (clean === '/contact-directory') return [{ label: 'Direktori Kontak' }]
  if (clean === '/settings')
    return [{ label: 'Pengaturan', to: '/settings' }, { label: 'Profil' }]
  if (clean === '/settings/appearance')
    return [{ label: 'Pengaturan', to: '/settings' }, { label: 'Tampilan' }]
  if (clean === '/settings/app-config')
    return [
      { label: 'Pengaturan', to: '/settings' },
      { label: 'Kontak WhatsApp' },
    ]
  return [{ label: 'Admin Panel' }]
}
