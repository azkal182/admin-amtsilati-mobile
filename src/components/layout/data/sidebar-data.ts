import {
  Activity,
  BookOpen,
  CalendarDays,
  CreditCard,
  Bell,
  ContactRound,
  LayoutDashboard,
  MessageCircle,
  Palette,
  Settings,
  ShoppingBag,
  UserCog,
  Users,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: { name: 'Administrator', email: 'admin@amtsilati.local', avatar: '' },
  teams: [{ name: 'Amtsilati', logo: BookOpen, plan: 'Admin Panel' }],
  navGroups: [
    {
      title: 'Utama',
      items: [{ title: 'Dashboard', url: '/', icon: LayoutDashboard }],
    },
    {
      title: 'Akademik & Santri',
      items: [
        { title: 'Santri', url: '/students', icon: BookOpen },
        { title: 'Syahriyah', url: '/syahriyah', icon: Activity },
      ],
    },
    {
      title: 'Keuangan & Katalog',
      items: [
        { title: 'Pembayaran', url: '/payments', icon: CreditCard },
        { title: 'Produk Toko', url: '/store/products', icon: ShoppingBag },
      ],
    },
    {
      title: 'Informasi & Komunikasi',
      items: [
        { title: 'Agenda', url: '/events', icon: CalendarDays },
        { title: 'Notifikasi', url: '/notifications', icon: Bell },
        {
          title: 'Direktori Kontak',
          url: '/contact-directory',
          icon: ContactRound,
        },
      ],
    },
    {
      title: 'Sistem',
      items: [
        { title: 'Pengguna Admin', url: '/admin-users', icon: Users },
        {
          title: 'Pengaturan',
          icon: Settings,
          items: [
            { title: 'Profil', url: '/settings', icon: UserCog },
            { title: 'Tampilan', url: '/settings/appearance', icon: Palette },
            {
              title: 'Kontak WhatsApp',
              url: '/settings/app-config',
              icon: MessageCircle,
            },
          ],
        },
      ],
    },
  ],
}
