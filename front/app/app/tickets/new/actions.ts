'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createTicket(formData: FormData) {
  const supabase = await createClient()

  const user = await supabase.auth.getUser()
  if (!user.data.user) {
      throw new Error('Unauthorized')
  }

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const priority = formData.get('priority') as string

  const { error } = await supabase
    .from('tickets')
    .insert({
      title,
      description,
      priority: priority as any,
      created_by: user.data.user.id
    })

  if (error) {
    console.error('Error creating ticket:', error)
    return { error: error.message }
  }

  revalidatePath('/app')
  redirect('/app')
}
