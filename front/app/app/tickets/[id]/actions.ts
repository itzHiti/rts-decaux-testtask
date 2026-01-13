'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addComment(formData: FormData) {
  const supabase = await createClient()
  
  const ticketId = formData.get('ticket_id') as string
  const body = formData.get('body') as string
  const user = await supabase.auth.getUser()

  if (!user.data.user) throw new Error('Unauthorized')

  await supabase.from('comments').insert({
    ticket_id: ticketId,
    body,
    author_id: user.data.user.id
  })

  revalidatePath(`/app/tickets/${ticketId}`)
}

export async function updateStatus(formData: FormData) {
    const supabase = await createClient()
    const ticketId = formData.get('ticket_id') as string
    const status = formData.get('status') as string

    await supabase.from('tickets').update({ status: status as any }).eq('id', ticketId)
    revalidatePath(`/app/tickets/${ticketId}`)
}

export async function updateAssignee(formData: FormData) {
    const supabase = await createClient()
    const ticketId = formData.get('ticket_id') as string
    const assigneeId = formData.get('assigned_to') as string

    await supabase.from('tickets').update({ assigned_to: assigneeId || null }).eq('id', ticketId)
    revalidatePath(`/app/tickets/${ticketId}`)
}

export async function uploadAttachment(formData: FormData) {
    const supabase = await createClient()
    const ticketId = formData.get('ticket_id') as string
    const file = formData.get('file') as File

    if (!file) return

    const user = await supabase.auth.getUser()
    if (!user.data.user) throw new Error('Unauthorized')

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.data.user.id}/${Math.random()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
        .from('tickets')
        .upload(filePath, file)

    if (uploadError) {
        console.error('Upload Error:', uploadError)
        return
    }

    const { error: dbError } = await supabase.from('ticket_attachments').insert({
        ticket_id: ticketId,
        storage_path: filePath,
        file_name: file.name,
        uploaded_by: user.data.user.id
    })
    
    if (dbError) console.error('DB Error:', dbError)

    revalidatePath(`/app/tickets/${ticketId}`)
}
