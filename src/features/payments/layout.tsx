import { Link, useLocation } from '@tanstack/react-router'
import { CreditCard, Settings2, Webhook } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'

export function PaymentsLayout({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const isConsumers = pathname.startsWith('/payments/consumers')
  const isMethods = pathname.startsWith('/payments/methods')
  const isInvoices = !isConsumers && !isMethods

  return (
    <>
      <Header />
      <Main>
        <PageHeader
          eyebrow='Operasional pembayaran'
          title={title}
          description={description}
        />
        <nav className='mb-6 flex flex-wrap gap-2' aria-label='Payments'>
          <Button
            asChild
            variant={isInvoices ? 'default' : 'outline'}
            size='sm'
          >
            <Link
              to='/payments'
              search={{ status: 'all', limit: 20, offset: 0 }}
              aria-current={isInvoices ? 'page' : undefined}
            >
              <CreditCard /> Monitoring invoice
            </Link>
          </Button>
          <Button
            asChild
            variant={isConsumers ? 'default' : 'outline'}
            size='sm'
          >
            <Link
              to='/payments/consumers'
              aria-current={isConsumers ? 'page' : undefined}
            >
              <Webhook /> Webhook consumers
            </Link>
          </Button>
          <Button asChild variant={isMethods ? 'default' : 'outline'} size='sm'>
            <Link
              to='/payments/methods'
              aria-current={isMethods ? 'page' : undefined}
            >
              <Settings2 /> Metode pembayaran
            </Link>
          </Button>
        </nav>
        {children}
      </Main>
    </>
  )
}
