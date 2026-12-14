import { Outlet } from '@tanstack/react-router'
import { MessageCircle, Palette, UserCog } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { SidebarNav } from './components/sidebar-nav'

const sidebarNavItems = [
  {
    title: 'Profil',
    href: '/settings',
    icon: <UserCog size={18} />,
  },
  {
    title: 'Tampilan',
    href: '/settings/appearance',
    icon: <Palette size={18} />,
  },
  {
    title: 'Kontak WhatsApp',
    href: '/settings/app-config',
    icon: <MessageCircle size={18} />,
  },
]

export function Settings() {
  return (
    <>
      <Header />

      <Main>
        <PageHeader
          eyebrow='Konfigurasi akun'
          title='Pengaturan'
          description='Kelola identitas sesi dan preferensi tampilan panel Amtsilati.'
        />
        <Separator className='mb-6 lg:mb-8' />
        <div className='flex flex-1 flex-col gap-6 lg:flex-row'>
          <aside className='lg:sticky lg:top-20 lg:w-52 lg:shrink-0 lg:self-start'>
            <SidebarNav items={sidebarNavItems} />
          </aside>
          <div className='flex w-full min-w-0 flex-1'>
            <Outlet />
          </div>
        </div>
      </Main>
    </>
  )
}
