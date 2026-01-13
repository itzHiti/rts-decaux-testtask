import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const signOut = async () => {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-800 text-white p-4 flex justify-between items-center">
        <div className="flex gap-4 items-center">
             <Link href="/app" className="font-bold text-xl">Service Desk</Link>
             <span className="text-sm text-gray-300">
                Logged in as: {profile?.full_name || user.email} ({profile?.role})
             </span>
        </div>
        <form action={signOut}>
            <button className="bg-red-500 px-3 py-1 rounded text-sm hover:bg-red-600">
            Sign Out
            </button>
        </form>
      </header>
      <main className="flex-1 p-4 bg-gray-50">
        {children}
      </main>
    </div>
  )
}
